const mongoose = require("mongoose");
const ManagementAccount = require("./managementAccount.model");
const Agency = require("../agency/agency.model");
const CoinSeller = require("../coinSeller/coinSeller.model");
const User = require("../user/user.model");
const Setting = require("../setting/setting.model");
const HostProfile = require("../hostProfile/hostProfile.model");
const { deactivateHostProfile } = require("../hostProfile/hostProfile.service");
const {
  cmOwnsManagementMember,
  cmOwnsAgency,
  cmOwnsHost,
  collectCountryDownline,
  orphanAgenciesFromBd,
  reparentChildrenToUpline,
} = require("../../util/countryDownline");

// Authoritative rCoin -> Dollar rate (admin configurable). Default 20 rCoin = $1.
const getRCoinToDollarRate = async () => {
  try {
    const setting = await Setting.findOne().select("rCoinForCashOut").lean();
    const rate = Number(setting?.rCoinForCashOut);
    return rate > 0 ? rate : 20;
  } catch (e) {
    return 20;
  }
};

const ROLE_PARENT = {
  country_manager: null,
  sub_admin: "country_manager",
  bd: "sub_admin",
  direct_seller: "sub_admin",
};

const DEFAULT_PERMISSIONS = {
  income: true,
  broadcastData: true,
  bankAccount: true,
  inviteMember: true,
  buyCoin: true,
  sellCoin: true,
  rechargeCoin: true,
  subAdmin: true,
  bdMembers: true,
  agencyMember: true,
  directSeller: true,
  sendGift: true,
  teamMembers: true,
  platformPolicy: true,
  setting: true,
};

const generateProfileId = (roleType) => {
  const prefix = {
    country_manager: "CM",
    sub_admin: "SUB",
    bd: "BD",
    direct_seller: "DSL",
  }[roleType] || "MA";
  return `${prefix}${Date.now().toString(36).toUpperCase().slice(-6)}${Math.floor(
    Math.random() * 90 + 10
  )}`;
};

const parseRoomType = (value, fallback = 0) => {
  if (value === undefined || value === null || value === "") return fallback;
  const n = Number(value);
  return n === 1 ? 1 : 0;
};

/** Roles that open Phone Simulator from Android My Profile */
const PHONE_SIM_ROLES = ["country_manager", "sub_admin", "bd", "direct_seller"];

function buildUserLoginFlags(roleType, accountId, isActive, config) {
  const active = isActive !== false;
  const id = String(accountId);
  if (roleType === "bd") {
    return {
      isBD: active,
      bdLoginString: active ? "https://bd.luplive.com/?id=" + id : "",
    };
  }
  if (roleType === "direct_seller") {
    return {
      isReseller: active,
      resellerLoginString: active ? config.RESELLER_PATH + "?id=" + id : "",
    };
  }
  if (roleType === "sub_admin") {
    return {
      isSubAdmin: active,
      subAdminLoginString: active ? config.PHONE_PANEL_PATH + "?id=" + id : "",
    };
  }
  if (roleType === "country_manager") {
    return {
      isCountryManager: active,
      countryManagerLoginString: active
        ? config.PHONE_PANEL_PATH + "?id=" + id
        : "",
    };
  }
  return null;
}

function clearUserLoginFlags(roleType) {
  if (roleType === "bd") {
    return { isBD: false, bdLoginString: "" };
  }
  if (roleType === "direct_seller") {
    return { isReseller: false, resellerLoginString: "" };
  }
  if (roleType === "sub_admin") {
    return { isSubAdmin: false, subAdminLoginString: "" };
  }
  if (roleType === "country_manager") {
    return { isCountryManager: false, countryManagerLoginString: "" };
  }
  return null;
}

const permissionsToObject = (permissions) => {
  if (!permissions) return { ...DEFAULT_PERMISSIONS };
  if (permissions instanceof Map) {
    return Object.fromEntries(permissions.entries());
  }
  return { ...DEFAULT_PERMISSIONS, ...permissions };
};

async function attachAggregates(accounts, roomType) {
  if (!accounts.length) return [];

  const ids = accounts.map((a) => a._id);
  const byRole = accounts.reduce((acc, item) => {
    acc[item.roleType] = acc[item.roleType] || [];
    acc[item.roleType].push(item);
    return acc;
  }, {});

  const cmIds = (byRole.country_manager || []).map((a) => a._id);
  const subIds = (byRole.sub_admin || []).map((a) => a._id);
  const bdIds = (byRole.bd || []).map((a) => a._id);
  const dsIds = (byRole.direct_seller || []).map((a) => a._id);

  const [
    subByParent,
    bdByParent,
    agencyByBd,
    dsByParent,
    coinSellerByParent,
  ] = await Promise.all([
    cmIds.length
      ? ManagementAccount.aggregate([
          {
            $match: {
              roleType: "sub_admin",
              parent: { $in: cmIds },
              isActive: true,
              ...(roomType === undefined ? {} : { roomType }),
            },
          },
          { $group: { _id: "$parent", count: { $sum: 1 } } },
        ])
      : [],
    subIds.length
      ? ManagementAccount.aggregate([
          {
            $match: {
              roleType: "bd",
              parent: { $in: subIds },
              isActive: true,
              ...(roomType === undefined ? {} : { roomType }),
            },
          },
          { $group: { _id: "$parent", count: { $sum: 1 } } },
        ])
      : [],
    bdIds.length
      ? Agency.aggregate([
          {
            $match: {
              bd: { $in: bdIds },
              isActive: true,
              ...(roomType === undefined ? {} : { roomType }),
            },
          },
          {
            $group: {
              _id: "$bd",
              count: { $sum: 1 },
              totalHostCoin: {
                $sum: {
                  $cond: [
                    { $eq: ["$roomType", 1] },
                    "$currentVoiceHostCoin",
                    "$currentLiveHostCoin",
                  ],
                },
              },
            },
          },
        ])
      : [],
    subIds.length
      ? ManagementAccount.aggregate([
          {
            $match: {
              roleType: "direct_seller",
              parent: { $in: subIds },
              isActive: true,
            },
          },
          { $group: { _id: "$parent", count: { $sum: 1 } } },
        ])
      : [],
    dsIds.length
      ? CoinSeller.aggregate([
          {
            $match: {
              parentDirectSeller: { $in: dsIds },
              isActive: true,
              isDelete: false,
            },
          },
          {
            $group: {
              _id: "$parentDirectSeller",
              count: { $sum: 1 },
              totalCoin: { $sum: "$coin" },
            },
          },
        ])
      : [],
  ]);

  // For CM: count BD / Agency under their sub-admins, plus CM-direct assigns
  let bdUnderCm = [];
  let agencyUnderCm = [];
  let dsUnderCm = [];
  if (cmIds.length) {
    const allSubs = await ManagementAccount.find({
      roleType: "sub_admin",
      parent: { $in: cmIds },
      isActive: true,
      ...(roomType === undefined ? {} : { roomType }),
    }).select("_id parent");

    const subIdsAll = allSubs.map((s) => s._id);
    const subParentMap = Object.fromEntries(
      allSubs.map((s) => [String(s._id), String(s.parent)])
    );

    const bdCountByCm = {};
    const agencyCountByCm = {};
    const agencyCoinByCm = {};
    const dsCountByCm = {};

    // BDs / agencies / Direct Sellers the CM added directly
    const [directBds, directAgencies, directSellers] = await Promise.all([
      ManagementAccount.find({
        roleType: "bd",
        parent: { $in: cmIds },
        isActive: true,
        ...(roomType === undefined ? {} : { roomType }),
      }).select("_id parent"),
      Agency.find({
        countryManager: { $in: cmIds },
        isActive: true,
        ...(roomType === undefined ? {} : { roomType }),
      }).select("countryManager currentLiveHostCoin currentVoiceHostCoin roomType"),
      ManagementAccount.find({
        roleType: "direct_seller",
        parent: { $in: cmIds },
        isActive: true,
      }).select("_id parent"),
    ]);

    for (const bd of directBds) {
      const cmId = String(bd.parent);
      bdCountByCm[cmId] = (bdCountByCm[cmId] || 0) + 1;
    }
    for (const ag of directAgencies) {
      const cmId = String(ag.countryManager);
      if (!cmId) continue;
      agencyCountByCm[cmId] = (agencyCountByCm[cmId] || 0) + 1;
      const coin =
        ag.roomType === 1
          ? Number(ag.currentVoiceHostCoin || 0)
          : Number(ag.currentLiveHostCoin || 0);
      agencyCoinByCm[cmId] = (agencyCoinByCm[cmId] || 0) + coin;
    }
    for (const ds of directSellers) {
      const cmId = String(ds.parent);
      dsCountByCm[cmId] = (dsCountByCm[cmId] || 0) + 1;
    }

    if (subIdsAll.length) {
      const [bds, agencies, dss] = await Promise.all([
        ManagementAccount.find({
          roleType: "bd",
          parent: { $in: subIdsAll },
          isActive: true,
          ...(roomType === undefined ? {} : { roomType }),
        }).select("_id parent"),
        Agency.find({
          bd: {
            $in: await ManagementAccount.find({
              roleType: "bd",
              parent: { $in: subIdsAll },
              isActive: true,
            }).distinct("_id"),
          },
          isActive: true,
          ...(roomType === undefined ? {} : { roomType }),
        }).select("bd currentLiveHostCoin currentVoiceHostCoin roomType"),
        ManagementAccount.find({
          roleType: "direct_seller",
          parent: { $in: subIdsAll },
          isActive: true,
        }).select("_id parent"),
      ]);

      for (const bd of bds) {
        const cmId = subParentMap[String(bd.parent)];
        if (!cmId) continue;
        bdCountByCm[cmId] = (bdCountByCm[cmId] || 0) + 1;
      }

      const bdParentMap = Object.fromEntries(
        bds.map((b) => [String(b._id), String(b.parent)])
      );
      for (const ag of agencies) {
        const subId = bdParentMap[String(ag.bd)];
        const cmId = subParentMap[subId];
        if (!cmId) continue;
        agencyCountByCm[cmId] = (agencyCountByCm[cmId] || 0) + 1;
        const coin =
          ag.roomType === 1
            ? Number(ag.currentVoiceHostCoin || 0)
            : Number(ag.currentLiveHostCoin || 0);
        agencyCoinByCm[cmId] = (agencyCoinByCm[cmId] || 0) + coin;
      }

      for (const ds of dss) {
        const cmId = subParentMap[String(ds.parent)];
        if (!cmId) continue;
        dsCountByCm[cmId] = (dsCountByCm[cmId] || 0) + 1;
      }
    }

    bdUnderCm = Object.entries(bdCountByCm).map(([_id, count]) => ({
      _id,
      count,
    }));
    agencyUnderCm = Object.entries(agencyCountByCm).map(([_id, count]) => ({
      _id,
      count,
      totalHostCoin: agencyCoinByCm[_id] || 0,
    }));
    dsUnderCm = Object.entries(dsCountByCm).map(([_id, count]) => ({
      _id,
      count,
    }));
  }

  // For SubAdmin: agency count under their BDs
  let agencyUnderSub = [];
  if (subIds.length) {
    const bds = await ManagementAccount.find({
      roleType: "bd",
      parent: { $in: subIds },
      isActive: true,
      ...(roomType === undefined ? {} : { roomType }),
    }).select("_id parent");
    const bdIdsLocal = bds.map((b) => b._id);
    const bdParentMap = Object.fromEntries(
      bds.map((b) => [String(b._id), String(b.parent)])
    );
    if (bdIdsLocal.length) {
      const agencies = await Agency.find({
        bd: { $in: bdIdsLocal },
        isActive: true,
        ...(roomType === undefined ? {} : { roomType }),
      }).select("bd currentLiveHostCoin currentVoiceHostCoin roomType");

      const map = {};
      for (const ag of agencies) {
        const subId = bdParentMap[String(ag.bd)];
        if (!subId) continue;
        if (!map[subId]) {
          map[subId] = { count: 0, totalHostCoin: 0, totalBdCoin: 0 };
        }
        map[subId].count += 1;
        const coin =
          ag.roomType === 1
            ? Number(ag.currentVoiceHostCoin || 0)
            : Number(ag.currentLiveHostCoin || 0);
        map[subId].totalHostCoin += coin;
        map[subId].totalBdCoin += coin;
      }
      agencyUnderSub = Object.entries(map).map(([_id, v]) => ({
        _id,
        ...v,
      }));
    }
  }

  const toMap = (rows) =>
    Object.fromEntries(
      rows.map((r) => [String(r._id), r])
    );

  const subMap = toMap(subByParent);
  const bdMap = toMap(bdByParent);
  const agencyMap = toMap(agencyByBd);
  const dsMap = toMap(dsByParent);
  const coinMap = toMap(coinSellerByParent);
  const cmBdMap = toMap(bdUnderCm);
  const cmAgencyMap = toMap(agencyUnderCm);
  const cmDsMap = toMap(dsUnderCm);
  const subAgencyMap = toMap(agencyUnderSub);

  return accounts.map((raw) => {
    const item = raw.toObject ? raw.toObject() : raw;
    const id = String(item._id);
    const parent = item.parent;
    const parentObj = parent && parent._id ? parent : null;

    const base = {
      id: item._id,
      _id: item._id,
      name: item.name,
      profileId: item.profileId,
      phoneNumber: item.phoneNumber || "",
      email: item.email || "",
      country: item.country || "",
      city: item.city || "",
      stateProvince: item.stateProvince || "",
      zipCode: item.zipCode || "",
      address: item.address || "",
      image: item.image || null,
      roleType: item.roleType,
      roomType: item.roomType,
      coinLimit: item.coinLimit || 0,
      walletCoin: item.walletCoin || 0,
      dollar: item.dollar || 0,
      permissions: permissionsToObject(item.permissions),
      isActive: item.isActive !== false,
      joinedDate: item.joinedDate
        ? new Date(item.joinedDate).toISOString().split("T")[0]
        : item.createdAt
          ? new Date(item.createdAt).toISOString().split("T")[0]
          : "",
      parentId: parentObj?._id || parent || null,
      parentProfileId: parentObj?.profileId || "",
      parentName: parentObj?.name || "",
      userId: item.user?._id || item.user || null,
      uniqueId: item.user?.uniqueId || item.uniqueId || "",
      user: item.user || null,
    };

    if (item.roleType === "country_manager") {
      return {
        ...base,
        totalSubAdmin: subMap[id]?.count || 0,
        totalBd: cmBdMap[id]?.count || 0,
        totalAgency: cmAgencyMap[id]?.count || 0,
        totalDirectSeller: cmDsMap[id]?.count || 0,
        totalCoinSeller: 0,
        totalDollar: item.dollar || 0,
        totalSellerCoin: item.walletCoin || 0,
        totalAgencyCoin: cmAgencyMap[id]?.totalHostCoin || 0,
      };
    }

    if (item.roleType === "sub_admin") {
      return {
        ...base,
        superAdminName: base.parentName,
        superAdminId: base.parentProfileId,
        totalBd: bdMap[id]?.count || 0,
        totalAgency: subAgencyMap[id]?.count || 0,
        totalBdCoin: subAgencyMap[id]?.totalBdCoin || 0,
        totalAgencyCoin: subAgencyMap[id]?.totalHostCoin || 0,
        dollar: item.dollar || 0,
      };
    }

    if (item.roleType === "bd") {
      return {
        ...base,
        subAdminName: base.parentName,
        subAdminId: base.parentProfileId,
        totalAgency: agencyMap[id]?.count || 0,
        totalAgencyCoin: agencyMap[id]?.totalHostCoin || 0,
        dollar: item.dollar || 0,
      };
    }

    if (item.roleType === "direct_seller") {
      return {
        ...base,
        subAdminName: base.parentName,
        subAdminId: base.parentProfileId,
        totalCoinSeller: coinMap[id]?.count || 0,
        totalSellerCoin: coinMap[id]?.totalCoin || item.walletCoin || 0,
        dollar: item.dollar || 0,
      };
    }

    return base;
  });
}

exports.list = async (req, res) => {
  try {
    const roleType = req.query.roleType;
    const roomType =
      req.query.roomType === undefined || req.query.roomType === ""
        ? undefined
        : parseRoomType(req.query.roomType);
    const search = (req.query.search || "").trim();
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || "50", 10), 1), 200);

    const filter = { isActive: true };
    if (roleType) filter.roleType = roleType;
    if (roomType !== undefined && roleType !== "direct_seller") {
      filter.roomType = roomType;
    }
    if (req.query.parentId) {
      filter.parent = new mongoose.Types.ObjectId(req.query.parentId);
    }
    if (search && search !== "ALL") {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { profileId: { $regex: search, $options: "i" } },
        { phoneNumber: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const [total, rows] = await Promise.all([
      ManagementAccount.countDocuments(filter),
      ManagementAccount.find(filter)
        .populate("parent", "name profileId roleType")
        .populate("user", "name image uniqueId")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
    ]);

    const data = await attachAggregates(rows, roomType);

    return res.status(200).json({
      status: true,
      message: "Success",
      data,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error("managementAccount.list", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    let row = await ManagementAccount.findById(req.params.id)
      .populate("parent", "name profileId roleType")
      .populate("user", "name image uniqueId");

    if (!row && mongoose.isValidObjectId(req.params.id)) {
      // Multi-seat users (e.g. CM + BD) must not resolve to a random MA.
      // Prefer ?role= when present, otherwise MANAGEMENT_PRIORITY order.
      const preferredRole = String(req.query.role || "")
        .trim()
        .toLowerCase()
        .replace(/-/g, "_");
      const priority = [
        "country_manager",
        "sub_admin",
        "bd",
        "direct_seller",
      ];
      const seats = await ManagementAccount.find({
        user: req.params.id,
        isActive: true,
      })
        .populate("parent", "name profileId roleType")
        .populate("user", "name image uniqueId")
        .sort({ createdAt: -1 });
      if (preferredRole) {
        row = seats.find((s) => s.roleType === preferredRole) || null;
      }
      if (!row && !["host", "agency", "coinseller"].includes(preferredRole)) {
        for (const roleType of priority) {
          row = seats.find((s) => s.roleType === roleType);
          if (row) break;
        }
        if (!row && seats.length) row = seats[0];
      }
    }

    if (row) {
      const [data] = await attachAggregates([row], row.roomType);
      const rCoinForCashOut = await getRCoinToDollarRate();
      return res
        .status(200)
        .json({ status: true, message: "Success", data: { ...data, rCoinForCashOut } });
    }

    // Fallback: the id may belong to an Agency. The Agency web panel opens
    // /phone-panel?id=<agencyId> (Agency._id, not a User/ManagementAccount id),
    // so resolve it here so the Phone Simulator shows the real agency profile
    // (Income, host list, redeem, etc.) instead of the static mock user.
    if (mongoose.isValidObjectId(req.params.id)) {
      const agency = await Agency.findById(req.params.id)
        .select(
          "name image uniqueId agencyCode roomType rCoin currentCoin totalCoin bankDetails isActive user"
        )
        .populate("user", "name image uniqueId")
        .lean();
      if (agency) {
        const rCoinForCashOut = await getRCoinToDollarRate();
        // The Agency document's `name`/`image` are an admin-set label, so prefer
        // the linked account holder's own profile for display. `uniqueId` is the
        // app-facing readable ID the agent recognises.
        const owner = agency.user || null;
        return res.status(200).json({
          status: true,
          message: "Success",
          data: {
            _id: agency._id,
            id: agency._id,
            name: owner?.name || agency.name,
            agencyName: agency.name,
            uniqueId: owner?.uniqueId || agency.uniqueId,
            agencyCode: agency.agencyCode,
            image: owner?.image || agency.image || "",
            roleType: "agency",
            role: "agency",
            isAgency: true,
            roomType: agency.roomType || 0,
            rCoin: agency.rCoin || 0,
            diamond: agency.currentCoin || 0,
            totalCoin: agency.totalCoin || 0,
            bankDetails: agency.bankDetails || "",
            isActive: agency.isActive !== false,
            userId: agency.user || null,
            rCoinForCashOut,
            raw: { isAgency: true, _id: agency._id },
          },
        });
      }
    }

    // Fallback: the id may belong to a CoinSeller. The CoinSeller portal opens
    // /phone-panel?id=<coinSellerId>, so resolve it to the seller's own profile
    // and coin pool instead of leaving the panel on its mock user.
    if (mongoose.isValidObjectId(req.params.id)) {
      const coinSeller = await CoinSeller.findOne({
        _id: req.params.id,
        isDelete: false,
      })
        .select("uniqueId coin spendCoin mobileNumber isActive user")
        .populate("user", "name image uniqueId bankDetails")
        .lean();
      if (coinSeller) {
        const rCoinForCashOut = await getRCoinToDollarRate();
        const owner = coinSeller.user || null;
        return res.status(200).json({
          status: true,
          message: "Success",
          data: {
            _id: coinSeller._id,
            id: coinSeller._id,
            name: owner?.name || "Coin Seller",
            uniqueId: owner?.uniqueId || coinSeller.uniqueId,
            image: owner?.image || "",
            roleType: "coinseller",
            role: "coinseller",
            isCoinSeller: true,
            // Sellable stock lives on the CoinSeller pool, not the user wallet.
            rCoin: coinSeller.coin || 0,
            diamond: coinSeller.coin || 0,
            spendCoin: coinSeller.spendCoin || 0,
            mobileNumber: coinSeller.mobileNumber || "",
            bankDetails: owner?.bankDetails || "",
            isActive: coinSeller.isActive !== false,
            userId: coinSeller.user?._id || coinSeller.user || null,
            rCoinForCashOut,
            raw: { isCoinSeller: true, _id: coinSeller._id },
          },
        });
      }
    }

    // Fallback: the id belongs to an app User. This covers the Host panel
    // (/phone-panel?id=<hostId>) and any plain user opened from admin, so the
    // role is taken from the user's own flags instead of being assumed.
    if (mongoose.isValidObjectId(req.params.id)) {
      const appUser = await User.findById(req.params.id)
        .select(
          "name image uniqueId country isBlock isHost isAgency isCoinSeller isBD isReseller isSubAdmin isCountryManager diamond rCoin hostAgency agency bankDetails avatarFrame avatarFrameImage liveJoinSvga"
        )
        .populate("hostAgency", "name uniqueId image")
        .lean();
      if (appUser) {
        const rCoinForCashOut = await getRCoinToDollarRate();
        const {
          resolveUserPortalRoles,
        } = require("../../util/resolveUserPortalRoles");
        const resolved = await resolveUserPortalRoles(appUser._id);
        // Prefer an explicit seat role when the caller asks (?role=bd).
        // Otherwise prefer management seats over Agency/Host so a BD assignee
        // never lands on the Agency phone-panel just because they also host.
        const preferredRole = String(req.query.role || "")
          .trim()
          .toLowerCase()
          .replace(/-/g, "_");
        let roleType = "user";
        if (
          preferredRole === "host" ||
          (preferredRole &&
            (resolved.roles || []).some((r) => r.role === preferredRole))
        ) {
          roleType = preferredRole;
          if (preferredRole === "host") resolved.flags.isHost = true;
        } else if (resolved.primaryManagementRole) {
          roleType = resolved.primaryManagementRole;
        } else if (resolved.flags.isHost) {
          roleType = "host";
        } else if (resolved.flags.isAgency) {
          roleType = "agency";
        } else if (resolved.flags.isCoinSeller) {
          roleType = "coinseller";
        }

        return res.status(200).json({
          status: true,
          message: "Success",
          data: {
            _id: appUser._id,
            id: appUser._id,
            name: appUser.name,
            uniqueId: appUser.uniqueId,
            image: appUser.image || "",
            country: appUser.country || "",
            roleType,
            role: roleType,
            isHost: resolved.flags.isHost,
            isAgency: resolved.flags.isAgency,
            isCoinSeller: resolved.flags.isCoinSeller,
            isBD: resolved.flags.isBD,
            isSubAdmin: resolved.flags.isSubAdmin,
            isCountryManager: resolved.flags.isCountryManager,
            diamond: appUser.diamond || 0,
            rCoin: appUser.rCoin || 0,
            avatarFrame: appUser.avatarFrame || null,
            avatarFrameImage: appUser.avatarFrameImage || "",
            liveJoinSvga: appUser.liveJoinSvga || null,
            hostAgency: appUser.hostAgency || null,
            bankDetails: appUser.bankDetails || "",
            isActive: appUser.isBlock !== true,
            rCoinForCashOut,
            raw: {
              _id: appUser._id,
              uniqueId: appUser.uniqueId,
              country: appUser.country || "",
              isHost: resolved.flags.isHost,
              isAgency: resolved.flags.isAgency,
              isCoinSeller: resolved.flags.isCoinSeller,
              isBD: resolved.flags.isBD,
              isSubAdmin: resolved.flags.isSubAdmin,
              isCountryManager: resolved.flags.isCountryManager,
              agency: appUser.agency || null,
            },
          },
        });
      }
    }

    return res.status(200).json({ status: false, message: "Account not found" });
  } catch (error) {
    console.error("managementAccount.getOne", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const roleType = req.body.roleType;
    if (!ROLE_PARENT.hasOwnProperty(roleType)) {
      return res.status(200).json({ status: false, message: "Invalid roleType" });
    }

    const roomType = parseRoomType(req.body.roomType, 0);
    const expectedParentRole = ROLE_PARENT[roleType];
    let parent = null;

    if (expectedParentRole) {
      const parentId = req.body.parentId;
      if (!parentId) {
        return res
          .status(200)
          .json({ status: false, message: "parentId is required" });
      }
      parent = await ManagementAccount.findById(parentId);
      if (!parent || parent.roleType !== expectedParentRole) {
        return res.status(200).json({
          status: false,
          message: `Parent must be a ${expectedParentRole}`,
        });
      }
      if (
        roleType !== "direct_seller" &&
        parent.roomType !== roomType
      ) {
        return res.status(200).json({
          status: false,
          message: "Parent roomType must match",
        });
      }
    }

    if (!req.body.name) {
      return res.status(200).json({ status: false, message: "name is required" });
    }

    let profileId = (req.body.profileId || "").trim() || generateProfileId(roleType);
    const exists = await ManagementAccount.exists({ profileId });
    if (exists) {
      profileId = generateProfileId(roleType);
    }

    let linkedUserId = req.body.userId || null;
    if (!linkedUserId && req.body.uniqueId) {
      const { findUserByUniqueId } = require("../../util/findUserByUniqueId");
      const linked = await findUserByUniqueId(req.body.uniqueId, "_id");
      if (linked) linkedUserId = linked._id;
    }

    // If uniqueId was provided but no matching app user, warn so My Profile icon won't appear
    if (
      PHONE_SIM_ROLES.includes(roleType) &&
      req.body.uniqueId &&
      !linkedUserId
    ) {
      return res.status(200).json({
        status: false,
        message: `No app user found with uniqueId "${req.body.uniqueId}". Link an app user for My Profile icon.`,
      });
    }

    const account = await ManagementAccount.create({
      roleType,
      roomType: roleType === "direct_seller" ? 0 : roomType,
      parent: parent?._id || null,
      user: linkedUserId,
      profileId,
      name: req.body.name.trim(),
      phoneNumber: req.body.phoneNumber || "",
      email: req.body.email || "",
      password: req.body.password || "",
      country: req.body.country || "",
      city: req.body.city || "",
      stateProvince: req.body.stateProvince || "",
      zipCode: req.body.zipCode || "",
      address: req.body.address || "",
      image: req.body.image || "",
      coinLimit: Number(req.body.coinLimit || 0),
      walletCoin: Number(req.body.walletCoin || req.body.totalCoin || 0),
      dollar: Number(req.body.dollar || req.body.totalDollar || 0),
      permissions: req.body.permissions || DEFAULT_PERMISSIONS,
      joinedDate: req.body.joinedDate
        ? new Date(req.body.joinedDate)
        : new Date(),
    });

    if (account.user) {
      const User = require("../user/user.model");
      const {
        resolveUserPortalRoles,
        portalRoleUserUpdate,
      } = require("../../util/resolveUserPortalRoles");
      const resolved = await resolveUserPortalRoles(account.user);
      await User.updateOne(
        { _id: account.user },
        { $set: portalRoleUserUpdate(resolved) }
      );
    }

    const populated = await ManagementAccount.findById(account._id)
      .populate("parent", "name profileId roleType")
      .populate("user", "name image uniqueId");
    const [data] = await attachAggregates([populated], account.roomType);

    return res.status(200).json({ status: true, message: "Created", data });
  } catch (error) {
    console.error("managementAccount.create", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const account = await ManagementAccount.findById(req.params.id);
    if (!account) {
      return res.status(200).json({ status: false, message: "Account not found" });
    }

    const fields = [
      "name",
      "phoneNumber",
      "email",
      "password",
      "country",
      "city",
      "stateProvince",
      "zipCode",
      "address",
      "image",
    ];
    for (const key of fields) {
      if (req.body[key] !== undefined) account[key] = req.body[key];
    }
    if (req.body.profileId) account.profileId = String(req.body.profileId).trim();
    if (req.body.coinLimit !== undefined) account.coinLimit = Number(req.body.coinLimit);
    if (req.body.walletCoin !== undefined || req.body.totalCoin !== undefined) {
      account.walletCoin = Number(req.body.walletCoin ?? req.body.totalCoin);
    }
    if (req.body.dollar !== undefined || req.body.totalDollar !== undefined) {
      account.dollar = Number(req.body.dollar ?? req.body.totalDollar);
    }
    if (req.body.permissions) account.permissions = req.body.permissions;
    if (req.body.isActive !== undefined) account.isActive = Boolean(req.body.isActive);
    if (req.body.parentId) {
      const parent = await ManagementAccount.findById(req.body.parentId);
      const expected = ROLE_PARENT[account.roleType];
      if (!parent || parent.roleType !== expected) {
        return res.status(200).json({
          status: false,
          message: `Parent must be a ${expected}`,
        });
      }
      account.parent = parent._id;
      if (account.roleType !== "direct_seller") {
        account.roomType = parent.roomType;
      }
    }
    if (req.body.roomType !== undefined && account.roleType !== "direct_seller") {
      account.roomType = parseRoomType(req.body.roomType);
    }

    if (req.body.userId !== undefined || req.body.uniqueId !== undefined) {
      if (req.body.userId) {
        account.user = req.body.userId;
      } else if (req.body.uniqueId) {
        const { findUserByUniqueId } = require("../../util/findUserByUniqueId");
        const linked = await findUserByUniqueId(req.body.uniqueId, "_id");
        account.user = linked ? linked._id : null;
      }
    }

    await account.save();

    if (account.user) {
      const User = require("../user/user.model");
      const {
        resolveUserPortalRoles,
        portalRoleUserUpdate,
      } = require("../../util/resolveUserPortalRoles");
      const resolved = await resolveUserPortalRoles(account.user);
      await User.updateOne(
        { _id: account.user },
        { $set: portalRoleUserUpdate(resolved) }
      );
    }

    const populated = await ManagementAccount.findById(account._id)
      .populate("parent", "name profileId roleType")
      .populate("user", "name image uniqueId");
    const [data] = await attachAggregates([populated], account.roomType);
    return res.status(200).json({ status: true, message: "Updated", data });
  } catch (error) {
    console.error("managementAccount.update", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

/**
 * Shared deactivate used by Admin delete and User App panel unassign.
 * Never sets User.isBlock — removing a role must not ban the person or anyone
 * underneath them. BD remove keeps agencies/hosts active so they can request
 * another BD from the shared Requests page.
 */
async function deactivateManagementAccount(account) {
  if (account.roleType === "bd") {
    await orphanAgenciesFromBd(account);
  } else if (account.roleType === "sub_admin") {
    await reparentChildrenToUpline(account);
  } else if (account.roleType === "direct_seller") {
    const sellerCount = await CoinSeller.countDocuments({
      parentDirectSeller: account._id,
      isActive: true,
      isDelete: false,
    });
    if (sellerCount > 0) {
      return { ok: false, message: "Remove coin sellers under this Direct Seller first" };
    }
  } else if (account.roleType === "country_manager") {
    const childCount = await ManagementAccount.countDocuments({
      parent: account._id,
      isActive: true,
    });
    if (childCount > 0) {
      return { ok: false, message: "Deactivate or reassign child accounts first" };
    }
    const directAgency = await Agency.countDocuments({
      countryManager: account._id,
      isActive: true,
    });
    if (directAgency > 0) {
      return { ok: false, message: "Remove agencies under this Country Manager first" };
    }
  } else {
    const childCount = await ManagementAccount.countDocuments({
      parent: account._id,
      isActive: true,
    });
    if (childCount > 0) {
      return { ok: false, message: "Deactivate or reassign child accounts first" };
    }
  }

  account.isActive = false;
  await account.save();

  if (account.user) {
    const {
      resolveUserPortalRoles,
      portalRoleUserUpdate,
    } = require("../../util/resolveUserPortalRoles");
    const resolved = await resolveUserPortalRoles(account.user);
    await User.updateOne(
      { _id: account.user },
      { $set: portalRoleUserUpdate(resolved) }
    );
  }

  return { ok: true };
}

async function deactivateAgencyRecord(agency) {
  if (agency.isActive === false) {
    return { ok: false, message: "This agency is already inactive" };
  }
  agency.isActive = false;
  await agency.save();
  if (agency.user) {
    await User.updateOne(
      { _id: agency.user },
      {
        $set: {
          isAgency: false,
          agencyLoginString: "",
          agency: null,
          agencyCode: null,
        },
      }
    );
  }
  return { ok: true };
}

async function deactivateCoinSellerRecord(seller) {
  if (seller.isDelete || seller.isActive === false) {
    return { ok: false, message: "This coin seller is already inactive" };
  }
  seller.isActive = false;
  seller.isDelete = true;
  await seller.save();
  if (seller.user) {
    await User.updateOne(
      { _id: seller.user },
      { $set: { isCoinSeller: false, coinSellerLoginString: "" } }
    );
  }
  return { ok: true };
}

async function resolvePanelAssigner(accountId) {
  let assigner = await ManagementAccount.findById(accountId);
  if (!assigner && mongoose.isValidObjectId(accountId)) {
    assigner = await ManagementAccount.findOne({ user: accountId });
  }
  if (assigner && assigner.isActive !== false) {
    return { kind: "management", account: assigner };
  }

  const agency = await Agency.findById(accountId);
  if (agency && agency.isActive !== false) {
    return { kind: "agency", account: agency };
  }

  const seller = await CoinSeller.findById(accountId);
  if (seller && seller.isDelete !== true && seller.isActive !== false) {
    return { kind: "coinseller", account: seller };
  }

  return null;
}

exports.remove = async (req, res) => {
  try {
    const account = await ManagementAccount.findById(req.params.id);
    if (!account) {
      return res.status(200).json({ status: false, message: "Account not found" });
    }

    const result = await deactivateManagementAccount(account);
    if (!result.ok) {
      return res.status(200).json({ status: false, message: result.message });
    }

    return res.status(200).json({ status: true, message: "Deleted" });
  } catch (error) {
    console.error("managementAccount.remove", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

/**
 * User App / phone-panel: upline removes a team member by User App portal.
 * Same deactivate rules as Admin Panel delete (children must be cleared first).
 *
 * body: { accountId, memberId, memberType?, roomType? }
 * memberType: management | agency | coinseller | host  (auto-detected if omitted)
 */
exports.panelUnassign = async (req, res) => {
  try {
    const accountId = req.body.accountId;
    const memberId = req.body.memberId;
    let memberType = String(req.body.memberType || "").trim().toLowerCase();
    const roomType = parseRoomType(req.body.roomType, 0);

    if (!mongoose.isValidObjectId(accountId) || !mongoose.isValidObjectId(memberId)) {
      return res.status(200).json({
        status: false,
        message: "A valid account and member are required",
      });
    }

    const assignerCtx = await resolvePanelAssigner(accountId);
    if (!assignerCtx) {
      return res.status(200).json({
        status: false,
        message: "Your account was not found or is inactive",
      });
    }

    // Auto-detect member type when the client does not send one.
    if (!memberType) {
      if (await ManagementAccount.exists({ _id: memberId })) memberType = "management";
      else if (await Agency.exists({ _id: memberId })) memberType = "agency";
      else if (await CoinSeller.exists({ _id: memberId })) memberType = "coinseller";
      else memberType = "host";
    }

    if (memberType === "management") {
      const member = await ManagementAccount.findById(memberId);
      if (!member || member.isActive === false) {
        return res.status(200).json({ status: false, message: "Member not found" });
      }
      if (assignerCtx.kind !== "management") {
        return res.status(200).json({
          status: false,
          message: "You cannot remove this management member.",
        });
      }
      const assigner = assignerCtx.account;
      const directChild = String(member.parent || "") === String(assigner._id);
      const cmOwned =
        assigner.roleType === "country_manager" &&
        (await cmOwnsManagementMember(assigner._id, member));
      if (!directChild && !cmOwned) {
        return res.status(200).json({
          status: false,
          message: "This member is not in your team.",
        });
      }

      const result = await deactivateManagementAccount(member);
      if (!result.ok) {
        return res.status(200).json({ status: false, message: result.message });
      }
      return res.status(200).json({
        status: true,
        message: "Member removed from your team.",
      });
    }

    if (memberType === "agency") {
      const agency = await Agency.findById(memberId);
      if (!agency) {
        return res.status(200).json({ status: false, message: "Agency not found" });
      }
      let allowed = false;
      if (assignerCtx.kind === "management") {
        const assigner = assignerCtx.account;
        if (assigner.roleType === "bd" && String(agency.bd || "") === String(assigner._id)) {
          allowed = true;
        } else if (
          assigner.roleType === "country_manager" &&
          (await cmOwnsAgency(assigner._id, agency))
        ) {
          allowed = true;
        } else if (assigner.roleType === "sub_admin") {
          // Agency under one of this Sub Admin's BDs
          const bd = agency.bd
            ? await ManagementAccount.findById(agency.bd).select("parent roleType").lean()
            : null;
          allowed = Boolean(
            bd &&
              bd.roleType === "bd" &&
              String(bd.parent || "") === String(assigner._id)
          );
        }
      }
      if (!allowed) {
        return res.status(200).json({
          status: false,
          message: "This agency is not in your team.",
        });
      }
      const result = await deactivateAgencyRecord(agency);
      if (!result.ok) {
        return res.status(200).json({ status: false, message: result.message });
      }
      return res.status(200).json({
        status: true,
        message: "Agency removed from your team.",
      });
    }

    if (memberType === "coinseller") {
      const seller = await CoinSeller.findById(memberId);
      if (!seller || seller.isDelete) {
        return res.status(200).json({ status: false, message: "Coin seller not found" });
      }
      let allowed = false;
      if (assignerCtx.kind === "management") {
        const assigner = assignerCtx.account;
        if (
          assigner.roleType === "direct_seller" &&
          String(seller.parentDirectSeller || "") === String(assigner._id)
        ) {
          allowed = true;
        } else if (assigner.roleType === "sub_admin" || assigner.roleType === "country_manager") {
          // Allow if the seller's Direct Seller sits under this upline.
          if (seller.parentDirectSeller) {
            const ds = await ManagementAccount.findById(seller.parentDirectSeller)
              .select("parent roleType")
              .lean();
            if (ds && ds.roleType === "direct_seller") {
              if (String(ds.parent || "") === String(assigner._id)) allowed = true;
              else if (
                assigner.roleType === "country_manager" &&
                (await cmOwnsManagementMember(assigner._id, ds))
              ) {
                allowed = true;
              }
            }
          }
        }
      } else if (assignerCtx.kind === "coinseller") {
        allowed =
          String(seller.parentDirectSeller || "") ===
            String(assignerCtx.account.parentDirectSeller || "") &&
          String(seller._id) !== String(assignerCtx.account._id);
      }
      if (!allowed) {
        return res.status(200).json({
          status: false,
          message: "This coin seller is not in your team.",
        });
      }
      const result = await deactivateCoinSellerRecord(seller);
      if (!result.ok) {
        return res.status(200).json({ status: false, message: result.message });
      }
      return res.status(200).json({
        status: true,
        message: "Coin seller removed from your team.",
      });
    }

    if (memberType === "host") {
      // memberId may be HostProfile._id or User._id
      let hostUserId = memberId;
      let profile = await HostProfile.findById(memberId);
      if (profile) {
        hostUserId = profile.user;
      } else {
        profile = await HostProfile.findOne({
          user: memberId,
          roomType,
          isActive: true,
        });
      }
      if (!profile) {
        return res.status(200).json({ status: false, message: "Host not found" });
      }

      let allowed = false;
      if (assignerCtx.kind === "agency") {
        allowed = String(profile.agency || "") === String(assignerCtx.account._id);
      } else if (
        assignerCtx.kind === "management" &&
        assignerCtx.account.roleType === "country_manager"
      ) {
        allowed = await cmOwnsHost(
          assignerCtx.account._id,
          profile,
          profile.roomType ?? roomType
        );
      }
      if (!allowed) {
        return res.status(200).json({
          status: false,
          message:
            assignerCtx.kind === "agency"
              ? "This host is not in your agency."
              : "This host is not in your country.",
        });
      }
      await deactivateHostProfile(hostUserId, profile.roomType ?? roomType);
      return res.status(200).json({
        status: true,
        message: "Host removed. Their user ID is not banned.",
      });
    }

    return res.status(200).json({ status: false, message: "Invalid member type" });
  } catch (error) {
    console.error("managementAccount.panelUnassign", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.tree = async (req, res) => {
  try {
    const id = req.params.id;
    let account = await ManagementAccount.findById(id);
    if (!account && mongoose.isValidObjectId(id)) {
      account = await ManagementAccount.findOne({ user: id });
    }
    if (!account) {
      return res.status(200).json({ status: false, message: "Account not found" });
    }

    const roomType = account.roomType;
    let children = [];

    if (account.roleType === "country_manager") {
      const rate = await getRCoinToDollarRate();
      const downline = await collectCountryDownline(account._id, roomType);
      const mappedSubs = await attachAggregates(downline.subAdmins, roomType);
      const mappedBds = await attachAggregates(downline.bds, roomType);
      const mappedSellers = await attachAggregates(downline.directSellers, roomType);
      const mappedAgencies = downline.agencies.map((ag) => ({
        id: ag._id,
        _id: ag._id,
        name: ag.user?.name || ag.name,
        profileId: String(ag.agencyCode || ""),
        uniqueId: ag.uniqueId || ag.user?.uniqueId || "",
        roleType: "agency",
        roomType: ag.roomType,
        phoneNumber: ag.mobile || "",
        totalHostCoin:
          ag.roomType === 1
            ? ag.currentVoiceHostCoin
            : ag.currentLiveHostCoin,
        totalAgencyCoin:
          ag.roomType === 1
            ? ag.currentVoiceHostCoin
            : ag.currentLiveHostCoin,
        dollar: 0,
        image: ag.user?.image || ag.image || null,
        bd: ag.bd || null,
        countryManager: ag.countryManager || null,
      }));
      const mappedHosts = downline.hosts.map((host) => ({
        id: host._id,
        _id: host._id,
        name: host.name,
        profileId: String(host.uniqueId || ""),
        uniqueId: host.uniqueId || "",
        roleType: "host",
        roomType: host.roomType,
        totalHostCoin: Number(host.rCoin || host.currentCoin || 0),
        dollar:
          rate > 0 ? Number((Number(host.rCoin || 0) / rate).toFixed(2)) : 0,
        image: host.image || null,
        agencyId: host.agency || null,
        hostProfileId: host.hostProfileId || null,
      }));
      return res.status(200).json({
        status: true,
        message: "Success",
        data: {
          account,
          children: [
            ...mappedSubs,
            ...mappedBds,
            ...mappedAgencies,
            ...mappedSellers,
            ...mappedHosts,
          ],
        },
      });
    } else if (account.roleType === "sub_admin") {
      const [bds, sellers] = await Promise.all([
        ManagementAccount.find({
          parent: account._id,
          roleType: "bd",
          isActive: true,
          roomType,
        })
          .populate("user", "name image uniqueId")
          .sort({ createdAt: -1 }),
        ManagementAccount.find({
          parent: account._id,
          roleType: "direct_seller",
          isActive: true,
        })
          .populate("user", "name image uniqueId")
          .sort({ createdAt: -1 }),
      ]);
      children = [...bds, ...sellers];
    } else if (account.roleType === "bd") {
      const agencies = await Agency.find({
        bd: account._id,
        isActive: true,
        roomType,
      })
        .populate("user", "name image uniqueId")
        .sort({ createdAt: -1 });
      children = agencies.map((ag) => ({
        id: ag._id,
        _id: ag._id,
        name: ag.name,
        profileId: String(ag.agencyCode || ""),
        roleType: "agency",
        roomType: ag.roomType,
        phoneNumber: ag.mobile || "",
        totalHostCoin:
          ag.roomType === 1
            ? ag.currentVoiceHostCoin
            : ag.currentLiveHostCoin,
        image: ag.image || ag.user?.image || null,
      }));
      return res.status(200).json({
        status: true,
        message: "Success",
        data: { account, children },
      });
    } else if (account.roleType === "direct_seller") {
      const sellers = await CoinSeller.find({
        parentDirectSeller: account._id,
        isActive: true,
        isDelete: false,
      })
        .populate("user", "name image uniqueId")
        .sort({ createdAt: -1 })
        .lean();
      return res.status(200).json({
        status: true,
        message: "Success",
        data: {
          account,
          children: sellers.map((cs) => ({
            id: cs._id,
            _id: cs._id,
            name: cs.user?.name || "Coin Seller",
            profileId: String(cs.uniqueId || ""),
            uniqueId: cs.uniqueId || cs.user?.uniqueId || "",
            roleType: "coinseller",
            phoneNumber: cs.mobileNumber || "",
            totalSellerCoin: cs.coin || 0,
            walletCoin: cs.coin || 0,
            dollar: 0,
            image: cs.user?.image || null,
          })),
        },
      });
    }

    const mapped = await attachAggregates(children, roomType);
    return res.status(200).json({
      status: true,
      message: "Success",
      data: { account, children: mapped },
    });
  } catch (error) {
    console.error("managementAccount.tree", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.parents = async (req, res) => {
  try {
    const roleType = req.query.roleType;
    const roomType = parseRoomType(req.query.roomType, 0);
    const expected = ROLE_PARENT[roleType];
    if (!expected) {
      return res.status(200).json({ status: true, data: [] });
    }
    const rows = await ManagementAccount.find({
      roleType: expected,
      isActive: true,
      ...(roleType === "direct_seller" ? {} : { roomType }),
    })
      .select("name profileId roleType roomType")
      .sort({ name: 1 });
    return res.status(200).json({ status: true, data: rows });
  } catch (error) {
    console.error("managementAccount.parents", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};
