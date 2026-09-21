import React, {useState, useMemo, useEffect, lazy, Suspense} from "react";
import {Link} from "react-router-dom";
import {Toast} from "../util/Toast";
import { getManagementTree } from "../store/managementAccount/action";
import { apiInstanceFetch } from "../util/api";
import { baseURL, key, resolveMediaUrl } from "../util/Config";

const mediaSrc = (value) => resolveMediaUrl(value);
import axios from "axios";
import CmGiftStorePanel from "../component/phone/CmGiftStorePanel";

const CountryManagerPart = lazy(() => import("./phoneSimulator/PhoneSimulatorCountryManager"));
const SubAdminPart = lazy(() => import("./phoneSimulator/PhoneSimulatorSubAdmin"));
const BdPart = lazy(() => import("./phoneSimulator/PhoneSimulatorBd"));
const AgencyPart = lazy(() => import("./phoneSimulator/PhoneSimulatorAgency"));
const P2pPart = lazy(() => import("./phoneSimulator/PhoneSimulatorP2p"));
const HostPart = lazy(() => import("./phoneSimulator/PhoneSimulatorHost"));
const UserPart = lazy(() => import("./phoneSimulator/PhoneSimulatorUser"));

const phoneFrameStyle = {
  width: "360px",
  height: "760px",
  backgroundColor: "#2d3436",
  borderRadius: "40px",
  padding: "12px",
  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
  border: "4px solid #4b6584",
  position: "relative",
  margin: "0 auto",
  display: "flex",
  flexDirection: "column",
};

const phoneNotchStyle = {
  width: "120px",
  height: "20px",
  backgroundColor: "#2d3436",
  borderBottomLeftRadius: "16px",
  borderBottomRightRadius: "16px",
  position: "absolute",
  top: "12px",
  left: "50%",
  transform: "translateX(-50%)",
  zIndex: 10,
};

const phoneScreenStyle = {
  flex: 1,
  backgroundColor: "#f4f6fa",
  borderRadius: "32px",
  overflowY: "auto",
  padding: "24px 14px 14px 14px",
  position: "relative",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};

const headerCardStyle = {
  backgroundColor: "#ffffff",
  borderRadius: "16px",
  padding: "15px",
  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
  display: "flex",
  alignItems: "center",
  gap: "12px",
  color: "#2f3542",
};

const avatarStyle = {
  width: "60px",
  height: "60px",
  borderRadius: "50%",
  border: "2px solid #ff3b82",
  padding: "2px",
  backgroundColor: "#fff",
  objectFit: "cover",
};

const gridCardStyle = {
  backgroundColor: "#ffffff",
  borderRadius: "16px",
  padding: "12px",
  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
};

const gridItemStyle = (isActive) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: "10px 5px",
  borderRadius: "12px",
  border: `1.5px solid ${isActive ? "rgba(155, 93, 229, 0.2)" : "rgba(0, 0, 0, 0.03)"}`,
  backgroundColor: isActive ? "#ffffff" : "#fbfbfb",
  transition: "all 0.2s ease-in-out",
  cursor: "pointer",
  position: "relative",
  opacity: isActive ? 1 : 0.6,
});

const circleIconStyle = (color) => ({
  width: "42px",
  height: "42px",
  borderRadius: "50%",
  backgroundColor: color,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#ffffff",
  fontSize: "18px",
  marginBottom: "6px",
  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
});



const PhoneSimulator = ({ user, onBack, onUpdateUser, embedded = false, skipProfileRefetch = false }) => {
  // Simulator states & Viewport mode: "mobile" | "tablet" | "desktop"
  const [viewportMode, setViewportMode] = useState("mobile");
  const [phoneScreen, setPhoneScreen] = useState("grid");
  // Host salary (Live + Voice) progress shown inside the simulator
  const [salaryData, setSalaryData] = useState(null);
  const [salaryLoading, setSalaryLoading] = useState(false);
  // Nested open: BD My Profile → Agency button → open that agency's Android-like portal
  const [overlayUser, setOverlayUser] = useState(null);

  const isDesktop = viewportMode === "desktop";
  const isTablet = viewportMode === "tablet";

  const gridItemStyle = (isActive) => ({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: isDesktop ? "15px 8px" : isTablet ? "12px 6px" : "10px 4px",
    borderRadius: isDesktop ? "16px" : "12px",
    border: `1.5px solid ${isActive ? "rgba(155, 93, 229, 0.2)" : "rgba(0, 0, 0, 0.03)"}`,
    backgroundColor: isActive ? "#ffffff" : "#fbfbfb",
    boxShadow: isDesktop ? "0 2px 8px rgba(0, 0, 0, 0.04)" : "0 1px 3px rgba(0, 0, 0, 0.02)",
    transition: "all 0.2s ease-in-out",
    cursor: "pointer",
    position: "relative",
    opacity: isActive ? 1 : 0.6,
    minHeight: isDesktop ? "96px" : isTablet ? "86px" : "78px",
  });

  const circleIconStyle = (color) => ({
    width: isDesktop ? "50px" : isTablet ? "44px" : "40px",
    height: isDesktop ? "50px" : isTablet ? "44px" : "40px",
    borderRadius: "50%",
    backgroundColor: color,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#ffffff",
    fontSize: isDesktop ? "21px" : isTablet ? "19px" : "17px",
    marginBottom: isDesktop ? "8px" : "6px",
    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
  });

  const getDynamicFrameStyle = () => {
    if (viewportMode === "desktop") {
      return {
        width: "100%",
        maxWidth: "100%",
        minHeight: "auto",
        backgroundColor: "transparent",
        borderRadius: "18px",
        padding: "0px",
        boxShadow: "none",
        border: "none",
        position: "relative",
        margin: "0",
        display: "flex",
        flexDirection: "column",
        transition: "all 0.3s ease-in-out",
      };
    }
    if (viewportMode === "tablet") {
      return {
        width: "720px",
        minHeight: "780px",
        maxHeight: "860px",
        backgroundColor: "#2d3436",
        borderRadius: "28px",
        padding: "12px",
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
        border: "4px solid #4b6584",
        position: "relative",
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
      };
    }
    // Default Mobile View
    return {
      width: "365px",
      minHeight: "760px",
      maxHeight: "820px",
      backgroundColor: "#2d3436",
      borderRadius: "40px",
      padding: "12px",
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
      border: "4px solid #4b6584",
      position: "relative",
      margin: "0 auto",
      display: "flex",
      flexDirection: "column",
      transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
    };
  };

  const getDynamicScreenStyle = () => {
    return {
      flex: 1,
      backgroundColor: "#f4f6fa",
      borderRadius: viewportMode === "desktop" ? "18px" : viewportMode === "tablet" ? "20px" : "32px",
      overflowY: "auto",
      padding: viewportMode === "desktop" ? "24px 28px" : "20px 12px",
      position: "relative",
      display: "flex",
      flexDirection: "column",
      gap: "14px",
      minHeight: viewportMode === "desktop" ? "calc(100vh - 170px)" : "auto",
    };
  };

  // New Management Screens State
  const [p2pTab, setP2pTab] = useState("pending");
  const [p2pOnlineState, setP2pOnlineState] = useState(true);
  const [p2pSellRateVal, setP2pSellRateVal] = useState("1100");
  const [p2pBuyRateVal, setP2pBuyRateVal] = useState("1000");
  const [p2pBkashVal, setP2pBkashVal] = useState("01703272159");
  const [p2pNagadVal, setP2pNagadVal] = useState("01912345678");
  const [p2pOrdersList, setP2pOrdersList] = useState([
    { id: "P2P-8841", buyer: "Rahim (101253)", coins: 10000, price: 1100, method: "bKash Personal", trxId: "9X76B41NM", status: "pending", time: "10 mins ago" },
    { id: "P2P-8842", buyer: "Tanvir (101402)", coins: 50000, price: 5500, method: "Nagad Personal", trxId: "8K33M99L", status: "pending", time: "25 mins ago" },
    { id: "P2P-8839", buyer: "Kabir (101889)", coins: 20000, price: 2200, method: "bKash Personal", trxId: "7P44Q11R", status: "completed", time: "2 hrs ago" }
  ]);
  const [perfFilter, setPerfFilter] = useState("all");
  const [agencyBroadcastTitle, setAgencyBroadcastTitle] = useState("");
  const [agencyBroadcastBody, setAgencyBroadcastBody] = useState("");
  const [agencyBroadcastHistory, setAgencyBroadcastHistory] = useState([
    { id: 1, title: "Tonight 9 PM PK Tournament", body: "All active hosts must join live on time. Double rCoin rewards active!", time: "Today 12:30 PM", readCount: "42/48" }
  ]);
  const [territoryFrozen, setTerritoryFrozen] = useState(false);
  const [hostScheduleTopic, setHostScheduleTopic] = useState("Friday Night Acoustic Special");
  const [hostScheduleTime, setHostScheduleTime] = useState("");

  /**
   * Callers hand over very different shapes: the admin tables pass their own row
   * objects (totalCoin / id), while the Android WebView passes the resolved
   * panel profile. To keep every screen dynamic we always re-read the
   * authoritative profile from the same endpoint the app uses and merge it over
   * whatever was passed in.
   */
  const [resolvedProfile, setResolvedProfile] = useState(null);

  useEffect(() => {
    const id = user?._id || user?.id || user?.raw?._id;
    setResolvedProfile(null);
    if (!id || skipProfileRefetch) return;
    apiInstanceFetch
      .get(`managementAccount/phone/${id}`)
      .then((res) => {
        if (res && res.status && res.data) setResolvedProfile(res.data);
      })
      .catch(() => setResolvedProfile(null));
  }, [user?._id, user?.id, user?.raw?._id, skipProfileRefetch]);

  const mergedUser = useMemo(() => {
    const raw = user?.raw || {};
    const base = {
      ...raw,
      ...user,
      _id: user?._id || user?.id || raw?._id,
      id: user?.id || user?._id || raw?._id,
      uniqueId: user?.uniqueId ?? raw?.uniqueId,
      country: user?.country ?? raw?.country ?? "",
      bankDetails: user?.bankDetails ?? raw?.bankDetails ?? "",
      // Admin tables label the wallet columns differently.
      rCoin: user?.rCoin ?? raw?.rCoin ?? user?.totalSellerCoin,
      diamond: user?.diamond ?? raw?.diamond ?? user?.totalCoin,
      raw,
    };
    const normalizeImage = (value) => {
      const resolved = mediaSrc(value);
      return resolved || null;
    };

    if (!resolvedProfile) {
      return {
        ...base,
        image: normalizeImage(user?.image ?? raw?.image),
      };
    }
    return {
      ...base,
      ...resolvedProfile,
      // A caller that states the role (e.g. the BD table) wins over inference.
      role: user?.role || resolvedProfile.role,
      roleType: user?.roleType || resolvedProfile.roleType,
      image: normalizeImage(
        user?.image ?? resolvedProfile.image ?? raw?.image ?? resolvedProfile.raw?.image
      ),
      raw: { ...raw, ...(resolvedProfile.raw || {}) },
    };
  }, [user, resolvedProfile]);

  const effectiveUser = overlayUser || mergedUser;

  const roleKey = useMemo(() => {
    return String(
      effectiveUser.roleType || effectiveUser.role || ""
    ).toLowerCase();
  }, [effectiveUser.roleType, effectiveUser.role]);

  const profileIdUpper = useMemo(() => {
    return String(effectiveUser.profileId || "").toUpperCase();
  }, [effectiveUser.profileId]);

  // Human-readable account identifier. Prefer the role's profileId (BD123...),
  // then the app-facing uniqueId (10125369). The raw Mongo _id is a last resort
  // only, since it is meaningless to the account holder.
  const displayAccountId = useMemo(() => {
    if (effectiveUser.profileId) {
      return String(effectiveUser.profileId).substring(0, 12);
    }
    const uniqueId =
      effectiveUser.uniqueId ?? effectiveUser.raw?.uniqueId ?? "";
    if (uniqueId !== "" && uniqueId !== null) {
      return String(uniqueId);
    }
    return effectiveUser.id || effectiveUser._id || "";
  }, [
    effectiveUser.profileId,
    effectiveUser.uniqueId,
    effectiveUser.raw,
    effectiveUser.id,
    effectiveUser._id,
  ]);


  const isCoinSeller = useMemo(() => {
    return (
      roleKey === "coinseller" ||
      roleKey === "coin_seller" ||
      profileIdUpper.startsWith("CSL") ||
      Boolean(effectiveUser.isCoinSeller) ||
      Boolean(effectiveUser.raw?.isCoinSeller)
    );
  }, [roleKey, profileIdUpper, effectiveUser.isCoinSeller, effectiveUser.raw]);

  const isDirectSeller = useMemo(() => {
    return (
      roleKey === "directseller" ||
      roleKey === "direct_seller" ||
      profileIdUpper.startsWith("DSL") ||
      Boolean(effectiveUser.isDirectSeller) ||
      Boolean(effectiveUser.raw?.isDirectSeller)
    );
  }, [roleKey, profileIdUpper, effectiveUser.isDirectSeller, effectiveUser.raw]);

  const isCountryManager = useMemo(() => {
    return (
      roleKey === "country_manager" ||
      roleKey === "countrymanager" ||
      roleKey === "superadmin" ||
      profileIdUpper.startsWith("CM") ||
      profileIdUpper.startsWith("SUP") ||
      Boolean(effectiveUser.isCountryManager) ||
      Boolean(effectiveUser.raw?.isCountryManager)
    );
  }, [roleKey, profileIdUpper, effectiveUser.isCountryManager, effectiveUser.raw]);

  const isSubAdminRole = useMemo(() => {
    return (
      roleKey === "sub_admin" ||
      roleKey === "subadmin" ||
      profileIdUpper.startsWith("SUB") ||
      Boolean(effectiveUser.isSubAdmin) ||
      Boolean(effectiveUser.raw?.isSubAdmin)
    );
  }, [roleKey, profileIdUpper, effectiveUser.isSubAdmin, effectiveUser.raw]);
  const isSubAdmin = isSubAdminRole;

  const isBD = useMemo(() => {
    return (
      roleKey === "bd" ||
      profileIdUpper.startsWith("BD") ||
      Boolean(effectiveUser.isBD) ||
      Boolean(effectiveUser.raw?.isBD)
    );
  }, [roleKey, profileIdUpper, effectiveUser.isBD, effectiveUser.raw]);
  const isBd = isBD;

  const isBDOrSubAdmin = useMemo(() => {
    return isBD || isSubAdmin;
  }, [isBD, isSubAdmin]);

  const isAgency = useMemo(() => {
    if (roleKey === "agency") return true;
    if (roleKey && roleKey !== "agency") return false;
    if (isCountryManager || isSubAdmin || isBD || isDirectSeller || isCoinSeller) return false;
    return (
      roleKey === "agency" ||
      profileIdUpper.startsWith("AGE") ||
      Boolean(effectiveUser.isAgency) ||
      Boolean(effectiveUser.raw?.isAgency)
    );
  }, [roleKey, profileIdUpper, effectiveUser.isAgency, effectiveUser.raw, isCountryManager, isSubAdmin, isBD, isDirectSeller, isCoinSeller]);

  const isHost = useMemo(() => {
    if (roleKey === "host") return true;
    if (roleKey && roleKey !== "host") return false;
    if (isCountryManager || isSubAdmin || isBD || isDirectSeller || isCoinSeller || isAgency) return false;
    return (
      roleKey === "host" ||
      profileIdUpper.startsWith("HST") ||
      Boolean(effectiveUser.isHost) ||
      Boolean(effectiveUser.raw?.isHost)
    );
  }, [roleKey, profileIdUpper, effectiveUser.isHost, effectiveUser.raw, isCountryManager, isSubAdmin, isBD, isDirectSeller, isCoinSeller, isAgency]);

  const hasGiftStoreAccess =
    isCountryManager ||
    isSubAdmin ||
    isBD ||
    isAgency ||
    isDirectSeller ||
    isCoinSeller ||
    isHost;

  const isRegularUser = useMemo(() => {
    return (
      !isBDOrSubAdmin &&
      !isBD &&
      !isAgency &&
      !isDirectSeller &&
      !isCoinSeller &&
      !isHost &&
      !isCountryManager
    );
  }, [
    isBDOrSubAdmin,
    isBD,
    isAgency,
    isDirectSeller,
    isCoinSeller,
    isHost,
    isCountryManager,
  ]);

  const getUserRoleLabel = () => {
    if (roleKey === "host") return "Host";
    if (roleKey === "agency") return "Agency";
    if (roleKey === "bd") return "BD User";
    if (roleKey === "sub_admin" || roleKey === "subadmin") return "Sub Admin";
    if (roleKey === "country_manager" || roleKey === "countrymanager" || roleKey === "superadmin") return "Country Manager";
    if (roleKey === "directseller" || roleKey === "direct_seller" || roleKey === "reseller") return "Direct Seller";
    if (roleKey === "coinseller" || roleKey === "coin_seller") return "Coin Seller";
    // Match the seat being viewed (BD panel must say BD, never Agency).
    if (isCountryManager) return "Country Manager";
    if (isBD) return "BD User";
    if (isSubAdminRole) return "Sub Admin";
    if (isDirectSeller) return "Direct Seller";
    if (isCoinSeller) return "Coin Seller";
    if (isAgency) return "Agency";
    if (isHost) return "Host";
    if (effectiveUser.profileId) {
      const pid = effectiveUser.profileId.toUpperCase();
      if (pid.startsWith("SUB")) return "Sub Admin";
      if (pid.startsWith("BD")) return "BD User";
      if (pid.startsWith("CM")) return "Country Manager";
      if (pid.startsWith("HST")) return "Host";
      if (pid.startsWith("AGE")) return "Agency";
      if (pid.startsWith("DSL")) return "Direct Seller";
      if (pid.startsWith("CSL")) return "Coin Seller";
    }
    return effectiveUser.role || "User";
  };

  const resolveAgencyCode = () => {
    const raw = effectiveUser.raw || {};
    if (raw.agencyCode) return String(raw.agencyCode);
    const pid = String(effectiveUser.profileId || "");
    if (pid.toUpperCase().startsWith("AGE")) return pid.slice(3);
    return pid;
  };

  const resolveAgencyMongoId = () => {
    const raw = effectiveUser.raw || {};
    // App user promoted to agency → User.agency points to Agency._id
    if (raw.isAgency && raw.agency) return raw.agency;
    // Agency management row / overlay agency object
    return raw._id || effectiveUser.id || effectiveUser._id;
  };

  const [showCoinPackages, setShowCoinPackages] = useState(false);
  const [transferHistory, setTransferHistory] = useState([]);
  const [transferId, setTransferId] = useState("");
  const [transferAmount, setTransferAmount] = useState("");

  const [subAdminUserId, setSubAdminUserId] = useState("");
  const [subAdminList, setSubAdminList] = useState([]);
  const [bdMembersUserId, setBdMembersUserId] = useState("");
  const [bdMembersList, setBdMembersList] = useState([]);
  const [agencyUserId, setAgencyUserId] = useState("");
  const [agencyPhone, setAgencyPhone] = useState("");
  const [agencyBank, setAgencyBank] = useState("");
  const [agencyList, setAgencyList] = useState([]);
  const [memberAddBusy, setMemberAddBusy] = useState(false);
  const [memberRemoveBusyId, setMemberRemoveBusyId] = useState(null);
  const [directSellerUserId, setDirectSellerUserId] = useState("");
  const [directSellerList, setDirectSellerList] = useState([]);
  const [coinSellerUserId, setCoinSellerUserId] = useState("");
  const [coinSellerList, setCoinSellerList] = useState([]);

  // Direct Seller Sub-Seller / Transfer states
  const [subSellerUserId, setSubSellerUserId] = useState("");
  const [subSellerList, setSubSellerList] = useState([]);
  const [sendSubSellerId, setSendSubSellerId] = useState("");
  const [sendSubSellerCoins, setSendSubSellerCoins] = useState("");
  const [subSellerTxHistory, setSubSellerTxHistory] = useState([]);
  
  const [sendUserId, setSendUserId] = useState("");
  const [sendUserCoins, setSendUserCoins] = useState("");
  const [userTxHistory, setUserTxHistory] = useState([]);

  // Host Member states
  const [hostMemberUserId, setHostMemberUserId] = useState("");
  const [hostMemberList, setHostMemberList] = useState([]);
  const [hostInviteAgencyCode, setHostInviteAgencyCode] = useState("");

  // Host Apply / Record states
  const [hostApplications, setHostApplications] = useState([]);

  // Broadcast Data (Gift & Earning history) states
  const [broadcastRange, setBroadcastRange] = useState("today");
  const [broadcastRoomType, setBroadcastRoomType] = useState("all"); // all | 0 (Live) | 1 (Voice)
  const [broadcastFrom, setBroadcastFrom] = useState("");
  const [broadcastTo, setBroadcastTo] = useState("");
  const [broadcastData, setBroadcastData] = useState([]);
  const [broadcastSummary, setBroadcastSummary] = useState(null);
  const [broadcastLoading, setBroadcastLoading] = useState(false);
  // "Broadcast Data Enable" switch for this account (persisted server-side).
  const [broadcastEnabled, setBroadcastEnabled] = useState(true);
  const [broadcastToggleBusy, setBroadcastToggleBusy] = useState(false);

  // Load hierarchy + pending host requests from APIs when opening simulator for management roles
  useEffect(() => {
    setOverlayUser(null);
  }, [user?.id, user?._id, user?.profileId]);

  useEffect(() => {
    const accountId = effectiveUser?._id || effectiveUser?.id;
    const currentRole = String(
      effectiveUser?.roleType || effectiveUser?.role || ""
    ).toLowerCase();
    if (!accountId && !isAgency) return;

    const managementRoles = [
      "country_manager",
      "sub_admin",
      "bd",
      "direct_seller",
      "superadmin",
      "subadmin",
    ];
    if (managementRoles.includes(currentRole) || isBDOrSubAdmin || isCountryManager) {
      if (accountId) {
        getManagementTree(accountId).then(({ children }) => {
          if (!children?.length) return;
          const mapped = children.map((c) => ({
            id: c.id || c._id,
            userId: String(c.uniqueId || c.profileId || c.name || ""),
            role: c.roleType || c.role || "Member",
            totalCoin: Number(
              c.totalAgencyCoin || c.totalSellerCoin || c.totalHostCoin || c.walletCoin || 0
            ),
            totalDollar: Number(c.dollar || 0),
            name: c.name,
            profileId: c.profileId,
            roomType: c.roomType,
            image: mediaSrc(c.image) || null,
            raw: c,
          }));
          if (isCountryManager || currentRole === "country_manager" || currentRole === "superadmin") {
            setSubAdminList(mapped.filter((m) => m.role === "sub_admin"));
            setBdMembersList(mapped.filter((m) => m.role === "bd"));
            setAgencyList(
              mapped
                .filter((m) => m.role === "agency")
                .map((m) => ({ ...m, role: "Agency" }))
            );
            setDirectSellerList(mapped.filter((m) => m.role === "direct_seller"));
            setHostMemberList(
              mapped
                .filter((m) => m.role === "host")
                .map((m) => ({
                  ...m,
                  role: "Host Member",
                  userId: String(m.raw?.uniqueId || m.userId || m.profileId || ""),
                }))
            );
          } else if (currentRole === "sub_admin" || currentRole === "subadmin") {
            setBdMembersList(mapped.filter((m) => m.role === "bd"));
            setDirectSellerList(mapped.filter((m) => m.role === "direct_seller"));
          } else if (isBD || currentRole === "bd") {
            setAgencyList(mapped);
          } else if (isDirectSeller || currentRole === "direct_seller" || currentRole === "directseller") {
            const sellers = mapped
              .filter((m) => m.role === "coinseller" || m.role === "coin_seller")
              .map((m) => ({
                ...m,
                role: "Coin Seller",
                userId: String(m.raw?.uniqueId || m.userId || m.profileId || ""),
                totalCoin: Number(m.totalCoin || m.raw?.totalSellerCoin || 0),
              }));
            setSubSellerList(sellers);
            setCoinSellerList(sellers);
          }
        });
      }
    }

    if (isAgency) {
      const agencyMongoId = resolveAgencyMongoId();
      const agencyCode = resolveAgencyCode();
      const roomType = effectiveUser.roomType ?? effectiveUser.raw?.roomType ?? 0;

      if (agencyMongoId) {
        apiInstanceFetch
          .get(
            `agency/agencyWiseHost?agencyId=${agencyMongoId}&start=1&limit=100&roomType=${roomType}`
          )
          .then((res) => {
            if (!res.status) return;
            const hosts = res.data || [];
            setHostMemberList(
              hosts.map((h) => ({
                id: h._id,
                userId: String(h.uniqueId || h.name || ""),
                role: "Host Member",
                totalCoin: Number(h.rCoin || h.currentCoin || 0),
                totalDollar: Number(((h.rCoin || 0) / 20).toFixed(2)),
                name: h.name,
                image: mediaSrc(h.image) || null,
              }))
            );
          })
          .catch(() => {});

        apiInstanceFetch
          .get(
            `hostRequest/requestGetByAgency?agencyId=${agencyMongoId}&type=1&roomType=${roomType}`
          )
          .then((res) => {
            if (!res.status) return;
            setHostApplications(
              (res.data || []).map((r) => ({
                id: r._id,
                userId: r.uniqueId || r.user?.uniqueId || "",
                fullName: r.name || r.user?.name || "",
                profilePic: mediaSrc(r.profileImage || r.user?.image || "") || "",
                agentId: r.agencyCode || agencyCode,
                status:
                  r.status === 1
                    ? "Pending"
                    : r.status === 2
                      ? "Accepted"
                      : "Rejected",
                timestamp: r.date || "",
                raw: r,
              }))
            );
          })
          .catch(() => {});
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    effectiveUser?.id,
    effectiveUser?._id,
    effectiveUser?.profileId,
    effectiveUser?.role,
    effectiveUser?.roleType,
    isAgency,
    isBD,
    isBDOrSubAdmin,
    isCountryManager,
    isDirectSeller,
  ]);
  const [agentIdInput, setAgentIdInput] = useState("");
  // Host Apply (own applications) — real hostRequest records, not local state
  const [myHostApplications, setMyHostApplications] = useState([]);
  const [hostApplyMobile, setHostApplyMobile] = useState("");
  const [hostApplyRoomType, setHostApplyRoomType] = useState(0);
  const [hostApplySubmitting, setHostApplySubmitting] = useState(false);

  const [sendGiftUserId, setSendGiftUserId] = useState("");
  const [sendingGiftId, setSendingGiftId] = useState(null);
  const [giftCategory, setGiftCategory] = useState("headFrames");

  // KYC States — prefilled from the real account, never with sample names.
  const [kycFullName, setKycFullName] = useState(effectiveUser.name || "");
  const [kycDob, setKycDob] = useState("");
  const [kycNationality, setKycNationality] = useState(
    effectiveUser.country || effectiveUser.raw?.country || ""
  );
  const [kycIdType, setKycIdType] = useState("National ID");
  const [kycIdNumber, setKycIdNumber] = useState("");
  const [kycPhoneNumber, setKycPhoneNumber] = useState("");
  const [kycAddress, setKycAddress] = useState("");
  const [kycFrontFile, setKycFrontFile] = useState("");
  const [kycBackFile, setKycBackFile] = useState("");
  const [kycSelfieFile, setKycSelfieFile] = useState("");
  // Actual File objects for upload + current KYC status
  const [kycFrontFileObj, setKycFrontFileObj] = useState(null);
  const [kycBackFileObj, setKycBackFileObj] = useState(null);
  const [kycSelfieFileObj, setKycSelfieFileObj] = useState(null);
  const [kycStatus, setKycStatus] = useState("");
  const [kycSubmitting, setKycSubmitting] = useState(false);
  // Coin request (Buy / Sell / Recharge) state
  const [coinReqAmount, setCoinReqAmount] = useState("");
  const [coinReqHistory, setCoinReqHistory] = useState([]);
  const [coinReqSubmitting, setCoinReqSubmitting] = useState(false);
  // Salary level rules for the Platform Policy reference table
  const [policyLevels, setPolicyLevels] = useState([]);
  // Real gift catalog (categories + gifts) for the Send Gift screen
  const [giftCatalog, setGiftCatalog] = useState([]);
  const [giftCatIndex, setGiftCatIndex] = useState(0);

  useEffect(() => {
    setPhoneScreen("grid");
    setShowCoinPackages(false);
    setTransferId("");
    setTransferAmount("");
    setTransferHistory([]);
    setSubAdminUserId("");
    setSubAdminList([]);
    setBdMembersUserId("");
    setBdMembersList([]);
    setAgencyUserId("");
    setAgencyList([]);
    setDirectSellerUserId("");
    setDirectSellerList([]);
    setCoinSellerUserId("");
    setCoinSellerList([]);
    setSubSellerUserId("");
    setSubSellerList([]);
    setSendSubSellerId("");
    setSendSubSellerCoins("");
    setSubSellerTxHistory([]);
    setSendUserId("");
    setSendUserCoins("");
    setUserTxHistory([]);
    setHostMemberUserId("");
    setHostMemberList([]);
    setSendGiftUserId("");
    setSendingGiftId(null);
    setGiftCategory("headFrames");
    setAgentIdInput("");
    setHostApplications([]);
    setKycFullName(user?.name || "");
    setKycDob("");
    setKycNationality(user?.country || user?.raw?.country || "");
    setKycIdType("National ID");
    setKycIdNumber("");
    setKycPhoneNumber("");
    setKycAddress("");
    setKycFrontFile("");
    setKycBackFile("");
    setKycSelfieFile("");
    setSalaryData(null);
  }, [user?.id, user?._id, user?.profileId]);

  // Fetch host Live + Voice salary progress when the Salary screen opens.
  useEffect(() => {
    if (phoneScreen !== "salary") return;
    const hostId =
      effectiveUser?.raw?._id || effectiveUser?._id || effectiveUser?.id;
    if (!hostId) return;
    setSalaryLoading(true);
    apiInstanceFetch
      .get(`salaryProgress/myProgress?userId=${hostId}`)
      .then((res) => {
        if (res && res.status && res.data) {
          setSalaryData(res.data);
        } else {
          setSalaryData({ live: null, voice: null });
        }
      })
      .catch(() => setSalaryData({ live: null, voice: null }))
      .finally(() => setSalaryLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneScreen]);

  // Load the user's existing KYC (prefill + status) when the KYC screen opens.
  useEffect(() => {
    if (phoneScreen !== "kycVerification") return;
    const uid =
      (effectiveUser?.user &&
        (effectiveUser.user._id || effectiveUser.user.id || effectiveUser.user)) ||
      effectiveUser?.userId ||
      effectiveUser?.raw?.userId ||
      (String(effectiveUser?.roleType || effectiveUser?.role || "").toLowerCase() ===
        "host" ||
      String(effectiveUser?.roleType || effectiveUser?.role || "").toLowerCase() ===
        "user"
        ? effectiveUser?._id || effectiveUser?.id
        : null);
    if (!uid) return;
    apiInstanceFetch
      .get(`kyc/myKyc?userId=${uid}`)
      .then((res) => {
        if (res && res.status && res.data) {
          const k = res.data;
          setKycStatus(k.status || "");
          if (k.fullName) setKycFullName(k.fullName);
          if (k.dob) setKycDob(k.dob);
          if (k.nationality) setKycNationality(k.nationality);
          if (k.idType) setKycIdType(k.idType);
          if (k.idNumber) setKycIdNumber(k.idNumber);
          if (k.phone) setKycPhoneNumber(k.phone);
          if (k.address) setKycAddress(k.address);
        } else {
          // No KYC on file yet: start from this account's own details.
          setKycStatus("");
          setKycFullName(effectiveUser.name || "");
          setKycNationality(effectiveUser.country || effectiveUser.raw?.country || "");
        }
      })
      .catch(() => setKycStatus(""));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneScreen]);

  // Coin request screen -> type mapping
  const coinReqType =
    phoneScreen === "buyCoin"
      ? "BUY"
      : phoneScreen === "sellCoin"
      ? "SELL"
      : phoneScreen === "rechargeCoin"
      ? "RECHARGE"
      : null;

  // Load coin-request history when a Buy/Sell/Recharge screen opens.
  useEffect(() => {
    if (!coinReqType) return;
    const uid = effectiveUser?.raw?._id || effectiveUser?._id || effectiveUser?.id;
    if (!uid) return;
    setCoinReqAmount("");
    apiInstanceFetch
      .get(`coinRequest/myRequests?userId=${uid}&type=${coinReqType}`)
      .then((res) => setCoinReqHistory(res && res.status ? res.data || [] : []))
      .catch(() => setCoinReqHistory([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneScreen]);

  // Load the real gift catalog when the Send Gift screen opens.
  useEffect(() => {
    if (phoneScreen !== "sendGift") return;
    apiInstanceFetch
      .get("gift/all")
      .then((res) => {
        const cats = (res && (res.gift || res.data)) || [];
        setGiftCatalog(Array.isArray(cats) ? cats : []);
        setGiftCatIndex(0);
      })
      .catch(() => setGiftCatalog([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneScreen]);

  // Resolve the id the Broadcast Data query should be scoped to for this role.
  const broadcastAccountId = useMemo(() => {
    if (isAgency) return resolveAgencyMongoId();
    return effectiveUser?.raw?._id || effectiveUser?._id || effectiveUser?.id;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveUser, isAgency]);

  // Load Broadcast Data (gift & earning history) for the selected date range.
  useEffect(() => {
    if (phoneScreen !== "broadcastData") return;
    if (!broadcastAccountId) return;

    const params = new URLSearchParams();
    params.set("role", roleKey || "user");
    params.set("accountId", String(broadcastAccountId));
    params.set("range", broadcastRange);
    if (broadcastRoomType === "0" || broadcastRoomType === "1") {
      params.set("roomType", broadcastRoomType);
    }
    if (broadcastRange === "custom") {
      if (broadcastFrom) params.set("fromDate", broadcastFrom);
      if (broadcastTo) params.set("toDate", broadcastTo);
    }

    setBroadcastLoading(true);
    apiInstanceFetch
      .get(`giftHistory/broadcastData?${params.toString()}`)
      .then((res) => {
        if (res && res.status) {
          // Server is the source of truth for the enable switch.
          if (res.enabled !== undefined) setBroadcastEnabled(res.enabled !== false);
          setBroadcastData(Array.isArray(res.data) ? res.data : []);
          setBroadcastSummary(res.summary || null);
        } else {
          setBroadcastData([]);
          setBroadcastSummary(null);
        }
      })
      .catch(() => {
        setBroadcastData([]);
        setBroadcastSummary(null);
      })
      .finally(() => setBroadcastLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneScreen, broadcastAccountId, roleKey, broadcastRange, broadcastRoomType, broadcastFrom, broadcastTo, broadcastEnabled]);

  // Read the persisted "Broadcast Data Enable" switch when the screen opens.
  useEffect(() => {
    if (phoneScreen !== "broadcastData") return;
    if (!broadcastAccountId) return;

    const params = new URLSearchParams();
    params.set("role", roleKey || "user");
    params.set("accountId", String(broadcastAccountId));

    apiInstanceFetch
      .get(`giftHistory/broadcastAccess?${params.toString()}`)
      .then((res) => {
        if (res && res.status) setBroadcastEnabled(res.enabled !== false);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneScreen, broadcastAccountId, roleKey]);

  // Flip the switch for this account and persist it.
  const toggleBroadcastEnabled = async () => {
    if (!broadcastAccountId || broadcastToggleBusy) return;
    const next = !broadcastEnabled;
    setBroadcastToggleBusy(true);
    try {
      const res = await axios.post("giftHistory/broadcastAccess", {
        role: roleKey || "user",
        accountId: String(broadcastAccountId),
        enabled: next,
      });
      const body = res?.data ?? res;
      if (body?.status) {
        setBroadcastEnabled(body.enabled !== false);
        Toast("success", body.message || "Updated");
      } else {
        Toast("error", body?.message || "Could not update Broadcast Data access");
      }
    } catch (error) {
      Toast("error", error?.message || "Could not update Broadcast Data access");
    } finally {
      setBroadcastToggleBusy(false);
    }
  };

  // Load salary level rules when the Platform Policy screen opens.
  useEffect(() => {
    if (phoneScreen !== "platformPolicy") return;
    const rt = effectiveUser?.roomType ?? effectiveUser?.raw?.roomType ?? 0;
    apiInstanceFetch
      .get(`salaryProgress/rules?roomType=${rt}`)
      .then((res) => setPolicyLevels(res && res.status ? res.data || [] : []))
      .catch(() => setPolicyLevels([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneScreen]);

  // ---------------------------------------------------------------------------
  // Apply Hub / role applications (Phase 1-3)
  // ---------------------------------------------------------------------------
  const [applyRole, setApplyRole] = useState("agency"); // agency | bd | sub_admin
  const [applyCode, setApplyCode] = useState("");
  const [applyPhone, setApplyPhone] = useState("");
  const [applyCountry, setApplyCountry] = useState("");
  const [applyBank, setApplyBank] = useState("");
  const [applyExperience, setApplyExperience] = useState("");
  const [applyRoomType, setApplyRoomType] = useState(0);
  const [applySubmitting, setApplySubmitting] = useState(false);
  const [myApplications, setMyApplications] = useState([]);
  const [myInvites, setMyInvites] = useState([]);

  // Upline inbox + direct add
  const [inboxList, setInboxList] = useState([]);
  const [inboxBusyId, setInboxBusyId] = useState(null);
  const [requestBdId, setRequestBdId] = useState("");
  const [requestSubmitting, setRequestSubmitting] = useState(false);
  const [assignUserId, setAssignUserId] = useState("");
  const [assignLookup, setAssignLookup] = useState(null);
  const [assignPhone, setAssignPhone] = useState("");
  const [assignAgencyName, setAssignAgencyName] = useState("");
  const [assignAgencyCode, setAssignAgencyCode] = useState("");
  const [assignBusy, setAssignBusy] = useState(false);
  /** CM can pick Sub Admin / BD / Agency; other roles keep a fixed target. */
  const [assignTargetRole, setAssignTargetRole] = useState("sub_admin");

  // Agency host invite by user ID
  const [inviteUserId, setInviteUserId] = useState("");
  const [inviteBusy, setInviteBusy] = useState(false);

  // Hierarchy earnings (gift commission + salary share) and coin transfer
  const [earnings, setEarnings] = useState(null);
  const [sendCoinUserId, setSendCoinUserId] = useState("");
  const [sendCoinAmount, setSendCoinAmount] = useState("");
  const [sendCoinBusy, setSendCoinBusy] = useState(false);

  const accountMongoId = effectiveUser?._id || effectiveUser?.id;
  // App User Mongo id (never the ManagementAccount / Agency seat id).
  // KYC / Apply Hub / Host invites all key off the User document.
  const appUserId =
    (effectiveUser?.user &&
      (effectiveUser.user._id || effectiveUser.user.id || effectiveUser.user)) ||
    effectiveUser?.userId ||
    effectiveUser?.raw?.userId ||
    (roleKey === "user" || roleKey === "host"
      ? effectiveUser?._id || effectiveUser?.id
      : null) ||
    effectiveUser?.raw?._id ||
    effectiveUser?._id ||
    effectiveUser?.id;

  /** Roles this panel is allowed to add via User ID (User App portal). */
  const assignableRoles = useMemo(() => {
    if (isCountryManager) return ["sub_admin", "bd", "agency", "host", "direct_seller"];
    if (roleKey === "sub_admin" || roleKey === "subadmin" || profileIdUpper.startsWith("SUB"))
      return ["bd", "direct_seller"];
    if (isBD) return ["agency"];
    return [];
  }, [isCountryManager, isBD, roleKey, profileIdUpper]);

  const assignableRole = useMemo(() => {
    if (!assignableRoles.length) return null;
    if (assignableRoles.length > 1) {
      return assignableRoles.includes(assignTargetRole)
        ? assignTargetRole
        : assignableRoles[0];
    }
    return assignableRoles[0];
  }, [assignableRoles, assignTargetRole]);

  const roleOptionLabel = (role) => {
    if (role === "agency") return "Agency";
    if (role === "bd") return "BD Center";
    if (role === "sub_admin") return "Sub Admin";
    if (role === "direct_seller") return "Direct Seller";
    if (role === "host") return "Host";
    return role;
  };

  const mapTreeChildren = (children = []) =>
    children.map((c) => ({
      id: c.id || c._id,
      userId: String(c.uniqueId || c.profileId || c.name || ""),
      uniqueId: c.uniqueId || "",
      role: c.roleType || c.role || "Member",
      totalCoin: Number(c.totalAgencyCoin || c.totalSellerCoin || c.totalHostCoin || c.walletCoin || 0),
      totalDollar: Number(c.dollar || 0),
      name: c.name,
      profileId: c.profileId,
      roomType: c.roomType,
      image: mediaSrc(c.image) || null,
      raw: c,
    }));

  const refreshHierarchyLists = async () => {
    if (!accountMongoId) return;
    const tree = await getManagementTree(accountMongoId);
    const mapped = mapTreeChildren(tree.children || []);
    if (isCountryManager) {
      setSubAdminList(mapped.filter((m) => m.role === "sub_admin"));
      setBdMembersList(mapped.filter((m) => m.role === "bd"));
      setAgencyList(
        mapped
          .filter((m) => m.role === "agency")
          .map((m) => ({
            ...m,
            role: "Agency",
            userId: m.raw?.uniqueId || m.profileId || m.userId,
          }))
      );
      setDirectSellerList(mapped.filter((m) => m.role === "direct_seller"));
      setHostMemberList(
        mapped
          .filter((m) => m.role === "host")
          .map((m) => ({
            ...m,
            role: "Host Member",
            userId: String(m.uniqueId || m.userId || m.profileId || ""),
          }))
      );
      return;
    }
    if (isSubAdminRole) {
      setBdMembersList(mapped.filter((m) => m.role === "bd"));
      setDirectSellerList(mapped.filter((m) => m.role === "direct_seller"));
      return;
    }
    if (isBD) {
      setAgencyList(mapped);
      return;
    }
    if (isDirectSeller) {
      const sellers = mapped
        .filter((m) => m.role === "coinseller" || m.role === "coin_seller")
        .map((m) => ({
          ...m,
          role: "Coin Seller",
          userId: String(m.raw?.uniqueId || m.userId || m.profileId || ""),
          totalCoin: Number(m.totalCoin || m.raw?.totalSellerCoin || 0),
        }));
      setSubSellerList(sellers);
      setCoinSellerList(sellers);
    }
  };

  const panelCreateCoinSeller = async (uniqueId) => {
    if (!accountMongoId) {
      Toast("error", "Account not found.");
      return null;
    }
    if (!uniqueId || !String(uniqueId).trim()) {
      Toast("error", "Enter the user ID.");
      return null;
    }
    const res = await apiInstanceFetch.post("coinSeller/panelCreate", {
      accountId: accountMongoId,
      uniqueId: String(uniqueId).trim(),
    });
    if (res && res.status) {
      Toast("success", res.message || "Coin Seller added.");
      await refreshHierarchyLists();
      if (res.data) {
        const row = {
          id: res.data._id,
          userId: String(res.data.uniqueId || res.data.user?.uniqueId || ""),
          role: "Coin Seller",
          totalCoin: Number(res.data.coin || 0),
          totalDollar: 0,
          name: res.data.user?.name || res.data.name,
          image: mediaSrc(res.data.user?.image || "") || null,
        };
        setCoinSellerList((prev) =>
          prev.some((p) => String(p.id) === String(row.id)) ? prev : [row, ...prev]
        );
        setSubSellerList((prev) =>
          prev.some((p) => String(p.id) === String(row.id)) ? prev : [row, ...prev]
        );
      }
      return res;
    }
    Toast("error", (res && res.message) || "Could not add this user");
    return null;
  };

  const resolveMemberType = (member) => {
    const role = String(member?.role || member?.raw?.roleType || "").toLowerCase();
    if (role.includes("agency")) return "agency";
    if (role.includes("coin") || role.includes("sub seller")) return "coinseller";
    if (role.includes("host")) return "host";
    return "management";
  };

  const refreshHostMembers = async () => {
    const agencyMongoId = resolveAgencyMongoId();
    if (!agencyMongoId) return;
    const roomType = effectiveUser.roomType ?? effectiveUser.raw?.roomType ?? 0;
    try {
      const hostsRes = await apiInstanceFetch.get(
        `agency/agencyWiseHost?agencyId=${agencyMongoId}&start=1&limit=100&roomType=${roomType}`
      );
      if (hostsRes?.status) {
        setHostMemberList(
          (hostsRes.data || []).map((h) => ({
            id: h._id,
            userId: String(h.uniqueId || h.name || ""),
            role: "Host Member",
            totalCoin: Number(h.rCoin || h.currentCoin || 0),
            totalDollar: Number(((h.rCoin || 0) / 20).toFixed(2)),
            name: h.name,
            image: mediaSrc(h.image) || null,
          }))
        );
      }
    } catch (err) {
      /* ignore refresh errors */
    }
  };

  /** User App portal remove/unassign — same deactivate rules as Admin Panel. */
  const panelUnassignMember = async ({ memberId, memberType, label, role }) => {
    if (!accountMongoId) {
      Toast("error", "Account not found.");
      return false;
    }
    if (!memberId) {
      Toast("error", "Member not found.");
      return false;
    }
    const display = label || "this member";
    const roleStr = String(role || memberType || "").toLowerCase();
    const isBdSeat = roleStr === "bd" || roleStr.includes("bd");
    const warning = isBdSeat
      ? `Remove ${display} from your team?\n\nAgencies and hosts under this BD stay active. Their user IDs are not banned. They can request another BD from the Requests page.`
      : `Remove ${display} from your team?\n\nTheir role access will be revoked. User IDs are not banned.`;
    if (!window.confirm(warning)) {
      return false;
    }
    try {
      setMemberRemoveBusyId(String(memberId));
      const res = await apiInstanceFetch.post("managementAccount/phone/unassign", {
        accountId: accountMongoId,
        memberId,
        memberType: memberType || "management",
        roomType: effectiveUser.roomType ?? effectiveUser.raw?.roomType ?? 0,
      });
      if (res && res.status) {
        Toast("success", res.message || "Member removed.");
        if (memberType === "host") {
          if (isCountryManager) await refreshHierarchyLists();
          else await refreshHostMembers();
        } else {
          await refreshHierarchyLists();
          // Optimistic local list cleanup so UI updates even if tree is momentarily stale.
          const idStr = String(memberId);
          const drop = (list) => list.filter((m) => String(m.id) !== idStr);
          setSubAdminList(drop);
          setBdMembersList(drop);
          setAgencyList(drop);
          setDirectSellerList(drop);
          setCoinSellerList(drop);
          setSubSellerList(drop);
        }
        return true;
      }
      Toast("error", (res && res.message) || "Could not remove this member");
      return false;
    } catch (err) {
      Toast("error", "Could not remove this member");
      return false;
    } finally {
      setMemberRemoveBusyId(null);
    }
  };

  const renderProfileCell = (m, defaultRoleLabel = "TM") => {
    const avatarUrl = mediaSrc(
      m?.image || m?.user?.image || m?.raw?.image || m?.raw?.user?.image || ""
    ) || null;
    const nameStr = m?.name || m?.userName || m?.user?.name || m?.raw?.name || m?.raw?.user?.name || "User";
    const initials = String(nameStr || defaultRoleLabel).substring(0, 2).toUpperCase();

    return (
      <div className="d-flex align-items-center gap-2">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={nameStr}
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              objectFit: "cover",
              border: "1px solid #e4eeff",
              flexShrink: 0,
            }}
            onError={(e) => {
              e.target.style.display = "none";
              if (e.target.nextSibling) e.target.nextSibling.style.display = "flex";
            }}
          />
        ) : null}
        <div
          style={{
            width: "28px",
            height: "28px",
            borderRadius: "50%",
            backgroundColor: "#e4eeff",
            color: "#3867d6",
            display: avatarUrl ? "none" : "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "800",
            fontSize: "10px",
            flexShrink: 0,
          }}
        >
          {initials}
        </div>
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          <span
            style={{
              fontWeight: "700",
              color: "#2f3542",
              fontSize: "11px",
              textOverflow: "ellipsis",
              overflow: "hidden",
              whiteSpace: "nowrap",
            }}
          >
            {nameStr}
          </span>
        </div>
      </div>
    );
  };

  const renderUserIdCell = (m) => {
    const mainId = m?.profileId || m?.agencyCode || m?.userId || "—";
    const appUniqueId =
      m?.uniqueId || m?.user?.uniqueId || m?.raw?.uniqueId || m?.raw?.user?.uniqueId || null;

    return (
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontWeight: "800", color: "#3867d6", fontSize: "11px", letterSpacing: "0.3px" }}>
          {mainId}
        </span>
        {appUniqueId && String(appUniqueId) !== String(mainId) && (
          <span style={{ color: "#747d8c", fontSize: "9.5px", fontWeight: "600" }}>
            ID: {appUniqueId}
          </span>
        )}
      </div>
    );
  };

  const renderRemoveButton = (member, memberType) => {
    const id = member?.id || member?._id;
    const busy = String(memberRemoveBusyId || "") === String(id);
    return (
      <button
        type="button"
        disabled={busy}
        onClick={(e) => {
          e.stopPropagation();
          panelUnassignMember({
            memberId: id,
            memberType: memberType || resolveMemberType(member),
            label: member.userId || member.name || member.profileId || "member",
            role: member.role || member.raw?.roleType || memberType,
          });
        }}
        className="btn btn-outline-danger btn-sm"
        style={{
          fontSize: "9px",
          fontWeight: "700",
          borderRadius: "6px",
          padding: "2px 8px",
          whiteSpace: "nowrap",
        }}
        title="Remove from team"
      >
        {busy ? "..." : "Remove"}
      </button>
    );
  };

  /** Public phone-panel safe assign — uses roleApplication/directAssign (app key). */
  const panelDirectAssign = async ({
    targetRole,
    uniqueId,
    phoneNumber = "",
    bankDetails = "",
    agencyCode = "",
    name = "",
  }) => {
    if (!accountMongoId) {
      Toast("error", "Account not found.");
      return null;
    }
    if (!uniqueId || !String(uniqueId).trim()) {
      Toast("error", "Enter the user ID.");
      return null;
    }
    if (targetRole === "agency" && !String(name || "").trim()) {
      Toast("error", "Agency name is required.");
      return null;
    }
    if (targetRole === "host") {
      if (!String(agencyCode || "").trim()) {
        Toast("error", "Enter the agency code this host will join.");
        return null;
      }
      const res = await apiInstanceFetch.post("hostRequest/invite", {
        accountId: accountMongoId,
        agencyCode: String(agencyCode).trim(),
        uniqueId: String(uniqueId).trim(),
        roomType: effectiveUser.roomType ?? effectiveUser.raw?.roomType ?? 0,
      });
      if (res && res.status) {
        Toast("success", res.message || "Host invitation sent.");
        await refreshHierarchyLists();
        return res;
      }
      Toast("error", (res && res.message) || "Could not add this host");
      return null;
    }
    const res = await apiInstanceFetch.post("roleApplication/directAssign", {
      accountId: accountMongoId,
      targetRole,
      uniqueId: String(uniqueId).trim(),
      roomType: effectiveUser.roomType ?? effectiveUser.raw?.roomType ?? 0,
      phoneNumber: String(phoneNumber || "").trim(),
      bankDetails: String(bankDetails || "").trim(),
      // For agency hire: the app User ID is the agency code.
      agencyCode: String(agencyCode || (targetRole === "agency" ? uniqueId : "") || "").trim(),
      name: String(name || "").trim(),
    });
    if (res && res.status) {
      Toast("success", res.message || "Added.");
      await refreshHierarchyLists();
      return res;
    }
    Toast("error", (res && res.message) || "Could not add this user");
    return null;
  };

  const loadMyApplications = () => {
    if (!appUserId) return;
    apiInstanceFetch
      .get(`roleApplication/mine?userId=${appUserId}`)
      .then((res) => setMyApplications(res && res.status ? res.data || [] : []))
      .catch(() => setMyApplications([]));
    apiInstanceFetch
      .get(`hostRequest/myRequests?userId=${appUserId}`)
      .then((res) => {
        const rows = res && res.status ? res.data || [] : [];
        setMyHostApplications(rows);
        setMyInvites(rows.filter((r) => r.origin === "agency_invite" && r.status === 1));
      })
      .catch(() => setMyInvites([]));
  };

  useEffect(() => {
    if (phoneScreen !== "applyHub") return;
    setApplyCountry(effectiveUser.country || effectiveUser.raw?.country || "");
    loadMyApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneScreen]);

  useEffect(() => {
    if (phoneScreen !== "requestInbox") return;
    setApplyCountry(effectiveUser.country || effectiveUser.raw?.country || "");
    loadMyApplications();
    if (isBD && accountMongoId) {
      apiInstanceFetch
        .get(`roleApplication/inbox?accountId=${accountMongoId}`)
        .then((res) => setInboxList(res && res.status ? res.data || [] : []))
        .catch(() => setInboxList([]));
    } else {
      setInboxList([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneScreen]);

  /** True for the hierarchy roles that hold a commission wallet. */
  const hasRoleWallet = useMemo(
    () => isBD || isSubAdminRole || isCountryManager || isDirectSeller,
    [isBD, isSubAdminRole, isCountryManager, isDirectSeller]
  );

  const loadEarnings = () => {
    if (!accountMongoId) return;
    apiInstanceFetch
      .get(`roleEarning/myEarnings?accountId=${accountMongoId}`)
      .then((res) => setEarnings(res && res.status ? res.data : null))
      .catch(() => setEarnings(null));
  };

  useEffect(() => {
    if (phoneScreen !== "roleEarnings" && phoneScreen !== "sendCoin") return;
    loadEarnings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneScreen]);

  const transferCoinToUniqueId = async (uniqueId, amount, { onSuccess } = {}) => {
    if (!accountMongoId) {
      Toast("error", "Account not found.");
      return false;
    }
    const id = String(uniqueId || "").trim();
    const coins = Number(amount);
    if (!id) {
      Toast("error", "Enter the user ID.");
      return false;
    }
    if (!coins || coins <= 0) {
      Toast("error", "Enter a valid amount.");
      return false;
    }
    try {
      setSendCoinBusy(true);
      const res = await apiInstanceFetch.post("roleEarning/transferCoin", {
        accountId: accountMongoId,
        uniqueId: id,
        amount: coins,
      });
      if (res && res.status) {
        Toast("success", res.message || "Coins sent.");
        if (typeof onSuccess === "function") onSuccess(coins, id);
        loadEarnings();
        return true;
      }
      Toast("error", (res && res.message) || "Transfer failed");
      return false;
    } catch (err) {
      Toast("error", "Transfer failed");
      return false;
    } finally {
      setSendCoinBusy(false);
    }
  };

  const submitSendCoin = async () => {
    await transferCoinToUniqueId(sendCoinUserId, sendCoinAmount, {
      onSuccess: () => {
        setSendCoinUserId("");
        setSendCoinAmount("");
      },
    });
  };

  const submitRoleApplication = async () => {
    if (!appUserId) {
      Toast("error", "User not found.");
      return;
    }
    if (applyRole === "agency" && !applyBank.trim() && !isAgency) {
      Toast("error", "Bank details are required for an agency application.");
      return;
    }
    if (!applyPhone.trim()) {
      Toast("error", "Please enter your mobile number.");
      return;
    }
    if (applyRole === "host") {
      if (!applyCode.trim()) {
        Toast("error", "Please enter the Agent ID (agency code).");
        return;
      }
      try {
        setApplySubmitting(true);
        const uid = appUserId;
        const res = await apiInstanceFetch.post("hostRequest/createRequest", {
          userId: uid,
          name: effectiveUser.name || "",
          uniqueId: String(effectiveUser.uniqueId || ""),
          mobileNumber: applyPhone.trim(),
          agencyCode: applyCode.trim(),
          roomType: applyRoomType,
        });
        if (res && res.status) {
          Toast("success", res.message || "Application submitted successfully!");
          setApplyCode("");
          loadMyApplications();
        } else {
          Toast("error", (res && res.message) || "Application failed");
        }
      } catch (err) {
        Toast("error", "Application failed");
      } finally {
        setApplySubmitting(false);
      }
      return;
    }
    try {
      setApplySubmitting(true);
      const res = await apiInstanceFetch.post("roleApplication/create", {
        userId: appUserId,
        targetRole: applyRole,
        referralCode: applyCode.trim(),
        roomType: applyRoomType,
        name: effectiveUser.name || "",
        uniqueId: String(effectiveUser.uniqueId || ""),
        phoneNumber: applyPhone.trim(),
        country: applyCountry.trim(),
        bankDetails: applyBank.trim(),
        experience: applyExperience.trim(),
      });
      if (res && res.status) {
        Toast("success", res.message || "Application submitted.");
        setApplyCode("");
        setApplyExperience("");
        loadMyApplications();
      } else {
        Toast("error", (res && res.message) || "Application failed");
      }
    } catch (err) {
      Toast("error", "Application failed");
    } finally {
      setApplySubmitting(false);
    }
  };

  const submitAgencyBdRequest = async () => {
    if (!appUserId) {
      Toast("error", "User not found.");
      return;
    }
    if (!requestBdId.trim()) {
      Toast("error", "Enter the BD ID.");
      return;
    }
    if (!isAgency && !applyPhone.trim()) {
      Toast("error", "Please enter your mobile number.");
      return;
    }
    if (!isAgency && !applyBank.trim()) {
      Toast("error", "Bank details are required for an agency application.");
      return;
    }
    try {
      setRequestSubmitting(true);
      const res = await apiInstanceFetch.post("roleApplication/create", {
        userId: appUserId,
        targetRole: "agency",
        referralCode: requestBdId.trim(),
        roomType: applyRoomType,
        name: effectiveUser.name || "",
        uniqueId: String(effectiveUser.uniqueId || effectiveUser.profileId || ""),
        phoneNumber: applyPhone.trim(),
        country: applyCountry.trim() || effectiveUser.country || "",
        bankDetails: applyBank.trim(),
      });
      if (res && res.status) {
        Toast("success", res.message || "Request sent.");
        setRequestBdId("");
        loadMyApplications();
      } else {
        Toast("error", (res && res.message) || "Request failed");
      }
    } catch (err) {
      Toast("error", "Request failed");
    } finally {
      setRequestSubmitting(false);
    }
  };

  const respondToInvite = async (requestId, type) => {
    try {
      const res = await axios.patch(
        `hostRequest/respondToInvite?requestId=${requestId}&userId=${appUserId}&type=${type}`
      );
      const body = res?.data ?? res;
      if (!body.status) {
        Toast("error", body.message || "Action failed");
        return;
      }
      Toast(type === "accept" ? "success" : "warning", body.message);
      loadMyApplications();
    } catch (err) {
      Toast("error", "Action failed");
    }
  };

  const activateAssignment = async (requestId, type) => {
    try {
      const res = await axios.patch(
        `roleApplication/activate?requestId=${requestId}&userId=${appUserId}&type=${type}`
      );
      const body = res?.data ?? res;
      if (!body.status) {
        Toast("error", body.message || "Action failed");
        return;
      }
      Toast(type === "accept" ? "success" : "warning", body.message);
      loadMyApplications();
    } catch (err) {
      Toast("error", "Action failed");
    }
  };

  const decideApplication = async (requestId, type) => {
    try {
      setInboxBusyId(requestId);
      const res = await axios.patch(
        `roleApplication/decide?requestId=${requestId}&accountId=${accountMongoId}&type=${type}` +
          (type === "decline" ? "&reason=Rejected" : "")
      );
      const body = res?.data ?? res;
      if (!body.status) {
        Toast("error", body.message || "Action failed");
        return;
      }
      Toast(type === "accept" ? "success" : "warning", body.message);
      const list = await apiInstanceFetch.get(
        `roleApplication/inbox?accountId=${accountMongoId}`
      );
      setInboxList(list && list.status ? list.data || [] : []);
      await refreshHierarchyLists();
    } catch (err) {
      Toast("error", "Action failed");
    } finally {
      setInboxBusyId(null);
    }
  };

  const lookupAssignUser = async () => {
    if (!assignUserId.trim()) {
      Toast("error", "Enter a user ID to search.");
      return;
    }
    try {
      const res = await apiInstanceFetch.get(
        `roleApplication/lookupUser?uniqueId=${assignUserId.trim()}`
      );
      if (res && res.status) {
        setAssignLookup(res.data);
        const foundId = String(res.data?.uniqueId || assignUserId.trim());
        // BD/CM agency hire: User ID becomes the agency code.
        if (assignableRole === "agency") {
          setAssignAgencyCode(foundId);
          setAssignAgencyName(String(res.data?.name || "").trim());
        }
      } else {
        setAssignLookup(null);
        Toast("error", (res && res.message) || "User not found");
      }
    } catch (err) {
      setAssignLookup(null);
      Toast("error", "User not found");
    }
  };

  const submitDirectAssign = async () => {
    if (!assignableRole) return;
    try {
      setAssignBusy(true);
      const res = await panelDirectAssign({
        targetRole: assignableRole,
        uniqueId: assignUserId,
        phoneNumber: assignPhone,
        bankDetails: "",
        agencyCode:
          assignableRole === "agency"
            ? assignAgencyCode || assignUserId
            : assignAgencyCode,
        name:
          assignableRole === "agency"
            ? assignAgencyName || assignLookup?.name || ""
            : assignLookup?.name || "",
      });
      if (res) {
        setAssignUserId("");
        setAssignLookup(null);
        setAssignPhone("");
        setAssignAgencyName("");
        setAssignAgencyCode("");
      }
    } catch (err) {
      Toast("error", "Could not add this user");
    } finally {
      setAssignBusy(false);
    }
  };

  const sendHostInvite = async () => {
    if (!inviteUserId.trim()) {
      Toast("error", "Enter the user ID to invite.");
      return;
    }
    const agencyMongoId = resolveAgencyMongoId();
    if (!agencyMongoId) {
      Toast("error", "Agency not found.");
      return;
    }
    try {
      setInviteBusy(true);
      const res = await apiInstanceFetch.post("hostRequest/invite", {
        agencyId: agencyMongoId,
        uniqueId: inviteUserId.trim(),
        roomType: effectiveUser.roomType ?? effectiveUser.raw?.roomType ?? 0,
      });
      if (res && res.status) {
        Toast("success", res.message || "Invitation sent.");
        setInviteUserId("");
      } else {
        Toast("error", (res && res.message) || "Could not send the invitation");
      }
    } catch (err) {
      Toast("error", "Could not send the invitation");
    } finally {
      setInviteBusy(false);
    }
  };

  // Load this account's real host applications when the Host Apply screen opens.
  useEffect(() => {
    if (phoneScreen !== "hostApply") return;
    const uid = effectiveUser?.raw?._id || effectiveUser?._id || effectiveUser?.id;
    if (!uid) return;
    apiInstanceFetch
      .get(`hostRequest/myRequests?userId=${uid}`)
      .then((res) =>
        setMyHostApplications(res && res.status ? res.data || [] : [])
      )
      .catch(() => setMyHostApplications([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneScreen]);

  const submitHostApply = async () => {
    const uid = effectiveUser?.raw?._id || effectiveUser?._id || effectiveUser?.id;
    if (!uid) {
      Toast("error", "User not found.");
      return;
    }
    if (!agentIdInput.trim()) {
      Toast("error", "Please enter a valid Agent ID");
      return;
    }
    if (!hostApplyMobile.trim()) {
      Toast("error", "Please enter your mobile number");
      return;
    }
    try {
      setHostApplySubmitting(true);
      const res = await apiInstanceFetch.post("hostRequest/createRequest", {
        userId: uid,
        name: effectiveUser.name || "",
        uniqueId: String(effectiveUser.uniqueId || effectiveUser.raw?.uniqueId || ""),
        mobileNumber: hostApplyMobile.trim(),
        agencyCode: agentIdInput.trim(),
        roomType: hostApplyRoomType,
      });
      if (res && res.status) {
        Toast("success", res.message || "Application submitted successfully!");
        setAgentIdInput("");
        const list = await apiInstanceFetch.get(
          `hostRequest/myRequests?userId=${uid}`
        );
        setMyHostApplications(list && list.status ? list.data || [] : []);
      } else {
        Toast("error", (res && res.message) || "Application failed");
      }
    } catch (err) {
      Toast("error", "Application failed");
    } finally {
      setHostApplySubmitting(false);
    }
  };

  const submitCoinRequest = async () => {
    const uid = effectiveUser?.raw?._id || effectiveUser?._id || effectiveUser?.id;
    const amount = Number(coinReqAmount);
    if (!uid) { Toast("error", "User not found."); return; }
    if (!amount || amount <= 0) { Toast("error", "Enter a valid amount."); return; }
    try {
      setCoinReqSubmitting(true);
      const rate = Number(effectiveUser.rCoinForCashOut || 20);
      const res = await apiInstanceFetch.post("coinRequest/create", {
        userId: uid,
        roleType: effectiveUser.roleType || effectiveUser.role || "",
        type: coinReqType,
        amount,
        dollarAmount: Number((amount / rate).toFixed(2)),
      });
      if (res && res.status) {
        Toast("success", "Request submitted successfully.");
        setCoinReqAmount("");
        const list = await apiInstanceFetch.get(
          `coinRequest/myRequests?userId=${uid}&type=${coinReqType}`
        );
        setCoinReqHistory(list && list.status ? list.data || [] : []);
      } else {
        Toast("error", (res && res.message) || "Request failed");
      }
    } catch (err) {
      Toast("error", "Request failed");
    } finally {
      setCoinReqSubmitting(false);
    }
  };

  const handleSimulatorBack = () => {
    if (overlayUser) {
      setOverlayUser(null);
      setPhoneScreen("grid");
      return;
    }
    onBack();
  };

  const openAgencySimulator = (agencyItem) => {
    const code = String(agencyItem.profileId || agencyItem.userId || "").replace(
      /^AGE/i,
      ""
    );
    setOverlayUser({
      id: agencyItem.id || agencyItem._id,
      _id: agencyItem.id || agencyItem._id,
      name: agencyItem.name || agencyItem.userId || "Agency",
      profileId: `AGE${code}`,
      role: "agency",
      roleType: "agency",
      roomType: agencyItem.roomType ?? 0,
      image: mediaSrc(agencyItem.image || "") || null,
      phoneNumber: agencyItem.phoneNumber || "",
      raw: agencyItem.raw || {
        _id: agencyItem.id || agencyItem._id,
        agencyCode: code,
        roomType: agencyItem.roomType ?? 0,
        name: agencyItem.name,
      },
    });
    setPhoneScreen("grid");
    Toast("success", "Opened Agency phone portal");
  };

  const combinedTeamList = useMemo(() => {
    return [
      ...subAdminList.map(item => ({ ...item, role: "Sub Admin", roomLevel: "Level 4" })),
      ...bdMembersList.map(item => ({ ...item, role: "BD Member", roomLevel: "Level 2" })),
      ...agencyList.map(item => ({ ...item, role: "Agency Member", roomLevel: "Level 6" })),
      ...directSellerList.map(item => ({ ...item, role: "Direct Seller", roomLevel: "Level 1" })),
      ...hostMemberList.map(item => ({ ...item, role: "Host Member", roomLevel: "Host" })),
    ];
  }, [subAdminList, bdMembersList, agencyList, directSellerList, hostMemberList]);

  // Permissions state fallback
  const adminPerms = user.permissions || {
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
    setting: true
  };

  const togglePermission = (permissionKey) => {
    const updatedPermissions = {
      ...adminPerms,
      [permissionKey]: !adminPerms[permissionKey]
    };
    const updatedUser = {
      ...user,
      permissions: updatedPermissions
    };
    onUpdateUser(updatedUser);
    const status = updatedPermissions[permissionKey] ? "granted" : "revoked";
    const displayName = permissionKey.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    Toast(updatedPermissions[permissionKey] ? "success" : "warning", `${displayName} access ${status} successfully.`);
  };

  const handleExchangeCoins = () => {
    Toast(
      "error",
      "Coin package exchange is not live yet. Use Buy/Sell/Recharge Coin requests — Master Admin approves them."
    );
  };

  const handleSendTransferInternal = () => {
    Toast(
      "error",
      "Dollar transfer is not live yet. Use Send Coin to transfer from your role wallet to a user ID."
    );
    setPhoneScreen("sendCoin");
  };

  return (
    <>
      {!embedded && <div style={{ height: "10px" }}></div>}
        <div className="row">
          <div className="col-12">
            {!embedded && (
            <div className="page-title mb-4">
              <div className="row align-items-center">
                <div className="col-12 col-md-6 order-md-1 order-last">
                  <button
                    className="btn btn-danger custom-btn mb-2 d-flex align-items-center gap-2"
                    onClick={handleSimulatorBack}
                    style={{ borderRadius: "50px", padding: "8px 20px" }}
                  >
                    <i className="fas fa-chevron-left"></i>{" "}
                    {overlayUser ? "Back to Parent Profile" : "Go Back"}
                  </button>
                  <h3 className="text-light m-0 mt-2">
                    Access Control: {effectiveUser.name}
                    {isAgency ? " (Agency App)" : ""}
                  </h3>
                </div>
                <div className="col-12 col-md-6 order-md-2 order-first">
                  <nav aria-label="breadcrumb" className="breadcrumb-header float-start float-lg-end">
                    <ol className="breadcrumb">
                      <li className="breadcrumb-item">
                        <Link to="/admin/dashboard" className="text-danger">
                          Dashboard
                        </Link>
                      </li>
                      <li className="breadcrumb-item">
                        <span className="text-danger cursor-pointer" onClick={handleSimulatorBack}>
                          {getUserRoleLabel()}
                        </span>
                      </li>
                      <li className="breadcrumb-item active" aria-current="page">
                        Access Control
                      </li>
                    </ol>
                  </nav>
                </div>
              </div>
            </div>
            )}
            {/* Viewport Mode Switcher (Mobile / Tablet / Desktop) */}
            <div className="d-flex justify-content-center align-items-center mb-3">
              <div
                style={{
                  backgroundColor: "#1e272e",
                  borderRadius: "50px",
                  padding: "4px",
                  border: "1px solid #485460",
                  display: "inline-flex",
                  gap: "4px",
                  boxShadow: "0 4px 15px rgba(0, 0, 0, 0.25)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setViewportMode("mobile")}
                  style={{
                    padding: "7px 18px",
                    borderRadius: "40px",
                    border: "none",
                    fontSize: "12px",
                    fontWeight: "700",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                    transition: "all 0.2s ease",
                    backgroundColor: viewportMode === "mobile" ? "#ff3b82" : "transparent",
                    color: viewportMode === "mobile" ? "#ffffff" : "#a4b0be",
                  }}
                  title="Switch to Mobile Phone View (365px)"
                >
                  <i className="fas fa-mobile-alt"></i> Mobile
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode("tablet")}
                  style={{
                    padding: "7px 18px",
                    borderRadius: "40px",
                    border: "none",
                    fontSize: "12px",
                    fontWeight: "700",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                    transition: "all 0.2s ease",
                    backgroundColor: viewportMode === "tablet" ? "#3867d6" : "transparent",
                    color: viewportMode === "tablet" ? "#ffffff" : "#a4b0be",
                  }}
                  title="Switch to Tablet View (750px)"
                >
                  <i className="fas fa-tablet-alt"></i> Tablet
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode("desktop")}
                  style={{
                    padding: "7px 20px",
                    borderRadius: "40px",
                    border: "none",
                    fontSize: "12px",
                    fontWeight: "700",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                    transition: "all 0.2s ease",
                    backgroundColor: viewportMode === "desktop" ? "#10ac84" : "transparent",
                    color: viewportMode === "desktop" ? "#ffffff" : "#a4b0be",
                  }}
                  title="Switch to Full Desktop / Wide Dashboard View"
                >
                  <i className="fas fa-desktop"></i> Desktop (Expanded)
                </button>
              </div>
            </div>

            {/* Centered Phone / Tablet / Desktop Simulator */}
            <div className={`d-flex justify-content-center align-items-center ${embedded ? "py-1" : "py-2"} ${viewportMode === "desktop" ? "w-100 px-0" : ""}`}>
              <div style={getDynamicFrameStyle()} className={viewportMode === "desktop" ? "w-100" : ""}>
                {/* Phone Notch (Hidden in Desktop mode) */}
                {viewportMode !== "desktop" && <div style={phoneNotchStyle}></div>}
                
                {/* Simulator Screen Container */}
                <div style={getDynamicScreenStyle()} className={`phone-screen-scroll mode-${viewportMode}`}>
                  {phoneScreen === "grid" && (
                    <>
                      {/* User Profile Header Card */}
                      <div style={headerCardStyle}>
                        {effectiveUser.image ? (
                          <img
                            src={mediaSrc(effectiveUser.image)}
                            alt={effectiveUser.name}
                            style={avatarStyle}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              if (e.currentTarget.nextElementSibling) {
                                e.currentTarget.nextElementSibling.style.display = "flex";
                              }
                            }}
                          />
                        ) : (
                          // No stock photo stand-in: show the account's own initial.
                          <div
                            style={{
                              ...avatarStyle,
                              display: effectiveUser.image ? "none" : "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              backgroundColor: "#dfe4ea",
                              color: "#57606f",
                              fontWeight: 800,
                              fontSize: "18px",
                            }}
                            aria-label={effectiveUser.name || "Account"}
                          >
                            {String(effectiveUser.name || "?").charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div style={{ flex: 1 }}>
                          <h5 style={{ margin: 0, fontWeight: "700", fontSize: "16px" }}>{effectiveUser.name}</h5>
                          <p style={{ margin: 0, fontSize: "11px", color: "#747d8c", fontWeight: "500" }}>User ID: #{displayAccountId}</p>
                          <div style={{ display: "flex", gap: "6px", marginTop: "4px" }}>
                            <span style={{ fontSize: "10px", padding: "2px 8px", backgroundColor: "#f1f2f6", borderRadius: "10px", fontWeight: "600", color: "#2f3542", display: "inline-flex", alignItems: "center" }}>
                              <i className="fas fa-user-tag text-primary" style={{ fontSize: "8px", marginRight: "3px" }}></i>{getUserRoleLabel()}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Top Row Cards: Income, Broadcast, Bank */}
                      <div style={gridCardStyle}>
                        <div className="row g-2">
                          {/* Income */}
                          <div className="col-4">
                            <div
                              onClick={() => setPhoneScreen("income")}
                              style={gridItemStyle(true)}
                              title="Click to view Income details"
                            >
                              <div style={circleIconStyle("#ff9f43")}>
                                <i className="fas fa-wallet"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Income</span>
                            </div>
                          </div>

                          {/* Broadcast Data — gift & earning history (role-scoped) */}
                          <div className="col-4">
                            <div
                              onClick={() => setPhoneScreen("broadcastData")}
                              style={gridItemStyle(true)}
                              title="Click to view Gift & Earning history"
                            >
                              <div style={circleIconStyle("#3498db")}>
                                <i className="fas fa-broadcast-tower"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Broadcast Data</span>
                            </div>
                          </div>

                          {/* Bank Account */}
                          <div className="col-4">
                            <div
                              onClick={() => setPhoneScreen("bankAccount")}
                              style={gridItemStyle(true)}
                              title="Click to view the linked bank account"
                            >
                              <div style={circleIconStyle("#54a0ff")}>
                                <i className="fas fa-university"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Bank Account</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Remaining 12 Grid Cards */}
                      <div style={gridCardStyle}>
                        <div className="row g-2">
                          {/* Invite Member — role seats assign; plain users only Apply Hub */}
                          <div className="col-4">
                            <div
                              onClick={() => {
                                if (isRegularUser) {
                                  setPhoneScreen("applyHub");
                                  return;
                                }
                                if (assignableRoles.length) {
                                  if (isCountryManager) setAssignTargetRole("sub_admin");
                                  setPhoneScreen("directAssign");
                                  return;
                                }
                                setPhoneScreen("applyHub");
                              }}
                              style={gridItemStyle(true)}
                              title={
                                isRegularUser
                                  ? "Apply for Agency / BD / Sub Admin / Host"
                                  : assignableRoles.length
                                  ? "Add a member by app User ID"
                                  : "Apply for Agency / BD / Sub Admin"
                              }
                            >
                              <div style={circleIconStyle("#1dd1a1")}>
                                <i className="fas fa-user-plus"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>
                                {isRegularUser ? "Apply Hub" : "Invite Member"}
                              </span>
                            </div>
                          </div>

                          {/* Stealth Mode */}
                          <div className="col-4">
                            <div
                              onClick={() => setPhoneScreen("userStealthMode")}
                              style={gridItemStyle(true)}
                              title="Anonymous entry & stealth privacy"
                            >
                              <div style={circleIconStyle("#2f3542")}>
                                <i className="fas fa-user-secret"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Stealth Mode</span>
                            </div>
                          </div>

                          {/* KYC Verification */}
                          <div className="col-4">
                            <div
                              onClick={() => setPhoneScreen("userKycDesk")}
                              style={gridItemStyle(true)}
                              title="Submit & Track KYC ID Verification"
                            >
                              <div style={circleIconStyle("#10ac84")}>
                                <i className="fas fa-id-card"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>KYC Verify</span>
                            </div>
                          </div>

                          {/* My Disputes / Complaints */}
                          <div className="col-4">
                            <div
                              onClick={() => setPhoneScreen("userDisputes")}
                              style={gridItemStyle(true)}
                              title="Track complaints filed against sellers"
                            >
                              <div style={circleIconStyle("#e74c3c")}>
                                <i className="fas fa-balance-scale"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>My Disputes</span>
                            </div>
                          </div>

                          {/* Buy Coin — coin chain + Country Manager */}
                          {(isCoinSeller || isDirectSeller || isCountryManager) && (
                            <div className="col-4">
                              <div
                                onClick={() => setPhoneScreen("buyCoin")}
                                style={gridItemStyle(true)}
                                title="Click to view Request Buy Coin details"
                              >
                                <div style={circleIconStyle("#ff9f43")}>
                                  <i className="fas fa-coins"></i>
                                </div>
                                <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Buy Coin</span>
                              </div>
                            </div>
                          )}

                          {/* Sell Coin — coin chain + Country Manager */}
                          {(isCoinSeller || isDirectSeller || isCountryManager) && (
                            <div className="col-4">
                              <div
                                onClick={() => setPhoneScreen("sellCoin")}
                                style={gridItemStyle(true)}
                                title="Click to view Request Sell Coin details"
                              >
                                <div style={circleIconStyle("#10ac84")}>
                                  <i className="fas fa-dollar-sign"></i>
                                </div>
                                <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Sell Coin</span>
                              </div>
                            </div>
                          )}

                          {/* Recharge Coin — coin chain + Country Manager */}
                          {(isCoinSeller || isDirectSeller || isCountryManager) && (
                            <div className="col-4">
                              <div
                                onClick={() => setPhoneScreen("rechargeCoin")}
                                style={gridItemStyle(true)}
                                title="Click to view Recharge Coin details"
                              >
                                <div style={circleIconStyle("#10ac84")}>
                                  <i className="fas fa-bolt"></i>
                                </div>
                                <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Recharge Coin</span>
                              </div>
                            </div>
                          )}

                          {/* Sub Admin — Country Manager only */}
                          {isCountryManager && (
                            <div className="col-4">
                              <div
                                onClick={() => setPhoneScreen("subAdmin")}
                                style={gridItemStyle(true)}
                                title="Click to view Sub Admin members"
                              >
                                <div style={circleIconStyle("#2ecc71")}>
                                  <i className="fas fa-user-shield"></i>
                                </div>
                                <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Sub Admin</span>
                              </div>
                            </div>
                          )}

                          {/* Sub Admin Regional Stats (Sub Admin only) */}
                          {isSubAdminRole && (
                            <div className="col-4">
                              <div
                                onClick={() => setPhoneScreen("subAdminRegional")}
                                style={gridItemStyle(true)}
                                title="Click to view Regional Performance and BD Quota"
                              >
                                <div style={circleIconStyle("#e17055")}>
                                  <i className="fas fa-map-marked-alt"></i>
                                </div>
                                <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Regional Stats</span>
                              </div>
                            </div>
                          )}

                          {/* BD Members — Sub Admin and Country Manager */}
                          {(isSubAdminRole || isCountryManager) && (
                            <div className="col-4">
                              <div
                                onClick={() => setPhoneScreen("bdMembers")}
                                style={gridItemStyle(true)}
                                title="Click to view BD members"
                              >
                                <div style={circleIconStyle("#5f27cd")}>
                                  <i className="fas fa-users"></i>
                                </div>
                                <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>BD Members</span>
                              </div>
                            </div>
                          )}

                          {/* Agency list — BD and above (tap an agency to open its panel) */}
                          {(isBD || isSubAdminRole || isCountryManager) && (
                            <div className="col-4">
                              <div
                                onClick={() => setPhoneScreen("agencyMember")}
                                style={gridItemStyle(true)}
                                title="Open Agency list — tap an agency to open its phone simulator"
                              >
                                <div style={circleIconStyle("#341f97")}>
                                  <i className="fas fa-building"></i>
                                </div>
                                <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Agency</span>
                              </div>
                            </div>
                          )}

                          {/* BD Agency Performance Board (BD only) */}
                          {isBD && (
                            <div className="col-4">
                              <div
                                onClick={() => setPhoneScreen("bdAgencyBoard")}
                                style={gridItemStyle(true)}
                                title="Click to view Agency Live Streams and Overrides"
                              >
                                <div style={circleIconStyle("#6c5ce7")}>
                                  <i className="fas fa-network-wired"></i>
                                </div>
                                <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Agency Board</span>
                              </div>
                            </div>
                          )}

                          {/* Direct Seller — Sub Admin, Country Manager and the coin chain */}
                          {(isSubAdminRole || isCountryManager || isDirectSeller || isCoinSeller) && (
                            <div className="col-4">
                              <div
                                onClick={() => setPhoneScreen("directSeller")}
                                style={gridItemStyle(true)}
                                title="Click to view Direct Seller members"
                              >
                                <div style={circleIconStyle("#2ecc71")}>
                                  <i className="fas fa-store"></i>
                                </div>
                                <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Direct Seller</span>
                              </div>
                            </div>
                          )}

                          {/* Add Coin Seller — Coin Seller + Country Manager */}
                          {(isCoinSeller || isCountryManager) && (
                            <div className="col-4">
                              <div
                                onClick={() => setPhoneScreen("addCoinSeller")}
                                style={gridItemStyle(true)}
                                title="Click to view Add Coin Seller members"
                              >
                                <div style={circleIconStyle("#ffa801")}>
                                  <i className="fas fa-user-plus"></i>
                                </div>
                                <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Add Coin Seller</span>
                              </div>
                            </div>
                          )}

                           {/* Add Sub Seller — Direct Seller + Country Manager */}
                           {(isDirectSeller || isCountryManager) && (
                             <div className="col-4">
                               <div
                                 onClick={() => setPhoneScreen("addSubSeller")}
                                 style={gridItemStyle(true)}
                                 title="Click to view Add Sub Seller members"
                               >
                                 <div style={circleIconStyle("#1dd1a1")}>
                                   <i className="fas fa-user-plus"></i>
                                 </div>
                                 <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Add Sub Seller</span>
                               </div>
                             </div>
                           )}

                           {/* Send to Sub Seller / User — real roleEarning/transferCoin */}
                           {(isDirectSeller || isCountryManager) && (
                             <div className="col-4">
                               <div
                                 onClick={() => setPhoneScreen("sendToSubSeller")}
                                 style={gridItemStyle(true)}
                                 title="Send coins to Sub Seller (real transfer)"
                               >
                                 <div style={circleIconStyle("#ff9f43")}>
                                   <i className="fas fa-exchange-alt"></i>
                                 </div>
                                 <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Send to Sub Seller</span>
                               </div>
                             </div>
                           )}

                           {(isDirectSeller || isCountryManager || isCoinSeller) && (
                              <div className="col-4">
                                <div
                                  onClick={() => setPhoneScreen("sendToUser")}
                                  style={gridItemStyle(true)}
                                  title="Send coins to User (real transfer)"
                                >
                                  <div style={circleIconStyle("#3867d6")}>
                                    <i className="fas fa-coins"></i>
                                  </div>
                                  <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Send to User</span>
                                </div>
                              </div>
                            )}

                            {/* P2P Analytics Dashboard (Coin / Direct Seller & CM) */}
                            {(isCoinSeller || isDirectSeller || isCountryManager) && (
                              <div className="col-4">
                                <div
                                  onClick={() => setPhoneScreen("p2pAnalyticsDashboard")}
                                  style={gridItemStyle(true)}
                                  title="Coin Seller Sales Volume & Profit Analytics"
                                >
                                  <div style={circleIconStyle("#e67e22")}>
                                    <i className="fas fa-chart-line"></i>
                                  </div>
                                  <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Analytics</span>
                                </div>
                              </div>
                            )}

                            {/* P2P Order Management & Escrow Release (Coin / Direct Seller & CM) */}
                            {(isCoinSeller || isDirectSeller || isCountryManager) && (
                              <div className="col-4">
                                <div
                                  onClick={() => setPhoneScreen("p2pOrders")}
                                  style={gridItemStyle(true)}
                                  title="Manage incoming P2P buyer orders and release coins"
                                >
                                  <div style={circleIconStyle("#ff7675")}>
                                    <i className="fas fa-handshake"></i>
                                  </div>
                                  <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>P2P Orders</span>
                                </div>
                              </div>
                            )}

                            {/* P2P Rates & Payment Accounts (Coin / Direct Seller & CM) */}
                            {(isCoinSeller || isDirectSeller || isCountryManager) && (
                              <div className="col-4">
                                <div
                                  onClick={() => setPhoneScreen("p2pSettings")}
                                  style={gridItemStyle(true)}
                                  title="Configure exchange rate and payment details"
                                >
                                  <div style={circleIconStyle("#6c5ce7")}>
                                    <i className="fas fa-sliders-h"></i>
                                  </div>
                                  <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>P2P Settings</span>
                                </div>
                              </div>
                            )}

                            {/* P2P Completed Transaction Ledger */}
                            {(isCoinSeller || isDirectSeller || isCountryManager) && (
                              <div className="col-4">
                                <div
                                  onClick={() => setPhoneScreen("p2pLedger")}
                                  style={gridItemStyle(true)}
                                  title="View completed P2P transaction history and profit"
                                >
                                  <div style={circleIconStyle("#10ac84")}>
                                    <i className="fas fa-file-invoice-dollar"></i>
                                  </div>
                                  <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>P2P Ledger</span>
                                </div>
                              </div>
                            )}

                            {/* P2P Dispute Desk */}
                            {(isCoinSeller || isDirectSeller || isCountryManager) && (
                              <div className="col-4">
                                <div
                                  onClick={() => setPhoneScreen("p2pDisputeDesk")}
                                  style={gridItemStyle(true)}
                                  title="Dispute and appeal resolution center"
                                >
                                  <div style={circleIconStyle("#d63031")}>
                                    <i className="fas fa-gavel"></i>
                                  </div>
                                  <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Disputes</span>
                                </div>
                              </div>
                            )}

                            {hasGiftStoreAccess && (
                              <div className="col-4">
                                <div
                                  onClick={() => setPhoneScreen("cmGiftStore")}
                                  style={gridItemStyle(true)}
                                  title="Assign Head Frame, Anti Effect, Medal, Chat Bubble, Profile Sort"
                                >
                                  <div style={circleIconStyle("#9b5de5")}>
                                    <i className="fas fa-store"></i>
                                  </div>
                                  <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Gift Store</span>
                                </div>
                              </div>
                            )}

                            {/* Country Overview (Country Manager only) */}
                            {isCountryManager && (
                              <>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("cmAnalyticsDashboard")}
                                    style={gridItemStyle(true)}
                                    title="National GMV & Territory Analytics Dashboard"
                                  >
                                    <div style={circleIconStyle("#2980b9")}>
                                      <i className="fas fa-chart-pie"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>CM Analytics</span>
                                  </div>
                                </div>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("countryOverview")}
                                    style={gridItemStyle(true)}
                                    title="National Territory Gross Volume & Live Stream Monitor"
                                  >
                                    <div style={circleIconStyle("#00cec9")}>
                                      <i className="fas fa-globe-asia"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Overview</span>
                                  </div>
                                </div>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("countryLiquidity")}
                                    style={gridItemStyle(true)}
                                    title="National Diamond Reserve & Seller Stock Health"
                                  >
                                    <div style={circleIconStyle("#3867d6")}>
                                      <i className="fas fa-vault"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Coin Vault</span>
                                  </div>
                                </div>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("subAdminRankings")}
                                    style={gridItemStyle(true)}
                                    title="Regional Sub-Admin & BD Leaderboard"
                                  >
                                    <div style={circleIconStyle("#f1c40f")}>
                                      <i className="fas fa-medal"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Rankings</span>
                                  </div>
                                </div>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("nationalBroadcast")}
                                    style={gridItemStyle(true)}
                                    title="Send Country-wide push alert"
                                  >
                                    <div style={circleIconStyle("#e84393")}>
                                      <i className="fas fa-broadcast-tower"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Broadcast</span>
                                  </div>
                                </div>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("countrySettlement")}
                                    style={gridItemStyle(true)}
                                    title="Territory disputes & large seller settlement approval"
                                  >
                                    <div style={circleIconStyle("#00b894")}>
                                      <i className="fas fa-hand-holding-usd"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Settlement</span>
                                  </div>
                                </div>
                              </>
                            )}

                            {/* Sub Admin Center Features */}
                            {(isSubAdminRole || isCountryManager) && (
                              <>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("subAdminRegional")}
                                    style={gridItemStyle(true)}
                                    title="Regional Activity & Live Host Turnovers"
                                  >
                                    <div style={circleIconStyle("#3867d6")}>
                                      <i className="fas fa-map-marked-alt"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Regional</span>
                                  </div>
                                </div>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("bdQuotaTracker")}
                                    style={gridItemStyle(true)}
                                    title="BD Recruitment Quotas and Target Progress"
                                  >
                                    <div style={circleIconStyle("#ffa801")}>
                                      <i className="fas fa-chart-pie"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>BD Quotas</span>
                                  </div>
                                </div>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("regionalStock")}
                                    style={gridItemStyle(true)}
                                    title="Allocate Diamond stock to Direct Sellers"
                                  >
                                    <div style={circleIconStyle("#10ac84")}>
                                      <i className="fas fa-boxes"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Stock Vault</span>
                                  </div>
                                </div>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("regionalNotice")}
                                    style={gridItemStyle(true)}
                                    title="Broadcast notice to Regional BDs and Agencies"
                                  >
                                    <div style={circleIconStyle("#6c5ce7")}>
                                      <i className="fas fa-bullhorn"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Notice Desk</span>
                                  </div>
                                </div>
                              </>
                            )}

                            {/* BD Center Features */}
                            {(isBD || isCountryManager) && (
                              <>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("bdAnalyticsDashboard")}
                                    style={gridItemStyle(true)}
                                    title="BD Realtime Analytics & Revenue Graphs"
                                  >
                                    <div style={circleIconStyle("#10ac84")}>
                                      <i className="fas fa-chart-line"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Analytics</span>
                                  </div>
                                </div>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("bdAgencyBoard")}
                                    style={gridItemStyle(true)}
                                    title="BD Agency Roster and Live Status"
                                  >
                                    <div style={circleIconStyle("#0984e3")}>
                                      <i className="fas fa-project-diagram"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Agency Board</span>
                                  </div>
                                </div>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("agencyRecruitment")}
                                    style={gridItemStyle(true)}
                                    title="Review and approve new agency applications"
                                  >
                                    <div style={circleIconStyle("#10ac84")}>
                                      <i className="fas fa-user-plus"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Recruit</span>
                                  </div>
                                </div>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("bdBroadcast")}
                                    style={gridItemStyle(true)}
                                    title="Send broadcast alert to all agency owners"
                                  >
                                    <div style={circleIconStyle("#e84393")}>
                                      <i className="fas fa-bullhorn"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>BD Broadcast</span>
                                  </div>
                                </div>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("bdCommissionLedger")}
                                    style={gridItemStyle(true)}
                                    title="BD 3% Override Commission breakdown"
                                  >
                                    <div style={circleIconStyle("#fdcb6e")}>
                                      <i className="fas fa-file-invoice-dollar"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>3% Ledger</span>
                                  </div>
                                </div>
                              </>
                            )}

                           {/* Host Member (Agency, Host, Country Manager) */}
                           {(isAgency || isHost || isCountryManager) && (
                             <div className="col-4">
                               <div
                                 onClick={() => setPhoneScreen("hostMember")}
                                 style={gridItemStyle(true)}
                                 title="Click to view Host Member details"
                               >
                                 <div style={circleIconStyle("#10ac84")}>
                                   <i className="fas fa-user-friends"></i>
                                 </div>
                                 <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Host Member</span>
                               </div>
                             </div>
                           )}

                          {/* Team Members — role seats only; never for plain users */}
                          {!isHost && !isRegularUser && (
                          <div className="col-4">
                            <div
                              onClick={() => setPhoneScreen("teamMembers")}
                              style={gridItemStyle(true)}
                              title="Click to view Team Members"
                            >
                              <div style={circleIconStyle("#ff9ff3")}>
                                <i className="fas fa-sitemap"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Team Members</span>
                            </div>
                          </div>
                          )}

                           {/* Apply Hub — role seats (plain users already have Apply via Invite slot) */}
                           {!isRegularUser && (
                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("applyHub")}
                               style={gridItemStyle(true)}
                               title="Apply to become Agency / BD / Sub Admin"
                             >
                               <div style={circleIconStyle("#e84393")}>
                                 <i className="fas fa-hand-paper"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Apply Hub</span>
                             </div>
                           </div>
                           )}

                           {/* Requests — every user can send/see agency↔BD requests */}
                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("requestInbox")}
                               style={gridItemStyle(true)}
                               title="Agency requests to a BD, plus applications waiting for a decision"
                             >
                               <div style={circleIconStyle("#0984e3")}>
                                 <i className="fas fa-inbox"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Requests</span>
                             </div>
                           </div>

                           {/* Direct add (BD→Agency, Sub Admin→BD, CM→Sub Admin/BD/Agency) */}
                           {assignableRoles.length > 0 && (
                             <div className="col-4">
                               <div
                                 onClick={() => {
                                   if (isCountryManager) setAssignTargetRole("sub_admin");
                                   setPhoneScreen("directAssign");
                                 }}
                                 style={gridItemStyle(true)}
                                 title="Add a member using their app user ID"
                               >
                                 <div style={circleIconStyle("#00b894")}>
                                   <i className="fas fa-user-check"></i>
                                 </div>
                                 <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>
                                   {assignableRoles.length > 1
                                     ? "Direct Assign"
                                     : `Add ${roleOptionLabel(assignableRole)}`}
                                 </span>
                               </div>
                             </div>
                           )}

                           {/* Commission earnings wallet (BD / Sub Admin / CM / Direct Seller) */}
                           {hasRoleWallet && (
                             <div className="col-4">
                               <div
                                 onClick={() => setPhoneScreen("roleEarnings")}
                                 style={gridItemStyle(true)}
                                 title="Gift commission and salary share credited to you"
                               >
                                 <div style={circleIconStyle("#20bf6b")}>
                                   <i className="fas fa-hand-holding-usd"></i>
                                 </div>
                                 <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Earnings</span>
                               </div>
                             </div>
                           )}

                           {/* Send coins from the role wallet to an app user */}
                           {hasRoleWallet && (
                             <div className="col-4">
                               <div
                                 onClick={() => setPhoneScreen("sendCoin")}
                                 style={gridItemStyle(true)}
                                 title="Send coins to a user by user ID"
                               >
                                 <div style={circleIconStyle("#f39c12")}>
                                   <i className="fas fa-paper-plane"></i>
                                 </div>
                                 <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Send Coin</span>
                               </div>
                             </div>
                           )}

                           {/* Invite a host by user ID (Agency only) */}
                           {isAgency && (
                             <div className="col-4">
                               <div
                                 onClick={() => setPhoneScreen("inviteHost")}
                                 style={gridItemStyle(true)}
                                 title="Invite a user to become your host"
                               >
                                 <div style={circleIconStyle("#6c5ce7")}>
                                   <i className="fas fa-paper-plane"></i>
                                 </div>
                                 <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Invite Host</span>
                               </div>
                             </div>
                           )}

                            {/* Record (Agency Only) */}
                            {isAgency && (
                              <div className="col-4">
                                <div
                                  onClick={() => setPhoneScreen("applyRecord")}
                                  style={gridItemStyle(true)}
                                  title="Click to view host applications"
                                >
                                  <div style={circleIconStyle("#3867d6")}>
                                    <i className="fas fa-clipboard-list"></i>
                                  </div>
                                  <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Record</span>
                                </div>
                              </div>
                            )}

                            {/* Host Performance & Valid Days Tracking (Agency Only) */}
                            {isAgency && (
                              <>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("agencyAnalyticsDashboard")}
                                    style={gridItemStyle(true)}
                                    title="Agency Host Revenue & Growth Analytics"
                                  >
                                    <div style={circleIconStyle("#8e44ad")}>
                                      <i className="fas fa-chart-bar"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Analytics</span>
                                  </div>
                                </div>
                                <div className="col-4">
                                  <div
                                    onClick={() => setPhoneScreen("hostPerformance")}
                                    style={gridItemStyle(true)}
                                    title="Host live hours, valid days and targets"
                                  >
                                    <div style={circleIconStyle("#10ac84")}>
                                      <i className="fas fa-chart-line"></i>
                                    </div>
                                    <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Performance</span>
                                  </div>
                                </div>
                              </>
                            )}

                            {/* Agency 15% Commission Ledger (Agency Only) */}
                            {isAgency && (
                              <div className="col-4">
                                <div
                                  onClick={() => setPhoneScreen("agencyCommission")}
                                  style={gridItemStyle(true)}
                                  title="15% Agency team commission ledger and cashout"
                                >
                                  <div style={circleIconStyle("#fdcb6e")}>
                                    <i className="fas fa-file-invoice-dollar"></i>
                                  </div>
                                  <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Commission</span>
                                </div>
                              </div>
                            )}

                            {/* Host Policy Violations & Warning Tracker (Agency Only) */}
                            {isAgency && (
                              <div className="col-4">
                                <div
                                  onClick={() => setPhoneScreen("hostViolations")}
                                  style={gridItemStyle(true)}
                                  title="Host policy violations, strikes and warnings"
                                >
                                  <div style={circleIconStyle("#d63031")}>
                                    <i className="fas fa-exclamation-triangle"></i>
                                  </div>
                                  <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Violations</span>
                                </div>
                              </div>
                            )}

                            {/* Agency Broadcast Notice to Hosts (Agency Only) */}
                            {isAgency && (
                              <div className="col-4">
                                <div
                                  onClick={() => setPhoneScreen("agencyBroadcast")}
                                  style={gridItemStyle(true)}
                                  title="Send push notices to all agency hosts"
                                >
                                  <div style={circleIconStyle("#e84393")}>
                                    <i className="fas fa-bullhorn"></i>
                                  </div>
                                  <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Broadcast</span>
                                </div>
                              </div>
                            )}

                            {/* Host Support Chat Desk (Agency Only) */}
                            {isAgency && (
                              <div className="col-4">
                                <div
                                  onClick={() => setPhoneScreen("hostChatDesk")}
                                  style={gridItemStyle(true)}
                                  title="Direct host support chat desk"
                                >
                                  <div style={circleIconStyle("#6c5ce7")}>
                                    <i className="fas fa-comments"></i>
                                  </div>
                                  <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Host Desk</span>
                                </div>
                              </div>
                            )}

                          {/* Salary (Host only) — Live + Voice, coins + $ */}
                          {isHost && (
                          <div className="col-4">
                            <div
                              onClick={() => setPhoneScreen("salary")}
                              style={gridItemStyle(true)}
                              title="Click to view Salary (Live + Voice)"
                            >
                              <div style={circleIconStyle("#20bf6b")}>
                                <i className="fas fa-money-bill-wave"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Salary</span>
                            </div>
                          </div>
                          )}

                           {/* Host Live Workspace & Analytics (Host only) */}
                           {isHost && (
                             <>
                               <div className="col-4">
                                 <div
                                   onClick={() => setPhoneScreen("hostAnalyticsDashboard")}
                                   style={gridItemStyle(true)}
                                   title="Host Earnings & Stream Performance Analytics"
                                 >
                                   <div style={circleIconStyle("#9b59b6")}>
                                     <i className="fas fa-chart-pie"></i>
                                   </div>
                                   <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Analytics</span>
                                 </div>
                               </div>
                               <div className="col-4">
                                 <div
                                   onClick={() => setPhoneScreen("hostWorkspace")}
                                   style={gridItemStyle(true)}
                                   title="Daily live hours, valid days and target slabs"
                                 >
                                   <div style={circleIconStyle("#0984e3")}>
                                     <i className="fas fa-video"></i>
                                   </div>
                                   <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Workspace</span>
                                 </div>
                               </div>
                             </>
                           )}

                           {/* Host Top Fans & Gifters (Host only) */}
                           {isHost && (
                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("hostTopFans")}
                               style={gridItemStyle(true)}
                               title="Top Gifters & Supporter Leaderboard"
                             >
                               <div style={circleIconStyle("#f1c40f")}>
                                 <i className="fas fa-trophy"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Top Fans</span>
                             </div>
                           </div>
                           )}

                           {/* Host Daily Missions (Host only) */}
                           {isHost && (
                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("hostMissions")}
                               style={gridItemStyle(true)}
                               title="Daily and weekly live streamer missions"
                             >
                               <div style={circleIconStyle("#00b894")}>
                                 <i className="fas fa-tasks"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Missions</span>
                             </div>
                           </div>
                           )}

                           {/* Host PK Battle Analytics (Host only) */}
                           {isHost && (
                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("hostPkAnalytics")}
                               style={gridItemStyle(true)}
                               title="PK Battle win rate, streak and match history"
                             >
                               <div style={circleIconStyle("#e84393")}>
                                 <i className="fas fa-crosshairs"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>PK Stats</span>
                             </div>
                           </div>
                           )}

                           {/* Host Live Schedule (Host only) */}
                           {isHost && (
                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("hostLiveSchedule")}
                               style={gridItemStyle(true)}
                               title="Schedule upcoming live and notify followers"
                             >
                               <div style={circleIconStyle("#6c5ce7")}>
                                 <i className="fas fa-calendar-alt"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Schedule</span>
                             </div>
                           </div>
                           )}

                           {/* Host Level 1-50 Growth & Privileges (Host only) */}
                           {isHost && (
                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("hostLevelPrivileges")}
                               style={gridItemStyle(true)}
                               title="Host Level 1-50 Growth & Privileges"
                             >
                               <div style={circleIconStyle("#e84393")}>
                                 <i className="fas fa-crown"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Host Level</span>
                             </div>
                           </div>
                           )}

                           {/* Host Real-time Viewer Analytics (Host only) */}
                           {isHost && (
                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("hostViewerAnalytics")}
                               style={gridItemStyle(true)}
                               title="Real-time live room viewer stats"
                             >
                               <div style={circleIconStyle("#0984e3")}>
                                 <i className="fas fa-eye"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Viewers</span>
                             </div>
                           </div>
                           )}

                           {/* Host Direct Agency Chat (Host only) */}
                           {isHost && (
                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("hostAgencyChat")}
                               style={gridItemStyle(true)}
                               title="Direct 1-click chat with Agency Owner"
                             >
                               <div style={circleIconStyle("#25D366")}>
                                 <i className="fab fa-whatsapp"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Agency Chat</span>
                             </div>
                           </div>
                           )}

                           {/* Host Warning & Violation Center (Host only) */}
                           {isHost && (
                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("hostWarningCenter")}
                               style={gridItemStyle(true)}
                               title="Account health & community guidelines"
                             >
                               <div style={circleIconStyle("#10ac84")}>
                                 <i className="fas fa-shield-alt"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Violations</span>
                             </div>
                           </div>
                           )}

                           {/* User Center Features (Accessible to All Users & Dual-Mode Hosts/Agencies) */}
                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("userBackpack")}
                               style={gridItemStyle(true)}
                               title="Avatar frames, entry rides, gift vouchers"
                             >
                               <div style={circleIconStyle("#6c5ce7")}>
                                 <i className="fas fa-gift"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Backpack</span>
                             </div>
                           </div>

                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("userWealthLevel")}
                               style={gridItemStyle(true)}
                               title="Wealth Level 1-100 & Gifter Leaderboard"
                             >
                               <div style={circleIconStyle("#ffa801")}>
                                 <i className="fas fa-gem"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Wealth Level</span>
                             </div>
                           </div>

                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("userDailyTasks")}
                               style={gridItemStyle(true)}
                               title="7-day check-in and free diamond tasks"
                             >
                               <div style={circleIconStyle("#10ac84")}>
                                 <i className="fas fa-calendar-check"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Daily Tasks</span>
                             </div>
                           </div>

                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("userGuardianships")}
                               style={gridItemStyle(true)}
                               title="Guardian & Knight protection seat"
                             >
                               <div style={circleIconStyle("#ff9f43")}>
                                 <i className="fas fa-user-shield"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Guardians</span>
                             </div>
                           </div>

                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("userAchievementMedals")}
                               style={gridItemStyle(true)}
                               title="Achievement Medals Showcase"
                             >
                               <div style={circleIconStyle("#f1c40f")}>
                                 <i className="fas fa-award"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Medals</span>
                             </div>
                           </div>

                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("userMiniGames")}
                               style={gridItemStyle(true)}
                               title="Lucky Wheel & Diamond Mini Games"
                             >
                               <div style={circleIconStyle("#e84393")}>
                                 <i className="fas fa-dice"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Lucky Games</span>
                             </div>
                           </div>

                           <div className="col-4">
                             <div
                               onClick={() => setPhoneScreen("userStealthMode")}
                               style={gridItemStyle(true)}
                               title="Anonymous entry & stealth privacy"
                             >
                               <div style={circleIconStyle("#2f3542")}>
                                 <i className="fas fa-user-secret"></i>
                               </div>
                               <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Stealth Mode</span>
                             </div>
                           </div>

                          {/* Platform Policy */}
                          <div className="col-4">
                            <div
                              onClick={() => setPhoneScreen("platformPolicy")}
                              style={gridItemStyle(true)}
                              title="Click to view Platform Policy"
                            >
                              <div style={circleIconStyle("#2e86de")}>
                                <i className="fas fa-file-contract"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Platform Policy</span>
                            </div>
                          </div>

                          {/* Setting */}
                          <div className="col-4">
                            <div
                              onClick={() => setPhoneScreen("setting")}
                              style={gridItemStyle(true)}
                              title="Click to view Settings"
                            >
                              <div style={circleIconStyle("#8395a7")}>
                                <i className="fas fa-cog"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>Setting</span>
                            </div>
                          </div>

                          {/* KYC Verification */}
                          <div className="col-4">
                            <div
                              onClick={() => setPhoneScreen("kycVerification")}
                              style={gridItemStyle(true)}
                              title="Click to view KYC Verification"
                            >
                              <div style={circleIconStyle("#ffa801")}>
                                <i className="fas fa-id-card"></i>
                              </div>
                              <span style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", textAlign: "center" }}>KYC Verification</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      </>
                  )}

                  {phoneScreen === "salary" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>MY SALARY</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {salaryLoading && (
                        <div style={{ textAlign: "center", color: "#747d8c", fontSize: "12px", padding: "10px" }}>Loading...</div>
                      )}

                      {[
                        { title: "Live Room", color: "linear-gradient(135deg, #8e2de2, #4a00e0)", p: salaryData?.live },
                        { title: "Voice Room", color: "linear-gradient(135deg, #2193b0, #6dd5ed)", p: salaryData?.voice },
                      ].map((sec, idx) => (
                        <div key={idx} style={{ backgroundColor: "#ffffff", borderRadius: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", overflow: "hidden" }}>
                          <div style={{ background: sec.color, padding: "12px 16px", color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontWeight: "800", fontSize: "13px" }}>{sec.title}</span>
                            <span style={{ fontWeight: "800", fontSize: "14px" }}>${Number(sec.p?.estimatedSalary || 0).toFixed(2)}</span>
                          </div>
                          <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: "8px" }}>
                            {[
                              ["Gift Income", `${Number(sec.p?.giftIncome || 0).toLocaleString()}  ($${(Number(sec.p?.giftIncome || 0) / Number(effectiveUser.rCoinForCashOut || 20)).toFixed(2)})`],
                              ["Gift Target", `${Number(sec.p?.giftIncome || 0).toLocaleString()} / ${Number(sec.p?.giftTarget || 0).toLocaleString()} (${Math.round(Number(sec.p?.giftProgressPercent || 0))}%)`],
                              ["Today Hours", `${Number(sec.p?.todayHours || 0)}h / ${Number(sec.p?.requiredHoursPerDay || 0)}h`],
                              ["Monthly Hours", `${Number(sec.p?.totalHours || 0)}h`],
                              ["Active Days", `${Number(sec.p?.completedDays || 0)} / ${Number(sec.p?.requiredDaysPerMonth || 0)}`],
                              ["Extra Hours", `${Number(sec.p?.extraHours || 0)}h`],
                              ["Estimated Salary", `$${Number(sec.p?.estimatedSalary || 0).toFixed(2)}`],
                              ["Status", sec.p?.eligible ? "Eligible" : ((sec.p?.settlementStatus && sec.p?.settlementStatus !== "NOT_CREATED") ? sec.p?.settlementStatus : "In Progress")],
                            ].map((row, i) => (
                              <div key={i} className="d-flex justify-content-between align-items-center">
                                <span style={{ fontSize: "11px", color: "#747d8c", fontWeight: "600" }}>{row[0]}</span>
                                <span style={{ fontSize: "11px", color: "#2f3542", fontWeight: "700" }}>{row[1]}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}

                      <p style={{ margin: 0, fontSize: "10px", color: "#747d8c", textAlign: "center", lineHeight: "1.4" }}>
                        Live and Voice salary are calculated separately.
                      </p>
                    </div>
                  )}

                  {phoneScreen === "income" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>INCOME</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Balance Card */}
                      <div style={{
                        background: "linear-gradient(135deg, #706fd3, #4784eb)",
                        borderRadius: "16px",
                        padding: "16px",
                        color: "#ffffff",
                        boxShadow: "0 8px 16px rgba(112, 111, 211, 0.2)",
                        position: "relative",
                        minHeight: "120px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between"
                      }}>
                        <div>
                          <div className="d-flex justify-content-between align-items-center">
                            <span style={{ fontSize: "11px", fontWeight: "600", opacity: 0.8 }}>My Balance</span>
                            <i className="fas fa-credit-card" style={{ opacity: 0.8, fontSize: "14px" }}></i>
                          </div>
                          <h3 className="m-0 mt-1 font-weight-bold" style={{ fontSize: "24px" }}>
                            {Number(
                              effectiveUser.walletCoin ??
                                effectiveUser.rCoin ??
                                0
                            ).toLocaleString()}
                          </h3>
                          {(effectiveUser.dollar !== undefined ||
                            effectiveUser.rCoin !== undefined) && (
                            <span style={{ fontSize: "11px", opacity: 0.85 }}>
                              ${Number(
                                effectiveUser.dollar ??
                                  (Number(effectiveUser.rCoin || 0) /
                                    Number(effectiveUser.rCoinForCashOut || 20))
                              ).toFixed(2)}
                            </span>
                          )}
                        </div>
                        <div className="d-flex justify-content-between align-items-end mt-3">
                          <div>
                            <span style={{ fontSize: "9px", opacity: 0.7, display: "block" }}>Card Holder</span>
                            <span style={{ fontSize: "12px", fontWeight: "700" }}>{effectiveUser.name || user.name}</span>
                          </div>
                          <div className="text-end">
                            <span style={{ fontSize: "9px", opacity: 0.7, display: "block" }}>Account No</span>
                            <span style={{ fontSize: "12px", fontWeight: "700", fontFamily: "monospace" }}>
                              ---- ---- ----
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Manage Your Funds */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px"
                      }}>
                        <h6 style={{ margin: 0, fontWeight: "800", color: "#4a69bd", fontSize: "13px", textAlign: "center" }}>Manage Your Funds</h6>
                        
                        <button
                          onClick={() => setPhoneScreen("transfer")}
                          className="btn btn-primary d-flex align-items-center justify-content-center gap-2"
                          style={{
                            backgroundColor: "#4a69bd",
                            borderColor: "#4a69bd",
                            borderRadius: "10px",
                            fontWeight: "700",
                            padding: "10px",
                            fontSize: "13px"
                          }}
                        >
                          <i className="fas fa-exchange-alt"></i> Transfer
                        </button>

                        <button
                          onClick={() => setShowCoinPackages(!showCoinPackages)}
                          className="btn btn-warning d-flex align-items-center justify-content-center gap-2 text-white"
                          style={{
                            backgroundColor: "#f39c12",
                            borderColor: "#f39c12",
                            borderRadius: "10px",
                            fontWeight: "700",
                            padding: "10px",
                            fontSize: "13px"
                          }}
                        >
                          <i className="fas fa-coins"></i> Exchange Gold Coins
                        </button>

                        <p style={{ margin: 0, fontSize: "10px", color: "#747d8c", textAlign: "center", lineHeight: "1.4" }}>
                          Quickly transfer your funds or convert your gold coins into balance
                        </p>
                      </div>

                      {/* Available Coin Packages */}
                      {showCoinPackages && (
                        <div style={{
                          backgroundColor: "#ffffff",
                          borderRadius: "16px",
                          padding: "16px",
                          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                        }}>
                          <div className="d-flex align-items-center gap-2 mb-2">
                            <i className="fas fa-check-circle text-primary" style={{ fontSize: "13px" }}></i>
                            <h6 style={{ margin: 0, fontWeight: "800", color: "#2f3542", fontSize: "12px" }}>Available Coin Packages</h6>
                          </div>

                          <div className="table-responsive">
                            <table className="table m-0 align-middle" style={{ fontSize: "11px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c" }}>
                                  <th className="ps-0 border-0" style={{ padding: "4px" }}>Package Name</th>
                                  <th className="border-0" style={{ padding: "4px" }}>Coins</th>
                                  <th className="border-0" style={{ padding: "4px" }}>Price (USD)</th>
                                  <th className="pe-0 text-end border-0" style={{ padding: "4px" }}>Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr style={{ borderBottom: "1px solid #f1f2f6" }}>
                                  <td className="ps-0 font-weight-bold" style={{ padding: "8px 4px" }}>New</td>
                                  <td style={{ color: "#f39c12", fontWeight: "700", padding: "8px 4px" }}>
                                    5,000
                                  </td>
                                  <td style={{ color: "#2ecc71", fontWeight: "700", padding: "8px 4px" }}>$5.00</td>
                                  <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>
                                    <button
                                      onClick={handleExchangeCoins}
                                      className="btn btn-sm py-1 px-2 border-0"
                                      style={{
                                        fontSize: "9px",
                                        fontWeight: "700",
                                        borderRadius: "6px",
                                        backgroundColor: "#f39c12",
                                        color: "#ffffff"
                                      }}
                                    >
                                      Exchange
                                    </button>
                                  </td>
                                </tr>
                                <tr>
                                  <td className="ps-0 font-weight-bold" style={{ padding: "8px 4px" }}>Popular</td>
                                  <td style={{ color: "#f39c12", fontWeight: "700", padding: "8px 4px" }}>
                                    50,000
                                  </td>
                                  <td style={{ color: "#2ecc71", fontWeight: "700", padding: "8px 4px" }}>$50.00</td>
                                  <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>
                                    <button
                                      onClick={handleExchangeCoins}
                                      className="btn btn-sm py-1 px-2 border-0"
                                      style={{
                                        fontSize: "9px",
                                        fontWeight: "700",
                                        borderRadius: "6px",
                                        backgroundColor: "#f39c12",
                                        color: "#ffffff"
                                      }}
                                    >
                                      Exchange
                                    </button>
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {phoneScreen === "transfer" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>TRANSFER COIN</span>
                        <button
                          onClick={() => setPhoneScreen("income")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Inputs Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                      }}>
                        <div className="row g-2 align-items-center">
                          <div className="col-8">
                            <input
                              type="text"
                              placeholder="Enter Member ID..."
                              className="form-control"
                              style={{ fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #dcdde1" }}
                              value={transferId}
                              onChange={(e) => setTransferId(e.target.value)}
                            />
                          </div>
                          <div className="col-4">
                            <input
                              type="number"
                              placeholder="Amount..."
                              className="form-control"
                              style={{ fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #dcdde1" }}
                              value={transferAmount}
                              onChange={(e) => setTransferAmount(e.target.value)}
                            />
                          </div>
                        </div>
                        
                        <button
                          onClick={handleSendTransferInternal}
                          className="btn btn-primary w-100"
                          style={{
                            backgroundColor: "#4a69bd",
                            borderColor: "#4a69bd",
                            borderRadius: "10px",
                            fontWeight: "700",
                            padding: "8px",
                            fontSize: "12px"
                          }}
                        >
                          Send
                        </button>
                      </div>

                      {/* Transfer History Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "180px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ margin: "0 0 12px 0", fontWeight: "800", color: "#2f3542", fontSize: "12px" }}>Transfer History</h6>

                        {transferHistory.length === 0 ? (
                          <div className="flex-fill d-flex flex-column align-items-center justify-content-center text-muted" style={{ minHeight: "120px" }}>
                            <i className="fas fa-exchange-alt mb-2" style={{ fontSize: "28px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "11px", fontWeight: "600", opacity: 0.6 }}>No Transactions Found.</span>
                          </div>
                        ) : (
                          <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                            {transferHistory.map((tx, idx) => (
                              <div key={idx} className="d-flex justify-content-between align-items-center py-2" style={{ borderBottom: "1px solid #f1f2f6", fontSize: "11px" }}>
                                <div>
                                  <span style={{ fontWeight: "700", display: "block", color: "#2f3542" }}>To: {tx.toId}</span>
                                  <span style={{ fontSize: "9px", color: "#a4b1c2" }}>{tx.date}</span>
                                </div>
                                <span style={{ color: "#ff4d4d", fontWeight: "700" }}>-${tx.amount.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "buyCoin" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>REQUEST BUY COIN</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Current Balance Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        textAlign: "center"
                      }}>
                        <span style={{ fontSize: "11px", color: "#747d8c", display: "block", marginBottom: "4px" }}>Your Current Balance</span>
                        <h4 style={{ margin: 0, color: "#3867d6", fontWeight: "800", fontSize: "18px" }}>
                          {user.totalSellerCoin ? user.totalSellerCoin.toLocaleString() : "1,000,000"}.00 Coins
                        </h4>
                        <span style={{ fontSize: "10px", color: "#747d8c", display: "block", marginTop: "4px" }}>Available coins to sell</span>
                      </div>

                      {/* Request Form Container */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                      }}>
                        <div style={{ textAlign: "left" }}>
                          <label style={{ fontSize: "11px", fontWeight: "700", color: "#2f3542", marginBottom: "4px", display: "block" }}>Number of Coins</label>
                          <input
                            type="number"
                            placeholder="Enter amount..."
                            className="form-control"
                            value={coinReqAmount}
                            onChange={(e) => setCoinReqAmount(e.target.value)}
                            style={{ fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #dcdde1" }}
                          />
                        </div>

                        {/* Info Box */}
                        <div style={{
                          backgroundColor: "#ebf5ff",
                          borderLeft: "4px solid #3867d6",
                          borderRadius: "6px",
                          padding: "8px 10px",
                          fontSize: "10px",
                          color: "#3867d6",
                          lineHeight: "1.4"
                        }}>
                          This request will be sent to the selected authority for approval.
                        </div>

                        <div className="text-end">
                          <button
                            onClick={submitCoinRequest}
                            disabled={coinReqSubmitting}
                            className="btn text-white"
                            style={{
                              backgroundColor: "#2ecc71",
                              borderColor: "#2ecc71",
                              borderRadius: "8px",
                              fontWeight: "700",
                              padding: "6px 14px",
                              fontSize: "11px",
                            }}
                          >
                            {coinReqSubmitting ? "Sending..." : "Send Request"}
                          </button>
                        </div>
                      </div>

                      {/* History Table */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ margin: "0 0 10px 0", fontWeight: "800", color: "#2f3542", fontSize: "12px" }}>Coin Purchase Request History</h6>

                        <div className="table-responsive">
                          <table className="table m-0 align-middle" style={{ fontSize: "10px" }}>
                            <thead>
                              <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                <th className="ps-0 border-0" style={{ padding: "4px" }}>Date & Time</th>
                                <th className="border-0" style={{ padding: "4px" }}>Amount</th>
                                <th className="border-0" style={{ padding: "4px" }}>Status</th>
                                <th className="pe-0 border-0" style={{ padding: "4px" }}>Note/Reason</th>
                              </tr>
                            </thead>
                            <tbody>
                              {coinReqHistory.length === 0 ? (
                                <tr>
                                  <td colSpan="4" className="text-center text-muted" style={{ padding: "12px 4px", fontSize: "10px" }}>No requests found.</td>
                                </tr>
                              ) : (
                                coinReqHistory.map((r) => {
                                  const st = (r.status || "PENDING").toUpperCase();
                                  const badge = st === "APPROVED"
                                    ? { bg: "#d4edda", color: "#155724", border: "#c3e6cb" }
                                    : st === "REJECTED"
                                    ? { bg: "#f8d7da", color: "#a71d2a", border: "#f5c6cb" }
                                    : { bg: "#fff3cd", color: "#856404", border: "#ffeeba" };
                                  return (
                                    <tr key={r._id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                      <td className="ps-0" style={{ padding: "8px 4px" }}>{new Date(r.createdAt).toLocaleString()}</td>
                                      <td style={{ color: "#3867d6", fontWeight: "700", padding: "8px 4px" }}>{Number(r.amount || 0).toLocaleString()} Coins</td>
                                      <td style={{ padding: "8px 4px" }}>
                                        <span style={{ fontSize: "9px", padding: "3px 8px", backgroundColor: badge.bg, color: badge.color, fontWeight: "800", border: `1px solid ${badge.border}`, borderRadius: "4px", display: "inline-block" }}>{st}</span>
                                      </td>
                                      <td className="pe-0 text-muted" style={{ padding: "8px 4px", fontSize: "9px" }}>{r.reviewNote || r.note || "-"}</td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {phoneScreen === "sellCoin" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>REQUEST SELL COIN</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Current Balance Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        textAlign: "center"
                      }}>
                        <span style={{ fontSize: "11px", color: "#747d8c", display: "block", marginBottom: "4px" }}>Your Current Balance</span>
                        <h4 style={{ margin: 0, color: "#3867d6", fontWeight: "800", fontSize: "18px" }}>
                          {user.totalSellerCoin ? user.totalSellerCoin.toLocaleString() : "1,000,000"}.00 Coins
                        </h4>
                        <span style={{ fontSize: "10px", color: "#747d8c", display: "block", marginTop: "4px" }}>Available coins to send</span>
                      </div>

                      {/* Pending Coin Requests Table Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "180px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <div className="table-responsive flex-fill">
                          <table className="table m-0 align-middle" style={{ fontSize: "10px" }}>
                            <thead>
                              <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                <th className="ps-0 border-0" style={{ padding: "4px" }}>Date</th>
                                <th className="border-0" style={{ padding: "4px" }}>Requester</th>
                                <th className="border-0" style={{ padding: "4px" }}>Role</th>
                                <th className="border-0" style={{ padding: "4px" }}>Requested Amount</th>
                                <th className="pe-0 border-0" style={{ padding: "4px" }}>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {coinReqHistory.length === 0 ? (
                                <tr>
                                  <td colSpan="5" className="text-center text-muted" style={{ padding: "16px 4px", fontSize: "11px" }}>No coin requests.</td>
                                </tr>
                              ) : (
                                coinReqHistory.map((r) => {
                                  const st = (r.status || "PENDING").toUpperCase();
                                  const badge = st === "APPROVED"
                                    ? { bg: "#d4edda", color: "#155724", border: "#c3e6cb" }
                                    : st === "REJECTED"
                                    ? { bg: "#f8d7da", color: "#a71d2a", border: "#f5c6cb" }
                                    : { bg: "#fff3cd", color: "#856404", border: "#ffeeba" };
                                  return (
                                    <tr key={r._id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                      <td className="ps-0" style={{ padding: "8px 4px" }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                                      <td style={{ fontWeight: "700", color: "#2f3542", padding: "8px 4px" }}>{effectiveUser.name || "-"}</td>
                                      <td style={{ color: "#747d8c", padding: "8px 4px" }}>{r.roleType || effectiveUser.roleType || "-"}</td>
                                      <td style={{ color: "#3867d6", fontWeight: "700", padding: "8px 4px" }}>{Number(r.amount || 0).toLocaleString()}</td>
                                      <td className="pe-0" style={{ padding: "8px 4px" }}>
                                        <span style={{ fontSize: "9px", padding: "3px 8px", backgroundColor: badge.bg, color: badge.color, fontWeight: "800", border: `1px solid ${badge.border}`, borderRadius: "4px", display: "inline-block" }}>{st}</span>
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {phoneScreen === "rechargeCoin" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>RECHARGE COIN</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Current Balance Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        textAlign: "center"
                      }}>
                        <span style={{ fontSize: "11px", color: "#747d8c", display: "block", marginBottom: "4px" }}>Your Current Balance</span>
                        <h4 style={{ margin: 0, color: "#3867d6", fontWeight: "800", fontSize: "18px" }}>
                          {user.totalSellerCoin ? user.totalSellerCoin.toLocaleString() : "1,000,000"}.00 Coins
                        </h4>
                        <span style={{ fontSize: "10px", color: "#747d8c", display: "block", marginTop: "4px" }}>Available coins to send</span>
                      </div>

                      {/* Recharge History Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ margin: "0 0 10px 0", fontWeight: "800", color: "#2f3542", fontSize: "12px" }}>Recent Recharge History</h6>

                        <div className="table-responsive">
                          <table className="table m-0 align-middle" style={{ fontSize: "10px" }}>
                            <thead>
                              <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                <th className="ps-0 border-0" style={{ padding: "4px" }}>Date & Time</th>
                                <th className="border-0" style={{ padding: "4px" }}>Receiver ID</th>
                                <th className="border-0" style={{ padding: "4px" }}>Coins Sent</th>
                                <th className="pe-0 border-0 text-end" style={{ padding: "4px" }}>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {coinReqHistory.length === 0 ? (
                                <tr>
                                  <td colSpan="4" className="text-center text-muted" style={{ padding: "12px 4px", fontSize: "10px" }}>No recharge history.</td>
                                </tr>
                              ) : (
                                coinReqHistory.map((r) => {
                                  const st = (r.status || "PENDING").toUpperCase();
                                  const badge = st === "APPROVED"
                                    ? { bg: "#d4edda", color: "#155724", border: "#c3e6cb", label: "Success" }
                                    : st === "REJECTED"
                                    ? { bg: "#f8d7da", color: "#a71d2a", border: "#f5c6cb", label: "Rejected" }
                                    : { bg: "#fff3cd", color: "#856404", border: "#ffeeba", label: "Pending" };
                                  return (
                                    <tr key={r._id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                      <td className="ps-0" style={{ padding: "8px 4px" }}>{new Date(r.createdAt).toLocaleString()}</td>
                                      <td style={{ fontWeight: "700", color: "#2f3542", padding: "8px 4px" }}>{effectiveUser.uniqueId ? "#" + effectiveUser.uniqueId : "-"}</td>
                                      <td style={{ color: "#3867d6", fontWeight: "700", padding: "8px 4px" }}>{Number(r.amount || 0).toLocaleString()} Coins</td>
                                      <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>
                                        <span style={{ fontSize: "9px", padding: "3px 8px", backgroundColor: badge.bg, color: badge.color, fontWeight: "800", border: `1px solid ${badge.border}`, borderRadius: "4px", display: "inline-block" }}>{badge.label}</span>
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {phoneScreen === "subAdmin" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SUB ADMIN MEMBERS</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Add New Member Form */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Add New Member</h6>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Country Manager ID</label>
                            <input
                              type="text"
                              value={user.profileId || "816548693"}
                              disabled
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", backgroundColor: "#f1f2f6", border: "1px solid #ced4da", borderRadius: "8px", fontWeight: "600", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                            <input
                              type="text"
                              placeholder="Enter User ID..."
                              value={subAdminUserId}
                              onChange={(e) => setSubAdminUserId(e.target.value)}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-12 mt-2 text-end">
                            <button
                              disabled={memberAddBusy}
                              onClick={async () => {
                                if (!subAdminUserId.trim()) {
                                  Toast("error", "Please enter a valid User ID");
                                  return;
                                }
                                if (!isCountryManager) {
                                  Toast("error", "Only a Country Manager can add Sub Admins.");
                                  return;
                                }
                                try {
                                  setMemberAddBusy(true);
                                  const created = await panelDirectAssign({
                                    targetRole: "sub_admin",
                                    uniqueId: subAdminUserId,
                                  });
                                  if (created) setSubAdminUserId("");
                                } catch (err) {
                                  Toast("error", "Could not add this user");
                                } finally {
                                  setMemberAddBusy(false);
                                }
                              }}
                              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                              style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px", padding: "6px 12px" }}
                            >
                              <i className="fas fa-user-plus" style={{ fontSize: "10px" }}></i>
                              {memberAddBusy ? "Adding..." : "Add Member"}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Team Members List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "220px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Team Members ({subAdminList.length})</h6>
                        
                        {subAdminList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted flex-fill" style={{ minHeight: "140px" }}>
                            <i className="fas fa-users-cog mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "200px" }}>
                              No members found in your sub-admin team. Use the form above to add new members.
                            </span>
                          </div>
                        ) : (
                          <div className="table-responsive flex-fill">
                            <table className="table table-borderless m-0 align-middle" style={{ fontSize: "10px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                  <th className="ps-0" style={{ padding: "4px" }}>PROFILE</th>
                                  <th style={{ padding: "4px" }}>ROLE</th>
                                  <th style={{ padding: "4px" }}>USER ID</th>
                                  <th style={{ padding: "4px" }}>TOTAL COIN</th>
                                  <th style={{ padding: "4px" }}>TOTAL DOLLAR</th>
                                  <th className="pe-0 text-end" style={{ padding: "4px" }}>ACTION</th>
                                </tr>
                              </thead>
                              <tbody>
                                {subAdminList.map((m) => (
                                  <tr key={m.id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                    <td className="ps-0" style={{ padding: "8px 4px" }}>
                                      {renderProfileCell(m, "SA")}
                                    </td>
                                    <td style={{ color: "#2f3542", fontWeight: "600", padding: "8px 4px" }}>{m.role}</td>
                                    <td style={{ padding: "8px 4px" }}>{renderUserIdCell(m)}</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>{Number(m.totalCoin || 0).toLocaleString()}.00</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>${Number(m.totalDollar || 0).toFixed(2)}</td>
                                    <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>{renderRemoveButton(m, "management")}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "bdMembers" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>BD MEMBERS</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Add New Member Form */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Add New Member</h6>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Country Manager ID</label>
                            <input
                              type="text"
                              value={user.profileId || "816548693"}
                              disabled
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", backgroundColor: "#f1f2f6", border: "1px solid #ced4da", borderRadius: "8px", fontWeight: "600", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                            <input
                              type="text"
                              placeholder="Enter User ID..."
                              value={bdMembersUserId}
                              onChange={(e) => setBdMembersUserId(e.target.value)}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-12 mt-2 text-end">
                            <button
                              disabled={memberAddBusy}
                              onClick={async () => {
                                if (!bdMembersUserId.trim()) {
                                  Toast("error", "Please enter a valid User ID");
                                  return;
                                }
                                if (!isCountryManager && !isSubAdminRole) {
                                  Toast("error", "Only Sub Admin or Country Manager can add BD.");
                                  return;
                                }
                                try {
                                  setMemberAddBusy(true);
                                  const created = await panelDirectAssign({
                                    targetRole: "bd",
                                    uniqueId: bdMembersUserId,
                                  });
                                  if (created) setBdMembersUserId("");
                                } catch (err) {
                                  Toast("error", "Could not add this user");
                                } finally {
                                  setMemberAddBusy(false);
                                }
                              }}
                              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                              style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px", padding: "6px 12px" }}
                            >
                              <i className="fas fa-user-plus" style={{ fontSize: "10px" }}></i>
                              {memberAddBusy ? "Adding..." : "Add Member"}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Team Members List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "220px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Team Members ({bdMembersList.length})</h6>
                        
                        {bdMembersList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted flex-fill" style={{ minHeight: "140px" }}>
                            <i className="fas fa-users mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "200px" }}>
                              No members found in your BD team. Use the form above to add new members.
                            </span>
                          </div>
                        ) : (
                          <div className="table-responsive flex-fill">
                            <table className="table table-borderless m-0 align-middle" style={{ fontSize: "10px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                  <th className="ps-0" style={{ padding: "4px" }}>PROFILE</th>
                                  <th style={{ padding: "4px" }}>ROLE</th>
                                  <th style={{ padding: "4px" }}>USER ID</th>
                                  <th style={{ padding: "4px" }}>TOTAL COIN</th>
                                  <th style={{ padding: "4px" }}>TOTAL DOLLAR</th>
                                  <th className="pe-0 text-end" style={{ padding: "4px" }}>ACTION</th>
                                </tr>
                              </thead>
                              <tbody>
                                {bdMembersList.map((m) => (
                                  <tr key={m.id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                    <td className="ps-0" style={{ padding: "8px 4px" }}>
                                      {renderProfileCell(m, "BD")}
                                    </td>
                                    <td style={{ color: "#2f3542", fontWeight: "600", padding: "8px 4px" }}>{m.role}</td>
                                    <td style={{ padding: "8px 4px" }}>{renderUserIdCell(m)}</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>{Number(m.totalCoin || 0).toLocaleString()}.00</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>${Number(m.totalDollar || 0).toFixed(2)}</td>
                                    <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>{renderRemoveButton(m, "management")}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "agencyMember" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>AGENCY LIST</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>
                      <p style={{ fontSize: "10px", color: "#747d8c", margin: 0 }}>
                        Tap an agency row to open its phone simulator (same as Android agency app).
                      </p>

                      {/* Add New Member Form */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Add New Member</h6>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Your ID</label>
                            <input
                              type="text"
                              value={user.profileId || ""}
                              disabled
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", backgroundColor: "#f1f2f6", border: "1px solid #ced4da", borderRadius: "8px", fontWeight: "600", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                            <input
                              type="text"
                              placeholder="Enter User ID..."
                              value={agencyUserId}
                              onChange={(e) => setAgencyUserId(e.target.value)}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Mobile</label>
                            <input
                              type="tel"
                              placeholder="Mobile number"
                              value={agencyPhone}
                              onChange={(e) => setAgencyPhone(e.target.value)}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Bank details</label>
                            <input
                              type="text"
                              placeholder="Bank / bKash / Nagad"
                              value={agencyBank}
                              onChange={(e) => setAgencyBank(e.target.value)}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-12 mt-2 text-end">
                            <button
                              disabled={memberAddBusy}
                              onClick={async () => {
                                if (!agencyUserId.trim()) {
                                  Toast("error", "Please enter a valid User ID");
                                  return;
                                }
                                if (!isCountryManager && !isBD) {
                                  Toast("error", "Only BD or Country Manager can add Agency.");
                                  return;
                                }
                                try {
                                  setMemberAddBusy(true);
                                  const created = await panelDirectAssign({
                                    targetRole: "agency",
                                    uniqueId: agencyUserId,
                                    phoneNumber: agencyPhone,
                                    bankDetails: agencyBank,
                                  });
                                  if (created) {
                                    setAgencyUserId("");
                                    setAgencyPhone("");
                                    setAgencyBank("");
                                  }
                                } catch (err) {
                                  Toast("error", "Could not add this user");
                                } finally {
                                  setMemberAddBusy(false);
                                }
                              }}
                              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                              style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px", padding: "6px 12px" }}
                            >
                              <i className="fas fa-user-plus" style={{ fontSize: "10px" }}></i>
                              {memberAddBusy ? "Adding..." : "Add Member"}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Team Members List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "220px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Team Members ({agencyList.length})</h6>
                        
                        {agencyList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted flex-fill" style={{ minHeight: "140px" }}>
                            <i className="fas fa-building mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "200px" }}>
                              No members found in your Agency team. Use the form above to add new members.
                            </span>
                          </div>
                        ) : (
                          <div className="table-responsive flex-fill">
                            <table className="table table-borderless m-0 align-middle" style={{ fontSize: "10px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                  <th className="ps-0" style={{ padding: "4px" }}>PROFILE</th>
                                  <th style={{ padding: "4px" }}>ROLE</th>
                                  <th style={{ padding: "4px" }}>USER ID</th>
                                  <th style={{ padding: "4px" }}>TOTAL COIN</th>
                                  <th style={{ padding: "4px" }}>TOTAL DOLLAR</th>
                                  <th className="pe-0 text-end" style={{ padding: "4px" }}>ACTION</th>
                                </tr>
                              </thead>
                              <tbody>
                                {agencyList.map((m) => (
                                  <tr
                                    key={m.id}
                                    style={{ borderBottom: "1px solid #f1f2f6", cursor: "pointer" }}
                                    onClick={() => openAgencySimulator(m)}
                                    title="Open Agency phone simulator (Android portal)"
                                  >
                                    <td className="ps-0" style={{ padding: "8px 4px" }}>
                                      {renderProfileCell(m, "AG")}
                                    </td>
                                    <td style={{ color: "#2f3542", fontWeight: "600", padding: "8px 4px" }}>{m.role || "Agency"}</td>
                                    <td style={{ fontWeight: "700", color: "#3867d6", padding: "8px 4px" }}>{m.userId || m.profileId}</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>{Number(m.totalCoin || 0).toLocaleString()}.00</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>${Number(m.totalDollar || 0).toFixed(2)}</td>
                                    <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>{renderRemoveButton(m, "agency")}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "addCoinSeller" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>ADD COIN SELLER</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Add New Coin Seller Form */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Add Coin Seller</h6>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Parent ID</label>
                            <input
                              type="text"
                              value={user.profileId || "816548693"}
                              disabled
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", backgroundColor: "#f1f2f6", border: "1px solid #ced4da", borderRadius: "8px", fontWeight: "600", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                            <input
                              type="text"
                              placeholder="Enter User ID..."
                              value={coinSellerUserId}
                              onChange={(e) => setCoinSellerUserId(e.target.value)}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-12 mt-2 text-end">
                            <button
                              disabled={memberAddBusy}
                              onClick={async () => {
                                if (!coinSellerUserId.trim()) {
                                  Toast("error", "Please enter a valid User ID");
                                  return;
                                }
                                try {
                                  setMemberAddBusy(true);
                                  const created = await panelCreateCoinSeller(coinSellerUserId);
                                  if (created) setCoinSellerUserId("");
                                } catch (err) {
                                  Toast("error", "Could not add this user");
                                } finally {
                                  setMemberAddBusy(false);
                                }
                              }}
                              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                              style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px", padding: "6px 12px" }}
                            >
                              <i className="fas fa-user-plus" style={{ fontSize: "10px" }}></i>
                              {memberAddBusy ? "Adding..." : "Add Seller"}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Coin Sellers List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "220px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Coin Sellers ({coinSellerList.length})</h6>
                        
                        {coinSellerList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted flex-fill" style={{ minHeight: "140px" }}>
                            <i className="fas fa-store mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "200px" }}>
                              No coin sellers found. Use the form above to add new coin sellers.
                            </span>
                          </div>
                        ) : (
                          <div className="table-responsive flex-fill">
                            <table className="table table-borderless m-0 align-middle" style={{ fontSize: "10px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                  <th className="ps-0" style={{ padding: "4px" }}>PROFILE</th>
                                  <th style={{ padding: "4px" }}>ROLE</th>
                                  <th style={{ padding: "4px" }}>USER ID</th>
                                  <th style={{ padding: "4px" }}>TOTAL COIN</th>
                                  <th style={{ padding: "4px" }}>TOTAL DOLLAR</th>
                                  <th className="pe-0 text-end" style={{ padding: "4px" }}>ACTION</th>
                                </tr>
                              </thead>
                              <tbody>
                                {coinSellerList.map((m) => (
                                  <tr key={m.id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                    <td className="ps-0" style={{ padding: "8px 4px" }}>
                                      <div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "#e4eeff", color: "#3867d6", display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "9px" }}>
                                        {String(m.userId || "CS").substring(0, 2).toUpperCase()}
                                      </div>
                                    </td>
                                    <td style={{ color: "#2f3542", fontWeight: "600", padding: "8px 4px" }}>{m.role}</td>
                                    <td style={{ fontWeight: "700", color: "#3867d6", padding: "8px 4px" }}>{m.userId}</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>{Number(m.totalCoin || 0).toLocaleString()}.00</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>${Number(m.totalDollar || 0).toFixed(2)}</td>
                                    <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>{renderRemoveButton(m, "coinseller")}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "hostMember" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>HOST MEMBER</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Add Form */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Add Host Member</h6>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>
                              {isCountryManager ? "Agency code" : "Host ID"}
                            </label>
                            <input
                              type="text"
                              value={isCountryManager ? hostInviteAgencyCode : (user.profileId || "")}
                              disabled={!isCountryManager}
                              onChange={(e) => setHostInviteAgencyCode(e.target.value)}
                              placeholder={isCountryManager ? "Agency code" : ""}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", backgroundColor: isCountryManager ? "#ffffff" : "#f1f2f6", border: "1px solid #ced4da", borderRadius: "8px", fontWeight: "600", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                            <input
                              type="text"
                              placeholder="Enter User ID..."
                              value={hostMemberUserId}
                              onChange={(e) => setHostMemberUserId(e.target.value)}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-12 mt-2 text-end">
                            <button
                              onClick={async () => {
                                if (!hostMemberUserId.trim()) {
                                  Toast("error", "Enter host uniqueId");
                                  return;
                                }
                                const roomType =
                                  effectiveUser.roomType ??
                                  effectiveUser.raw?.roomType ??
                                  0;
                                try {
                                  let res;
                                  if (isCountryManager) {
                                    if (!hostInviteAgencyCode.trim()) {
                                      Toast("error", "Enter the agency code");
                                      return;
                                    }
                                    res = await apiInstanceFetch.post("hostRequest/invite", {
                                      accountId: accountMongoId,
                                      agencyCode: hostInviteAgencyCode.trim(),
                                      uniqueId: hostMemberUserId.trim(),
                                      roomType,
                                    });
                                  } else {
                                    const agencyMongoId = resolveAgencyMongoId();
                                    if (!agencyMongoId) {
                                      Toast("error", "Agency id missing");
                                      return;
                                    }
                                    res = await apiInstanceFetch.post("hostRequest/invite", {
                                      agencyId: agencyMongoId,
                                      uniqueId: hostMemberUserId.trim(),
                                      roomType,
                                    });
                                  }
                                  if (!res?.status) {
                                    Toast("error", res?.message || "Failed to invite host");
                                    return;
                                  }
                                  Toast("success", res.message || "Host invitation sent");
                                  setHostMemberUserId("");
                                  if (isCountryManager) {
                                    await refreshHierarchyLists();
                                    return;
                                  }
                                  const agencyMongoId = resolveAgencyMongoId();
                                  const hostsRes = await apiInstanceFetch.get(
                                    `agency/agencyWiseHost?agencyId=${agencyMongoId}&start=1&limit=100&roomType=${roomType}`
                                  );
                                  if (hostsRes.status) {
                                    setHostMemberList(
                                      (hostsRes.data || []).map((h) => ({
                                        id: h._id,
                                        userId: String(h.uniqueId || h.name || ""),
                                        role: "Host Member",
                                        totalCoin: Number(h.rCoin || 0),
                                        totalDollar: Number(((h.rCoin || 0) / 20).toFixed(2)),
                                      }))
                                    );
                                  }
                                } catch (err) {
                                  Toast("error", err.message || "Failed to invite host");
                                }
                              }}
                              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                              style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px", padding: "6px 12px" }}
                            >
                              <i className="fas fa-user-plus" style={{ fontSize: "10px" }}></i> Add Member
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Host Members List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "220px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Host Members ({hostMemberList.length})</h6>
                        {hostMemberList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted flex-fill" style={{ minHeight: "140px" }}>
                            <i className="fas fa-store mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "200px" }}>
                              No members found. Use the form above to add new host members.
                            </span>
                          </div>
                        ) : (
                          <div className="table-responsive flex-fill">
                            <table className="table table-borderless m-0 align-middle" style={{ fontSize: "10px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                  <th className="ps-0" style={{ padding: "4px" }}>PROFILE</th>
                                  <th style={{ padding: "4px" }}>ROLE</th>
                                  <th style={{ padding: "4px" }}>USER ID</th>
                                  <th style={{ padding: "4px" }}>TOTAL COIN</th>
                                  <th style={{ padding: "4px" }}>TOTAL DOLLAR</th>
                                  <th className="pe-0 text-end" style={{ padding: "4px" }}>ACTION</th>
                                </tr>
                              </thead>
                              <tbody>
                                {hostMemberList.map((m) => (
                                  <tr key={m.id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                    <td className="ps-0" style={{ padding: "8px 4px" }}>
                                      <div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "#e4eeff", color: "#3867d6", display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "9px" }}>
                                        {String(m.userId || "H").substring(0, 2).toUpperCase()}
                                      </div>
                                    </td>
                                    <td style={{ color: "#2f3542", fontWeight: "600", padding: "8px 4px" }}>{m.role}</td>
                                    <td style={{ fontWeight: "700", color: "#3867d6", padding: "8px 4px" }}>{m.userId}</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>{Number(m.totalCoin || 0).toLocaleString()}.00</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>${Number(m.totalDollar || 0).toFixed(2)}</td>
                                    <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>{renderRemoveButton(m, "host")}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  {phoneScreen === "hostApply" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>APPLY TO JOIN THE TEAM</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Main Apply Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "20px",
                        padding: "20px",
                        boxShadow: "0 4px 15px rgba(0, 0, 0, 0.05)",
                        border: "1px solid #f1f2f6"
                      }}>
                        <h6 style={{ fontSize: "13px", fontWeight: "800", color: "#2f3542", marginBottom: "6px" }}>Agent ID:</h6>
                        <p style={{ fontSize: "10px", color: "#747d8c", fontWeight: "600", marginBottom: "12px" }}>Please enter the agent ID</p>
                        
                        <div style={{ marginBottom: "16px" }}>
                          <input
                            type="text"
                            placeholder="Enter the ID of your agent"
                            value={agentIdInput}
                            onChange={(e) => setAgentIdInput(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              fontSize: "12px",
                              borderRadius: "10px",
                              border: "1px solid #ced4da",
                              backgroundColor: "#ffffff",
                              color: "#2f3542",
                              fontWeight: "600"
                            }}
                          />
                        </div>

                        {/* Mobile number + room type: both are required by the host request API */}
                        <div style={{ marginBottom: "16px" }}>
                          <input
                            type="tel"
                            placeholder="Your mobile number"
                            value={hostApplyMobile}
                            onChange={(e) => setHostApplyMobile(e.target.value)}
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              fontSize: "12px",
                              borderRadius: "10px",
                              border: "1px solid #ced4da",
                              backgroundColor: "#ffffff",
                              color: "#2f3542",
                              fontWeight: "600"
                            }}
                          />
                        </div>

                        <div style={{ marginBottom: "16px" }}>
                          <select
                            value={hostApplyRoomType}
                            onChange={(e) => setHostApplyRoomType(Number(e.target.value))}
                            style={{
                              width: "100%",
                              padding: "10px 14px",
                              fontSize: "12px",
                              borderRadius: "10px",
                              border: "1px solid #ced4da",
                              backgroundColor: "#ffffff",
                              color: "#2f3542",
                              fontWeight: "600"
                            }}
                          >
                            <option value={0}>Live Room Host</option>
                            <option value={1}>Voice Room Host</option>
                          </select>
                        </div>

                        {/* Notice Alert Box */}
                        <div style={{
                          backgroundColor: "#e8f4fd",
                          borderLeft: "4px solid #3867d6",
                          borderRadius: "8px",
                          padding: "12px 14px",
                          marginBottom: "20px"
                        }}>
                          <p style={{ fontSize: "10.5px", color: "#3867d6", fontWeight: "600", lineHeight: "1.5", margin: 0 }}>
                            You will become the host after the host apply is approved. After becoming entrusted to your agent.
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="text-end">
                          <button
                            disabled={hostApplySubmitting}
                            onClick={submitHostApply}
                            className="btn btn-primary d-inline-flex align-items-center justify-content-center"
                            style={{
                              backgroundImage: "linear-gradient(135deg, #e84393 0%, #ff7675 100%)",
                              border: "none",
                              padding: "10px 24px",
                              fontSize: "12px",
                              fontWeight: "800",
                              borderRadius: "12px",
                              boxShadow: "0 4px 10px rgba(232, 67, 147, 0.3)"
                            }}
                          >
                            {hostApplySubmitting ? "Applying..." : "Apply"}
                          </button>
                        </div>
                      </div>

                      {/* My Applications Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "20px",
                        padding: "20px",
                        boxShadow: "0 4px 15px rgba(0, 0, 0, 0.05)",
                        border: "1px solid #f1f2f6"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Application Status</h6>
                        {myHostApplications.length === 0 ? (
                          <p style={{ fontSize: "10px", color: "#747d8c", fontWeight: "600", textAlign: "center", margin: "10px 0" }}>No applications found.</p>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {myHostApplications.map((app) => {
                              // hostRequest.status -> 1 Pending, 2 Accepted, 3 Rejected
                              const label =
                                app.status === 2
                                  ? "Accepted"
                                  : app.status === 3
                                  ? "Rejected"
                                  : "Pending";
                              return (
                              <div key={app._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "10px" }}>
                                <div style={{ display: "flex", flexDirection: "column" }}>
                                  <span style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>Agent ID: {app.agencyCode || "Admin"}</span>
                                  <span style={{ fontSize: "9px", color: "#a4b0be", fontWeight: "600" }}>
                                    {app.roomType === 1 ? "Voice Room" : "Live Room"} · Applied: {app.date || ""}
                                  </span>
                                </div>
                                <span style={{
                                  fontSize: "9px",
                                  fontWeight: "800",
                                  padding: "4px 8px",
                                  borderRadius: "6px",
                                  backgroundColor: label === "Pending" ? "#ffeaa7" : label === "Accepted" ? "#55efc4" : "#ff7675",
                                  color: label === "Pending" ? "#d63031" : label === "Accepted" ? "#00b894" : "#ffffff",
                                  marginLeft: "auto"
                                }}>
                                  {label}
                                </span>
                              </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "applyRecord" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>RECORD (APPLY REQUESTS)</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Request List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "20px",
                        padding: "20px",
                        boxShadow: "0 4px 15px rgba(0, 0, 0, 0.05)",
                        border: "1px solid #f1f2f6",
                        minHeight: "280px"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "14px" }}>Pending Requests</h6>
                        {hostApplications.filter(app => {
                          if (isAgency) return true;
                          const code = resolveAgencyCode().toUpperCase();
                          const agent = String(app.agentId || "").toUpperCase();
                          return agent === code || agent === `AGE${code}` || agent === profileIdUpper;
                        }).length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted" style={{ minHeight: "180px" }}>
                            <i className="fas fa-inbox mb-2" style={{ fontSize: "28px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6 }}>No apply requests found for this agent ID.</span>
                          </div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                            {hostApplications.filter(app => {
                              if (isAgency) return true;
                              const code = resolveAgencyCode().toUpperCase();
                              const agent = String(app.agentId || "").toUpperCase();
                              return agent === code || agent === `AGE${code}` || agent === profileIdUpper;
                            }).map((app) => (
                              <div key={app.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px", backgroundColor: "#f8f9fa", borderRadius: "12px", border: "1px solid #f1f2f6" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                  {app.profilePic ? (
                                    <img
                                      src={mediaSrc(app.profilePic)}
                                      alt=""
                                      style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover", border: "1.5px solid #f1f2f6" }}
                                    />
                                  ) : (
                                    <div style={{ width: "32px", height: "32px", borderRadius: "50%", backgroundColor: "#e4eeff", color: "#3867d6", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "11px" }}>
                                      {app.userId.substring(0, 2).toUpperCase()}
                                    </div>
                                  )}
                                  <div style={{ display: "flex", flexDirection: "column" }}>
                                    <span style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>{app.fullName || "User Name"}</span>
                                    <span style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>User ID: {app.userId}</span>
                                    <span style={{ fontSize: "8.5px", color: "#a4b0be", fontWeight: "600" }}>Requested: {app.timestamp}</span>
                                  </div>
                                </div>
                                <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "8px" }}>
                                  {app.status === "Pending" ? (
                                    <>
                                      <button
                                        onClick={async () => {
                                          try {
                                            const res = await axios.patch(
                                              `hostRequest/acceptOrDecline?requestId=${app.id}&type=accept`
                                            );
                                            const body = res?.data ?? res;
                                            if (!body.status) {
                                              Toast("error", body.message || "Accept failed");
                                              return;
                                            }
                                            setHostApplications((prev) =>
                                              prev.map((a) =>
                                                a.id === app.id
                                                  ? { ...a, status: "Accepted" }
                                                  : a
                                              )
                                            );
                                            setHostMemberList((prev) => {
                                              if (prev.some((h) => h.userId === app.userId))
                                                return prev;
                                              return [
                                                ...prev,
                                                {
                                                  id: Date.now(),
                                                  userId: app.userId,
                                                  role: "Host Member",
                                                  totalCoin: 0,
                                                  totalDollar: 0,
                                                },
                                              ];
                                            });
                                            Toast(
                                              "success",
                                              `Host Member ${app.userId} accepted successfully!`
                                            );
                                          } catch (err) {
                                            Toast("error", err.message || "Accept failed");
                                          }
                                        }}
                                        className="btn btn-success btn-sm d-inline-flex align-items-center justify-content-center p-0"
                                        style={{ width: "26px", height: "26px", borderRadius: "50%", border: "none" }}
                                        title="Accept Request"
                                      >
                                        <i className="fas fa-check" style={{ fontSize: "10px" }}></i>
                                      </button>
                                      <button
                                        onClick={async () => {
                                          try {
                                            const res = await axios.patch(
                                              `hostRequest/acceptOrDecline?requestId=${app.id}&type=decline&reason=Rejected`
                                            );
                                            const body = res?.data ?? res;
                                            if (!body.status) {
                                              Toast("error", body.message || "Reject failed");
                                              return;
                                            }
                                            setHostApplications((prev) =>
                                              prev.map((a) =>
                                                a.id === app.id
                                                  ? { ...a, status: "Rejected" }
                                                  : a
                                              )
                                            );
                                            Toast(
                                              "warning",
                                              `Host Member ${app.userId} rejected.`
                                            );
                                          } catch (err) {
                                            Toast("error", err.message || "Reject failed");
                                          }
                                        }}
                                        className="btn btn-danger btn-sm d-inline-flex align-items-center justify-content-center p-0"
                                        style={{ width: "26px", height: "26px", borderRadius: "50%", border: "none" }}
                                        title="Reject Request"
                                      >
                                        <i className="fas fa-times" style={{ fontSize: "10px" }}></i>
                                      </button>
                                    </>
                                  ) : (
                                    <span style={{
                                      fontSize: "9px",
                                      fontWeight: "800",
                                      padding: "4px 8px",
                                      borderRadius: "6px",
                                      backgroundColor: app.status === "Accepted" ? "#e3fafc" : "#fff0f6",
                                      color: app.status === "Accepted" ? "#0b7285" : "#c2255c"
                                    }}>
                                      {app.status}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  {phoneScreen === "directSeller" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>DIRECT SELLER MEMBERS</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Add New Member Form */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Add New Member</h6>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Country Manager ID</label>
                            <input
                              type="text"
                              value={user.profileId || "816548693"}
                              disabled
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", backgroundColor: "#f1f2f6", border: "1px solid #ced4da", borderRadius: "8px", fontWeight: "600", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                            <input
                              type="text"
                              placeholder="Enter User ID..."
                              value={directSellerUserId}
                              onChange={(e) => setDirectSellerUserId(e.target.value)}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-12 mt-2 text-end">
                            <button
                              disabled={memberAddBusy}
                              onClick={async () => {
                                if (!directSellerUserId.trim()) {
                                  Toast("error", "Please enter a valid User ID");
                                  return;
                                }
                                if (!isCountryManager && !isSubAdminRole) {
                                  Toast("error", "Only Sub Admin or Country Manager can add Direct Seller.");
                                  return;
                                }
                                try {
                                  setMemberAddBusy(true);
                                  const created = await panelDirectAssign({
                                    targetRole: "direct_seller",
                                    uniqueId: directSellerUserId,
                                  });
                                  if (created) setDirectSellerUserId("");
                                } catch (err) {
                                  Toast("error", "Could not add this user");
                                } finally {
                                  setMemberAddBusy(false);
                                }
                              }}
                              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                              style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px", padding: "6px 12px" }}
                            >
                              <i className="fas fa-user-plus" style={{ fontSize: "10px" }}></i>
                              {memberAddBusy ? "Adding..." : "Add Member"}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Team Members List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "220px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Team Members ({directSellerList.length})</h6>
                        
                        {directSellerList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted flex-fill" style={{ minHeight: "140px" }}>
                            <i className="fas fa-store mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "200px" }}>
                              No members found in your Direct Seller team. Use the form above to add new members.
                            </span>
                          </div>
                        ) : (
                          <div className="table-responsive flex-fill">
                            <table className="table table-borderless m-0 align-middle" style={{ fontSize: "10px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                  <th className="ps-0" style={{ padding: "4px" }}>PROFILE</th>
                                  <th style={{ padding: "4px" }}>ROLE</th>
                                  <th style={{ padding: "4px" }}>USER ID</th>
                                  <th style={{ padding: "4px" }}>TOTAL COIN</th>
                                  <th style={{ padding: "4px" }}>TOTAL DOLLAR</th>
                                  <th className="pe-0 text-end" style={{ padding: "4px" }}>ACTION</th>
                                </tr>
                              </thead>
                              <tbody>
                                {directSellerList.map((m) => (
                                  <tr key={m.id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                    <td className="ps-0" style={{ padding: "8px 4px" }}>
                                      <div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "#e4eeff", color: "#3867d6", display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "9px" }}>
                                        {String(m.userId || "DS").substring(0, 2).toUpperCase()}
                                      </div>
                                    </td>
                                    <td style={{ color: "#2f3542", fontWeight: "600", padding: "8px 4px" }}>{m.role}</td>
                                    <td style={{ fontWeight: "700", color: "#3867d6", padding: "8px 4px" }}>{m.userId}</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>{Number(m.totalCoin || 0).toLocaleString()}.00</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>${Number(m.totalDollar || 0).toFixed(2)}</td>
                                    <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>{renderRemoveButton(m, "management")}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "addSubSeller" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>ADD SUB SELLER</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Add Form */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Add Sub Seller</h6>
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Direct Seller ID</label>
                            <input
                              type="text"
                              value={user.profileId || "816548693"}
                              disabled
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", backgroundColor: "#f1f2f6", border: "1px solid #ced4da", borderRadius: "8px", fontWeight: "600", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>User ID</label>
                            <input
                              type="text"
                              placeholder="Enter User ID..."
                              value={subSellerUserId}
                              onChange={(e) => setSubSellerUserId(e.target.value)}
                              style={{ width: "100%", padding: "6px 12px", fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-12 mt-2 text-end">
                            <button
                              disabled={memberAddBusy}
                              onClick={async () => {
                                if (!subSellerUserId.trim()) {
                                  Toast("error", "Please enter a valid User ID");
                                  return;
                                }
                                try {
                                  setMemberAddBusy(true);
                                  const created = await panelCreateCoinSeller(subSellerUserId);
                                  if (created) setSubSellerUserId("");
                                } catch (err) {
                                  Toast("error", "Could not add this user");
                                } finally {
                                  setMemberAddBusy(false);
                                }
                              }}
                              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                              style={{ fontSize: "11px", fontWeight: "700", borderRadius: "8px", padding: "6px 12px" }}
                            >
                              <i className="fas fa-user-plus" style={{ fontSize: "10px" }}></i>
                              {memberAddBusy ? "Adding..." : "Add Sub Seller"}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Sub Sellers List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "220px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Sub Sellers ({subSellerList.length})</h6>
                        {subSellerList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted flex-fill" style={{ minHeight: "140px" }}>
                            <i className="fas fa-store mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "200px" }}>
                              No sub sellers found. Use the form above to add new sub sellers.
                            </span>
                          </div>
                        ) : (
                          <div className="table-responsive flex-fill">
                            <table className="table table-borderless m-0 align-middle" style={{ fontSize: "10px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                  <th className="ps-0" style={{ padding: "4px" }}>PROFILE</th>
                                  <th style={{ padding: "4px" }}>ROLE</th>
                                  <th style={{ padding: "4px" }}>USER ID</th>
                                  <th style={{ padding: "4px" }}>TOTAL COIN</th>
                                  <th style={{ padding: "4px" }}>TOTAL DOLLAR</th>
                                  <th className="pe-0 text-end" style={{ padding: "4px" }}>ACTION</th>
                                </tr>
                              </thead>
                              <tbody>
                                {subSellerList.map((m) => (
                                  <tr key={m.id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                    <td className="ps-0" style={{ padding: "8px 4px" }}>
                                      <div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "#e4eeff", color: "#3867d6", display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "9px" }}>
                                        {String(m.userId || "SS").substring(0, 2).toUpperCase()}
                                      </div>
                                    </td>
                                    <td style={{ color: "#2f3542", fontWeight: "600", padding: "8px 4px" }}>{m.role}</td>
                                    <td style={{ fontWeight: "700", color: "#3867d6", padding: "8px 4px" }}>{m.userId}</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>{Number(m.totalCoin || 0).toLocaleString()}.00</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>${Number(m.totalDollar || 0).toFixed(2)}</td>
                                    <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>{renderRemoveButton(m, "coinseller")}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "sendToSubSeller" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SEND TO SUB SELLER</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back
                        </button>
                      </div>

                      {/* Send Form */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                      }}>
                        <div className="row g-2 align-items-center">
                          <div className="col-8">
                            <input
                              type="text"
                              placeholder="Enter Sub Seller ID..."
                              className="form-control"
                              style={{ fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #dcdde1" }}
                              value={sendSubSellerId}
                              onChange={(e) => setSendSubSellerId(e.target.value)}
                            />
                          </div>
                          <div className="col-4">
                            <input
                              type="number"
                              placeholder="Coins..."
                              className="form-control"
                              style={{ fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #dcdde1" }}
                              value={sendSubSellerCoins}
                              onChange={(e) => setSendSubSellerCoins(e.target.value)}
                            />
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            const ok = await transferCoinToUniqueId(sendSubSellerId, sendSubSellerCoins, {
                              onSuccess: (coins, id) => {
                                const newTx = {
                                  toId: id,
                                  coins,
                                  date:
                                    new Date().toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    }) +
                                    " " +
                                    new Date().toLocaleDateString(),
                                };
                                setSubSellerTxHistory((prev) => [newTx, ...prev]);
                                setSendSubSellerId("");
                                setSendSubSellerCoins("");
                              },
                            });
                            if (!ok) return;
                          }}
                          disabled={sendCoinBusy}
                          className="btn btn-primary w-100"
                          style={{
                            backgroundColor: "#ff9f43",
                            borderColor: "#ff9f43",
                            borderRadius: "10px",
                            fontWeight: "700",
                            padding: "8px",
                            fontSize: "12px"
                          }}
                        >
                          {sendCoinBusy ? "Sending…" : "Send Coins"}
                        </button>
                      </div>

                      {/* History Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "180px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ margin: "0 0 12px 0", fontWeight: "800", color: "#2f3542", fontSize: "12px" }}>Transfer History</h6>
                        {subSellerTxHistory.length === 0 ? (
                          <div className="flex-fill d-flex flex-column align-items-center justify-content-center text-muted" style={{ minHeight: "120px" }}>
                            <i className="fas fa-exchange-alt mb-2" style={{ fontSize: "28px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "11px", fontWeight: "600", opacity: 0.6 }}>No Transactions Found.</span>
                          </div>
                        ) : (
                          <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                            {subSellerTxHistory.map((tx, idx) => (
                              <div key={idx} className="d-flex justify-content-between align-items-center py-2" style={{ borderBottom: "1px solid #f1f2f6", fontSize: "11px" }}>
                                <div>
                                  <span style={{ fontWeight: "700", display: "block", color: "#2f3542" }}>To Sub Seller: {tx.toId}</span>
                                  <span style={{ fontSize: "9px", color: "#a4b1c2" }}>{tx.date}</span>
                                </div>
                                <span style={{ color: "#ff9f43", fontWeight: "700" }}>{tx.coins.toLocaleString()} Coins</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "sendToUser" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SEND TO USER</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back
                        </button>
                      </div>

                      {/* Send Form */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                      }}>
                        <div className="row g-2 align-items-center">
                          <div className="col-8">
                            <input
                              type="text"
                              placeholder="Enter User Profile ID..."
                              className="form-control"
                              style={{ fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #dcdde1" }}
                              value={sendUserId}
                              onChange={(e) => setSendUserId(e.target.value)}
                            />
                          </div>
                          <div className="col-4">
                            <input
                              type="number"
                              placeholder="Coins..."
                              className="form-control"
                              style={{ fontSize: "11px", height: "34px", borderRadius: "8px", border: "1px solid #dcdde1" }}
                              value={sendUserCoins}
                              onChange={(e) => setSendUserCoins(e.target.value)}
                            />
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            await transferCoinToUniqueId(sendUserId, sendUserCoins, {
                              onSuccess: (coins, id) => {
                                const newTx = {
                                  toId: id,
                                  coins,
                                  date:
                                    new Date().toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    }) +
                                    " " +
                                    new Date().toLocaleDateString(),
                                };
                                setUserTxHistory((prev) => [newTx, ...prev]);
                                setSendUserId("");
                                setSendUserCoins("");
                              },
                            });
                          }}
                          disabled={sendCoinBusy}
                          className="btn btn-primary w-100"
                          style={{
                            backgroundColor: "#3867d6",
                            borderColor: "#3867d6",
                            borderRadius: "10px",
                            fontWeight: "700",
                            padding: "8px",
                            fontSize: "12px"
                          }}
                        >
                          {sendCoinBusy ? "Sending…" : "Recharge User"}
                        </button>
                      </div>

                      {/* History Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "180px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ margin: "0 0 12px 0", fontWeight: "800", color: "#2f3542", fontSize: "12px" }}>User Recharge History</h6>
                        {userTxHistory.length === 0 ? (
                          <div className="flex-fill d-flex flex-column align-items-center justify-content-center text-muted" style={{ minHeight: "120px" }}>
                            <i className="fas fa-exchange-alt mb-2" style={{ fontSize: "28px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "11px", fontWeight: "600", opacity: 0.6 }}>No Transactions Found.</span>
                          </div>
                        ) : (
                          <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                            {userTxHistory.map((tx, idx) => (
                              <div key={idx} className="d-flex justify-content-between align-items-center py-2" style={{ borderBottom: "1px solid #f1f2f6", fontSize: "11px" }}>
                                <div>
                                  <span style={{ fontWeight: "700", display: "block", color: "#2f3542" }}>To User ID: {tx.toId}</span>
                                  <span style={{ fontSize: "9px", color: "#a4b1c2" }}>{tx.date}</span>
                                </div>
                                <span style={{ color: "#3867d6", fontWeight: "700" }}>{tx.coins.toLocaleString()} Coins</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  {phoneScreen === "cmGiftStore" && hasGiftStoreAccess && (
                    <CmGiftStorePanel onBack={() => setPhoneScreen("grid")} />
                  )}

                  {phoneScreen === "sendGift" && (() => {
                    // Build the 4-tab structure from the real gift catalog so the
                    // existing UI stays intact but shows real categories + gifts.
                    const cats = giftCatalog || [];
                    const keys = ["headFrames", "animation", "medals", "profileTheme"];
                    const giftsData = { headFrames: [], animation: [], medals: [], profileTheme: [] };
                    const catNameByKey = {};
                    cats.slice(0, 4).forEach((c, i) => {
                      giftsData[keys[i]] = (c.gift || []).map((g) => ({
                        id: g._id,
                        name: c.name,
                        price: g.coin,
                        image: mediaSrc(g.image) || null,
                      }));
                      catNameByKey[keys[i]] = c.name;
                    });
                    const activeCategoryName = catNameByKey[giftCategory] || "Gifts";

                    const currentGifts = giftsData[giftCategory] || [];

                    return (
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        {/* Header */}
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SEND GIFT</span>
                          <button
                            onClick={() => setPhoneScreen("grid")}
                            className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                            style={{ fontSize: "12px", fontWeight: "700" }}
                          >
                            <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                          </button>
                        </div>

                        {/* Main Split Layout */}
                        <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                          {/* Left Sidebar - Gift Categories */}
                          <div style={{
                            width: "110px",
                            backgroundColor: "#ffffff",
                            borderRadius: "12px",
                            boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                            overflow: "hidden"
                          }}>
                            <div style={{
                              backgroundColor: "#3867d6",
                              color: "#ffffff",
                              padding: "8px",
                              fontSize: "10px",
                              fontWeight: "800",
                              textAlign: "center"
                            }}>
                              Gift Categories
                            </div>
                            <div style={{ display: "flex", flexDirection: "column" }}>
                              {/* Head Frames Tab */}
                              <div
                                onClick={() => {
                                  setGiftCategory("headFrames");
                                  setSendingGiftId(null);
                                  setSendGiftUserId("");
                                }}
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  padding: "8px",
                                  backgroundColor: giftCategory === "headFrames" ? "#e8f0fe" : "transparent",
                                  borderLeft: giftCategory === "headFrames" ? "3px solid #3867d6" : "3px solid transparent",
                                  fontSize: "9px",
                                  fontWeight: giftCategory === "headFrames" ? "700" : "600",
                                  color: giftCategory === "headFrames" ? "#3867d6" : "#747d8c",
                                  cursor: "pointer",
                                  transition: "all 0.2s"
                                }}
                              >
                                <span>{catNameByKey.headFrames || "Category 1"}</span>
                                <span style={{ backgroundColor: giftCategory === "headFrames" ? "#3867d6" : "#747d8c", color: "#ffffff", borderRadius: "50%", padding: "1px 4px", fontSize: "7px", opacity: giftCategory === "headFrames" ? 1 : 0.8 }}>
                                  {giftsData.headFrames.length}
                                </span>
                              </div>

                              {/* Animation Effects Tab */}
                              <div
                                onClick={() => {
                                  setGiftCategory("animation");
                                  setSendingGiftId(null);
                                  setSendGiftUserId("");
                                }}
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  padding: "8px",
                                  backgroundColor: giftCategory === "animation" ? "#e8f0fe" : "transparent",
                                  borderLeft: giftCategory === "animation" ? "3px solid #3867d6" : "3px solid transparent",
                                  fontSize: "9px",
                                  fontWeight: giftCategory === "animation" ? "700" : "600",
                                  color: giftCategory === "animation" ? "#3867d6" : "#747d8c",
                                  cursor: "pointer",
                                  transition: "all 0.2s",
                                  borderTop: "1px solid #f1f2f6"
                                }}
                              >
                                <span>{catNameByKey.animation || "Category 2"}</span>
                                <span style={{ backgroundColor: giftCategory === "animation" ? "#3867d6" : "#747d8c", color: "#ffffff", borderRadius: "50%", padding: "1px 4px", fontSize: "7px", opacity: giftCategory === "animation" ? 1 : 0.8 }}>
                                  {giftsData.animation.length}
                                </span>
                              </div>

                              {/* Medals Tab */}
                              <div
                                onClick={() => {
                                  setGiftCategory("medals");
                                  setSendingGiftId(null);
                                  setSendGiftUserId("");
                                }}
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  padding: "8px",
                                  backgroundColor: giftCategory === "medals" ? "#e8f0fe" : "transparent",
                                  borderLeft: giftCategory === "medals" ? "3px solid #3867d6" : "3px solid transparent",
                                  fontSize: "9px",
                                  fontWeight: giftCategory === "medals" ? "700" : "600",
                                  color: giftCategory === "medals" ? "#3867d6" : "#747d8c",
                                  cursor: "pointer",
                                  transition: "all 0.2s",
                                  borderTop: "1px solid #f1f2f6"
                                }}
                              >
                                <span>{catNameByKey.medals || "Category 3"}</span>
                                <span style={{ backgroundColor: giftCategory === "medals" ? "#3867d6" : "#747d8c", color: "#ffffff", borderRadius: "50%", padding: "1px 4px", fontSize: "7px", opacity: giftCategory === "medals" ? 1 : 0.8 }}>
                                  {giftsData.medals.length}
                                </span>
                              </div>

                              {/* Profile Theme Tab */}
                              <div
                                onClick={() => {
                                  setGiftCategory("profileTheme");
                                  setSendingGiftId(null);
                                  setSendGiftUserId("");
                                }}
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  padding: "8px",
                                  backgroundColor: giftCategory === "profileTheme" ? "#e8f0fe" : "transparent",
                                  borderLeft: giftCategory === "profileTheme" ? "3px solid #3867d6" : "3px solid transparent",
                                  fontSize: "9px",
                                  fontWeight: giftCategory === "profileTheme" ? "700" : "600",
                                  color: giftCategory === "profileTheme" ? "#3867d6" : "#747d8c",
                                  cursor: "pointer",
                                  transition: "all 0.2s",
                                  borderTop: "1px solid #f1f2f6"
                                }}
                              >
                                <span>{catNameByKey.profileTheme || "Category 4"}</span>
                                <span style={{ backgroundColor: giftCategory === "profileTheme" ? "#3867d6" : "#747d8c", color: "#ffffff", borderRadius: "50%", padding: "1px 4px", fontSize: "7px", opacity: giftCategory === "profileTheme" ? 1 : 0.8 }}>
                                  {giftsData.profileTheme.length}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Right Content Pane - Gifts Area */}
                          <div style={{
                            flex: 1,
                            backgroundColor: "#ffffff",
                            borderRadius: "12px",
                            padding: "10px",
                            boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                            display: "flex",
                            flexDirection: "column",
                            gap: "8px",
                            minHeight: "260px"
                          }}>
                            {/* Pane Title */}
                            <div className="d-flex justify-content-between align-items-center pb-1" style={{ borderBottom: "1px solid #f1f2f6" }}>
                              <span style={{ fontSize: "10px", fontWeight: "800", color: "#2f3542" }}>{activeCategoryName}</span>
                              <span style={{
                                fontSize: "7px",
                                backgroundColor: "#3867d6",
                                color: "#ffffff",
                                borderRadius: "4px",
                                padding: "2px 6px",
                                fontWeight: "800"
                              }}>
                                gifts available
                              </span>
                            </div>

                            {/* Gift Item Grid */}
                            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "4px" }}>
                              {currentGifts.map((gift) => (
                                /* Gift Card */
                                <div key={gift.id} style={{
                                  width: "100%",
                                  border: "1px solid #ced4da",
                                  borderRadius: "10px",
                                  padding: "8px",
                                  textAlign: "center",
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                  gap: "4px"
                                }}>
                                  {/* Gift Title & Icon */}
                                  <div style={{ fontSize: "9px", fontWeight: "700", color: "#747d8c" }}>{gift.name}</div>
                                  <div style={{
                                    width: "38px",
                                    height: "38px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center"
                                  }}>
                                    {gift.image ? (
                                      <img
                                        src={mediaSrc(gift.image)}
                                        alt=""
                                        style={{ width: "36px", height: "36px", objectFit: "contain", borderRadius: "6px" }}
                                        onError={(e) => { e.target.style.display = "none"; }}
                                      />
                                    ) : (
                                      <i className="fas fa-gift text-primary" style={{ fontSize: "22px" }}></i>
                                    )}
                                  </div>

                                  {/* Price Label */}
                                  <div style={{ fontSize: "10px", fontWeight: "800", color: "#2f3542" }}>
                                    {gift.price} Coins
                                  </div>

                                  <div
                                    className="w-100 mt-1 text-center"
                                    style={{ fontSize: "8px", fontWeight: "700", color: "#747d8c", lineHeight: 1.3 }}
                                  >
                                    Send inside Live / Voice room
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {phoneScreen === "teamMembers" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>TEAM MEMBERS</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Team Members List Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        minHeight: "220px",
                        display: "flex",
                        flexDirection: "column"
                      }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Team Members ({combinedTeamList.length})</h6>
                        
                        {combinedTeamList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted flex-fill" style={{ minHeight: "140px" }}>
                            <i className="fas fa-users mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "200px" }}>
                              No hierarchy members found.
                            </span>
                          </div>
                        ) : (
                          <div className="table-responsive flex-fill">
                            <table className="table table-borderless m-0 align-middle" style={{ fontSize: "9px" }}>
                              <thead>
                                <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6" }}>
                                  <th className="ps-0" style={{ padding: "4px" }}>PROFILE & HIERARCHY</th>
                                  <th style={{ padding: "4px" }}>ROLE</th>
                                  <th style={{ padding: "4px" }}>USER ID</th>
                                  <th style={{ padding: "4px" }}>COIN / ROOM LEVEL</th>
                                  <th style={{ padding: "4px" }}>TOTAL DOLLARS</th>
                                  <th className="pe-0 text-end" style={{ padding: "4px" }}>ACTION</th>
                                </tr>
                              </thead>
                              <tbody>
                                {combinedTeamList.map((m) => (
                                  <tr key={m.id} style={{ borderBottom: "1px solid #f1f2f6" }}>
                                    <td className="ps-0" style={{ padding: "8px 4px" }}>
                                      {renderProfileCell(m, "TM")}
                                    </td>
                                    <td style={{ color: "#2f3542", fontWeight: "600", padding: "8px 4px" }}>{m.role}</td>
                                    <td style={{ padding: "8px 4px" }}>{renderUserIdCell(m)}</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>{Number(m.totalCoin || 0).toLocaleString()} / {m.roomLevel || "0"}</td>
                                    <td style={{ fontWeight: "600", color: "#2f3542", padding: "8px 4px" }}>${Number(m.totalDollar || 0).toFixed(2)}</td>
                                    <td className="pe-0 text-end" style={{ padding: "8px 4px" }}>
                                      {renderRemoveButton(m, resolveMemberType(m))}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "applyHub" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>APPLY HUB</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Pending invitations that need this user's activation */}
                      {(myInvites.length > 0 ||
                        myApplications.some((a) => a.origin === "direct_assign" && a.status === 1)) && (
                        <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                          <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Waiting for your confirmation</h6>
                          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {myInvites.map((inv) => (
                              <div key={inv._id} style={{ padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "10px" }}>
                                <div style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>
                                  Host invitation · Agency {inv.agencyCode}
                                </div>
                                <div style={{ fontSize: "9px", color: "#a4b0be", fontWeight: "600", marginBottom: "8px" }}>
                                  {inv.roomType === 1 ? "Voice Room" : "Live Room"}
                                </div>
                                <div className="d-flex gap-2">
                                  <button onClick={() => respondToInvite(inv._id, "accept")} className="btn btn-success btn-sm" style={{ fontSize: "10px", fontWeight: "700", borderRadius: "6px" }}>Accept</button>
                                  <button onClick={() => respondToInvite(inv._id, "decline")} className="btn btn-outline-danger btn-sm" style={{ fontSize: "10px", fontWeight: "700", borderRadius: "6px" }}>Decline</button>
                                </div>
                              </div>
                            ))}
                            {myApplications
                              .filter((a) => a.origin === "direct_assign" && a.status === 1)
                              .map((a) => (
                                <div key={a._id} style={{ padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "10px" }}>
                                  <div style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>
                                    {String(a.targetRole).replace("_", " ")} role added by {a.assignedBy?.profileId || "your upline"}
                                  </div>
                                  <div style={{ fontSize: "9px", color: "#a4b0be", fontWeight: "600", marginBottom: "8px" }}>
                                    {a.roomType === 1 ? "Voice Room" : "Live Room"} · activate to start
                                  </div>
                                  <div className="d-flex gap-2">
                                    <button onClick={() => activateAssignment(a._id, "accept")} className="btn btn-success btn-sm" style={{ fontSize: "10px", fontWeight: "700", borderRadius: "6px" }}>Activate</button>
                                    <button onClick={() => activateAssignment(a._id, "decline")} className="btn btn-outline-danger btn-sm" style={{ fontSize: "10px", fontWeight: "700", borderRadius: "6px" }}>Decline</button>
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}

                      {/* Application form */}
                      <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Become a partner</h6>

                        <div className="d-flex gap-2 mb-3">
                          {[
                            { key: "host", label: "Host" },
                            { key: "agency", label: "Agency" },
                            { key: "bd", label: "BD" },
                            { key: "sub_admin", label: "Sub Admin" },
                          ].map((r) => (
                            <button
                              key={r.key}
                              onClick={() => setApplyRole(r.key)}
                              className="btn btn-sm flex-fill"
                              style={{
                                fontSize: "10px",
                                fontWeight: "700",
                                borderRadius: "8px",
                                border: "1px solid #dfe4ea",
                                backgroundColor: applyRole === r.key ? "#3867d6" : "#ffffff",
                                color: applyRole === r.key ? "#ffffff" : "#2f3542",
                              }}
                            >
                              {r.label}
                            </button>
                          ))}
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                          <div>
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>
                              {applyRole === "host"
                                ? "Agent ID (agency code)"
                                : applyRole === "agency"
                                ? "BD ID (optional)"
                                : "Referral ID (optional)"}
                            </label>
                            <input
                              type="text"
                              value={applyCode}
                              onChange={(e) => setApplyCode(e.target.value)}
                              placeholder={
                                applyRole === "host"
                                  ? "e.g. 1042"
                                  : applyRole === "agency"
                                  ? "e.g. BDXXXX01"
                                  : "leave empty to send to admin"
                              }
                              style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                            />
                            <div style={{ fontSize: "8.5px", color: "#a4b0be", fontWeight: "600", marginTop: "3px" }}>
                              {applyRole === "host"
                                ? "The request goes to that agency's Requests inbox."
                                : applyRole === "agency"
                                ? "With a BD ID the request goes to that BD. Without it, it goes to the admin."
                                : "BD and Sub Admin applications are reviewed by the admin."}
                            </div>
                          </div>

                          <div className="row g-2">
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Mobile number</label>
                              <input
                                type="tel"
                                value={applyPhone}
                                onChange={(e) => setApplyPhone(e.target.value)}
                                style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                              />
                            </div>
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Country</label>
                              <input
                                type="text"
                                value={applyCountry}
                                onChange={(e) => setApplyCountry(e.target.value)}
                                style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                              />
                            </div>
                          </div>

                          <div>
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Room type</label>
                            <select
                              value={applyRoomType}
                              onChange={(e) => setApplyRoomType(Number(e.target.value))}
                              style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                            >
                              <option value={0}>Live Room</option>
                              <option value={1}>Voice Room</option>
                            </select>
                          </div>

                          {applyRole === "agency" && (
                            <div>
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Bank details</label>
                              <textarea
                                value={applyBank}
                                onChange={(e) => setApplyBank(e.target.value)}
                                rows={2}
                                style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                              />
                            </div>
                          )}

                          {applyRole !== "agency" && applyRole !== "host" && (
                            <div>
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Experience / note</label>
                              <textarea
                                value={applyExperience}
                                onChange={(e) => setApplyExperience(e.target.value)}
                                rows={2}
                                style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                              />
                            </div>
                          )}

                          <button
                            disabled={applySubmitting}
                            onClick={submitRoleApplication}
                            className="btn btn-primary btn-sm mt-1"
                            style={{ fontSize: "11px", fontWeight: "800", borderRadius: "8px", padding: "8px 0" }}
                          >
                            {applySubmitting ? "Submitting..." : "Submit application"}
                          </button>
                        </div>
                      </div>

                      {/* Live status of every application this user made */}
                      <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>My applications</h6>
                        {myApplications.length === 0 && myHostApplications.length === 0 ? (
                          <p style={{ fontSize: "10px", color: "#747d8c", fontWeight: "600", textAlign: "center", margin: "8px 0" }}>No applications yet.</p>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            {[
                              ...myApplications.map((a) => ({
                                id: a._id,
                                role: String(a.targetRole).replace("_", " "),
                                where: a.reviewer?.profileId || "Master Admin",
                                roomType: a.roomType,
                                status: a.status,
                                origin: a.origin,
                                reason: a.reason || "",
                                when: a.createdAt,
                              })),
                              ...myHostApplications.map((h) => ({
                                id: h._id,
                                role: "host",
                                where: h.agencyCode ? `Agency ${h.agencyCode}` : "Master Admin",
                                roomType: h.roomType,
                                status: h.status,
                                origin: h.origin === "agency_invite" ? "invite" : "user_apply",
                                reason: h.reason || "",
                                when: h.date || h.createdAt,
                              })),
                            ].map((row) => {
                              const label =
                                row.status === 2
                                  ? "Accepted"
                                  : row.status === 3
                                  ? "Rejected"
                                  : row.where === "Master Admin"
                                  ? "Under Review by Master Admin"
                                  : "Pending";
                              return (
                                <div key={row.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px", padding: "9px", backgroundColor: "#f8f9fa", borderRadius: "10px" }}>
                                  <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                                    <span style={{ fontSize: "10.5px", fontWeight: "800", color: "#2f3542", textTransform: "capitalize" }}>{row.role}</span>
                                    <span style={{ fontSize: "8.5px", color: "#a4b0be", fontWeight: "600" }}>
                                      {row.where} · {row.roomType === 1 ? "Voice" : "Live"}
                                      {row.origin === "direct_assign" || row.origin === "invite" ? " · invitation" : ""}
                                    </span>
                                    {row.status === 3 && row.reason ? (
                                      <span style={{ fontSize: "8.5px", color: "#c0392b", fontWeight: "700", marginTop: "3px" }}>
                                        Reason: {row.reason}
                                      </span>
                                    ) : null}
                                  </div>
                                  <span style={{
                                    fontSize: "8.5px",
                                    fontWeight: "800",
                                    padding: "4px 7px",
                                    borderRadius: "6px",
                                    textAlign: "center",
                                    whiteSpace: "nowrap",
                                    backgroundColor: row.status === 2 ? "#55efc4" : row.status === 3 ? "#ff7675" : "#ffeaa7",
                                    color: row.status === 2 ? "#00b894" : row.status === 3 ? "#ffffff" : "#d63031",
                                  }}>
                                    {label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "requestInbox" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>REQUESTS</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {!isBD && (
                        <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                          <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "6px" }}>
                            {isAgency ? "Request another BD" : "Agency request to a BD"}
                          </h6>
                          <p style={{ fontSize: "9px", color: "#747d8c", fontWeight: "600", marginBottom: "10px" }}>
                            {isAgency
                              ? "If your BD was removed, enter another BD ID. After they accept, this agency shows on that BD list. User IDs are not banned."
                              : "Enter a BD ID to send an agency request. The BD reviews it here on their Requests page."}
                          </p>
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            <div>
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>BD ID</label>
                              <input
                                type="text"
                                value={requestBdId}
                                onChange={(e) => setRequestBdId(e.target.value)}
                                placeholder="e.g. BDXXXX01"
                                style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                              />
                            </div>
                            <div>
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Room type</label>
                              <select
                                value={applyRoomType}
                                onChange={(e) => setApplyRoomType(Number(e.target.value))}
                                style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                              >
                                <option value={0}>Live Room</option>
                                <option value={1}>Voice Room</option>
                              </select>
                            </div>
                            {!isAgency && (
                              <>
                                <div>
                                  <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Mobile number</label>
                                  <input
                                    type="tel"
                                    value={applyPhone}
                                    onChange={(e) => setApplyPhone(e.target.value)}
                                    style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                                  />
                                </div>
                                <div>
                                  <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Bank details</label>
                                  <textarea
                                    value={applyBank}
                                    onChange={(e) => setApplyBank(e.target.value)}
                                    rows={2}
                                    style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                                  />
                                </div>
                              </>
                            )}
                            <button
                              disabled={requestSubmitting}
                              onClick={submitAgencyBdRequest}
                              className="btn btn-primary btn-sm"
                              style={{ fontSize: "11px", fontWeight: "800", borderRadius: "8px", padding: "8px 0" }}
                            >
                              {requestSubmitting ? "Sending..." : "Send request"}
                            </button>
                          </div>
                        </div>
                      )}

                      {isBD && (
                      <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", minHeight: "180px" }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>
                          Incoming ({inboxList.filter((r) => r.status === 1).length} pending)
                        </h6>
                        {inboxList.length === 0 ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted" style={{ minHeight: "120px" }}>
                            <i className="fas fa-inbox mb-2" style={{ fontSize: "26px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6 }}>No applications yet.</span>
                          </div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {inboxList.map((r) => (
                              <div key={r._id} style={{ padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "10px" }}>
                                <div className="d-flex justify-content-between align-items-start gap-2">
                                  <div style={{ display: "flex", flexDirection: "column" }}>
                                    <span style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>{r.user?.name || "User"}</span>
                                    <span style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>User ID: {r.user?.uniqueId}</span>
                                    <span style={{ fontSize: "8.5px", color: "#a4b0be", fontWeight: "600" }}>
                                      {r.details?.rebind ? "Join this BD" : String(r.targetRole).replace("_", " ")} · {r.roomType === 1 ? "Voice" : "Live"}
                                      {r.details?.phoneNumber ? ` · ${r.details.phoneNumber}` : ""}
                                    </span>
                                  </div>
                                  <span style={{
                                    fontSize: "8.5px",
                                    fontWeight: "800",
                                    padding: "3px 7px",
                                    borderRadius: "6px",
                                    backgroundColor: r.status === 2 ? "#55efc4" : r.status === 3 ? "#ff7675" : "#ffeaa7",
                                    color: r.status === 2 ? "#00b894" : r.status === 3 ? "#ffffff" : "#d63031",
                                  }}>
                                    {r.status === 2 ? "Accepted" : r.status === 3 ? "Rejected" : "Pending"}
                                  </span>
                                </div>
                                {r.status === 1 && (
                                  <div className="d-flex gap-2 mt-2">
                                    <button
                                      disabled={inboxBusyId === r._id}
                                      onClick={() => decideApplication(r._id, "accept")}
                                      className="btn btn-success btn-sm"
                                      style={{ fontSize: "10px", fontWeight: "700", borderRadius: "6px" }}
                                    >
                                      Accept
                                    </button>
                                    <button
                                      disabled={inboxBusyId === r._id}
                                      onClick={() => decideApplication(r._id, "decline")}
                                      className="btn btn-outline-danger btn-sm"
                                      style={{ fontSize: "10px", fontWeight: "700", borderRadius: "6px" }}
                                    >
                                      Reject
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      )}

                      <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>My requests</h6>
                        {myApplications.length === 0 ? (
                          <p style={{ fontSize: "10px", color: "#747d8c", fontWeight: "600", textAlign: "center", margin: "8px 0" }}>No requests yet.</p>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            {myApplications.map((a) => (
                              <div key={a._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px", padding: "9px", backgroundColor: "#f8f9fa", borderRadius: "10px" }}>
                                <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                                  <span style={{ fontSize: "10.5px", fontWeight: "800", color: "#2f3542", textTransform: "capitalize" }}>
                                    {a.details?.rebind ? "Join another BD" : String(a.targetRole || "").replace("_", " ")}
                                  </span>
                                  <span style={{ fontSize: "8.5px", color: "#a4b0be", fontWeight: "600" }}>
                                    {a.reviewer?.profileId || a.referralCode || "Master Admin"} · {a.roomType === 1 ? "Voice" : "Live"}
                                  </span>
                                  {a.status === 3 && a.reason ? (
                                    <span style={{ fontSize: "8.5px", color: "#c0392b", fontWeight: "700", marginTop: "3px" }}>
                                      Reason: {a.reason}
                                    </span>
                                  ) : null}
                                </div>
                                <span style={{
                                  fontSize: "8.5px",
                                  fontWeight: "800",
                                  padding: "4px 7px",
                                  borderRadius: "6px",
                                  whiteSpace: "nowrap",
                                  backgroundColor: a.status === 2 ? "#55efc4" : a.status === 3 ? "#ff7675" : "#ffeaa7",
                                  color: a.status === 2 ? "#00b894" : a.status === 3 ? "#ffffff" : "#d63031",
                                }}>
                                  {a.status === 2 ? "Accepted" : a.status === 3 ? "Rejected" : "Pending"}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "directAssign" && assignableRoles.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
                          {isCountryManager
                            ? "DIRECT ASSIGN"
                            : `ADD ${assignableRole === "agency" ? "AGENCY" : assignableRole === "bd" ? "BD" : "SUB ADMIN"}`}
                        </span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Search by user ID</h6>

                        {assignableRoles.length > 1 && (
                          <div className="mb-2">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Role to assign</label>
                            <select
                              value={assignableRole || assignableRoles[0]}
                              onChange={(e) => setAssignTargetRole(e.target.value)}
                              style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542", fontWeight: "700" }}
                            >
                              {assignableRoles.map((role) => (
                                <option key={role} value={role}>
                                  {roleOptionLabel(role)}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        <div className="d-flex gap-2 align-items-end mb-2">
                          <div style={{ flex: 1 }}>
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>User ID</label>
                            <input
                              type="text"
                              value={assignUserId}
                              onChange={(e) => {
                                setAssignUserId(e.target.value);
                                setAssignLookup(null);
                                if (assignableRole === "agency") {
                                  setAssignAgencyCode("");
                                  setAssignAgencyName("");
                                }
                              }}
                              placeholder="e.g. 10125369"
                              style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                            />
                          </div>
                          <button onClick={lookupAssignUser} className="btn btn-primary btn-sm" style={{ fontSize: "10px", fontWeight: "700", borderRadius: "8px" }}>
                            Search
                          </button>
                        </div>

                        {assignLookup && (
                          <div className="d-flex align-items-center gap-2 mb-2" style={{ padding: "8px", backgroundColor: "#f8f9fa", borderRadius: "10px" }}>
                            {assignLookup.image ? (
                              <img src={mediaSrc(assignLookup.image)} alt="" style={{ width: "28px", height: "28px", borderRadius: "50%", objectFit: "cover" }} onError={(e) => { e.currentTarget.style.display = "none"; }} />
                            ) : (
                              <div style={{ width: "28px", height: "28px", borderRadius: "50%", backgroundColor: "#e4eeff", color: "#3867d6", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "10px" }}>
                                {String(assignLookup.name || "?").charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div style={{ display: "flex", flexDirection: "column" }}>
                              <span style={{ fontSize: "10.5px", fontWeight: "800", color: "#2f3542" }}>{assignLookup.name}</span>
                              <span style={{ fontSize: "8.5px", color: "#a4b0be", fontWeight: "600" }}>ID: {assignLookup.uniqueId}</span>
                            </div>
                          </div>
                        )}

                        {assignableRole === "agency" && (
                          <>
                            <div className="row g-2 mb-2">
                              <div className="col-6">
                                <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Mobile</label>
                                <input
                                  type="tel"
                                  value={assignPhone}
                                  onChange={(e) => setAssignPhone(e.target.value)}
                                  style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                                />
                              </div>
                              <div className="col-6">
                                <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Agency code</label>
                                <input
                                  type="text"
                                  value={assignAgencyCode}
                                  onChange={(e) => setAssignAgencyCode(e.target.value)}
                                  placeholder="fills from User ID"
                                  readOnly
                                  style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542", backgroundColor: "#f1f2f6" }}
                                />
                              </div>
                            </div>
                            <div className="mb-2">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Agency name</label>
                              <input
                                type="text"
                                value={assignAgencyName}
                                onChange={(e) => setAssignAgencyName(e.target.value)}
                                placeholder="Agency display name"
                                style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                              />
                            </div>
                          </>
                        )}

                        {assignableRole === "host" && (
                          <div className="mb-2">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Agency code</label>
                            <input
                              type="text"
                              value={assignAgencyCode}
                              onChange={(e) => setAssignAgencyCode(e.target.value)}
                              placeholder="Agency this host will join"
                              style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                            />
                          </div>
                        )}

                        {assignableRole !== "agency" && assignableRole !== "host" && (
                          <div className="mb-2">
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Mobile (optional)</label>
                            <input
                              type="tel"
                              value={assignPhone}
                              onChange={(e) => setAssignPhone(e.target.value)}
                              style={{ width: "100%", padding: "7px 10px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                            />
                          </div>
                        )}

                        <div style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "600", marginBottom: "8px" }}>
                          {assignableRole === "agency"
                            ? "The agency starts working only after the user activates it from their own panel."
                            : assignableRole === "host"
                            ? "The user receives a host invitation and becomes a host after accepting it."
                            : "This role starts working immediately after you add it."}
                        </div>

                        <button
                          disabled={assignBusy}
                          onClick={submitDirectAssign}
                          className="btn btn-success btn-sm w-100"
                          style={{ fontSize: "11px", fontWeight: "800", borderRadius: "8px", padding: "8px 0" }}
                        >
                          {assignBusy ? "Adding..." : `Add ${roleOptionLabel(assignableRole)}`}
                        </button>
                      </div>
                    </div>
                  )}

                  {phoneScreen === "roleEarnings" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>EARNINGS</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      <div style={{ backgroundColor: "#20bf6b", borderRadius: "16px", padding: "16px", color: "#fff" }}>
                        <div style={{ fontSize: "10px", opacity: 0.85, fontWeight: "700" }}>WALLET BALANCE</div>
                        <div style={{ fontSize: "24px", fontWeight: "800" }}>
                          {Number(earnings?.totals?.walletCoin || 0).toLocaleString()}
                        </div>
                        <div style={{ fontSize: "10px", opacity: 0.85, fontWeight: "600" }}>
                          Total earned {Number(earnings?.totals?.total || 0).toLocaleString()} coins
                        </div>
                      </div>

                      <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                        <div className="row g-2">
                          <div className="col-6">
                            <div style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Gift commission</div>
                            <div style={{ fontSize: "14px", fontWeight: "800", color: "#2f3542" }}>
                              {Number(earnings?.totals?.giftCommission || 0).toLocaleString()}
                            </div>
                          </div>
                          <div className="col-6">
                            <div style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Salary share</div>
                            <div style={{ fontSize: "14px", fontWeight: "800", color: "#2f3542" }}>
                              {Number(earnings?.totals?.salaryShare || 0).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", minHeight: "180px" }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Recent credits</h6>
                        {!earnings?.rows?.length ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted" style={{ minHeight: "120px" }}>
                            <i className="fas fa-receipt mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "210px" }}>
                              No commission yet. Room gifts and paid salaries will appear here.
                            </span>
                          </div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            {earnings.rows.map((row) => (
                              <div key={row._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px", backgroundColor: "#f8f9fa", borderRadius: "10px" }}>
                                <div style={{ display: "flex", flexDirection: "column" }}>
                                  <span style={{ fontSize: "10.5px", fontWeight: "800", color: "#2f3542" }}>
                                    {row.source === "GIFT" ? "Room gift" : "Salary share"}
                                    {row.sharePercent ? ` · ${row.sharePercent}%` : ""}
                                  </span>
                                  <span style={{ fontSize: "8.5px", color: "#a4b0be", fontWeight: "600" }}>
                                    {row.hostUser?.name ? `Host ${row.hostUser.name}` : "—"} · {row.roomType === 1 ? "Voice" : "Live"}
                                  </span>
                                </div>
                                <span style={{ fontSize: "11px", fontWeight: "800", color: "#20bf6b" }}>
                                  +{Number(row.coin || 0).toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "broadcastData" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>BROADCAST DATA</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      {/* Account banner — whose broadcast data this is */}
                      <div style={{ backgroundColor: "#2f3542", borderRadius: "12px", padding: "12px 14px", color: "#ffffff" }}>
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <div style={{ fontSize: "12px", fontWeight: "800" }}>{effectiveUser.name || "—"}</div>
                            <div style={{ fontSize: "9px", color: "#a4b0be", marginTop: "2px" }}>
                              User ID: #{displayAccountId}
                            </div>
                          </div>
                          <span
                            style={{
                              fontSize: "9px",
                              fontWeight: "800",
                              borderRadius: "6px",
                              padding: "4px 8px",
                              backgroundColor: broadcastEnabled ? "#2ecc71" : "#eb3b5a",
                              color: "#ffffff",
                            }}
                          >
                            {broadcastEnabled ? "ENABLED" : "DISABLED"}
                          </span>
                        </div>
                      </div>

                      {/* Broadcast Data Enable switch */}
                      <button
                        onClick={toggleBroadcastEnabled}
                        disabled={broadcastToggleBusy}
                        className="btn btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
                        style={{
                          fontSize: "11px",
                          fontWeight: "800",
                          borderRadius: "10px",
                          padding: "9px 0",
                          border: "none",
                          backgroundColor: broadcastEnabled ? "#eb3b5a" : "#20bf6b",
                          color: "#ffffff",
                        }}
                      >
                        <i className={`fas ${broadcastEnabled ? "fa-toggle-on" : "fa-toggle-off"}`}></i>
                        {broadcastToggleBusy
                          ? "Saving..."
                          : broadcastEnabled
                          ? "Disable Broadcast Data"
                          : "Enable Broadcast Data"}
                      </button>

                      {!broadcastEnabled ? (
                        <div
                          style={{
                            backgroundColor: "#ffffff",
                            borderRadius: "16px",
                            padding: "22px 16px",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                            textAlign: "center",
                          }}
                        >
                          <i className="fas fa-ban mb-2" style={{ fontSize: "26px", color: "#eb3b5a", opacity: 0.6 }}></i>
                          <div style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>
                            Broadcast Data is disabled
                          </div>
                          <div style={{ fontSize: "9px", color: "#747d8c", fontWeight: "600", marginTop: "4px" }}>
                            Gift &amp; earning history is hidden for this account. Tap “Enable Broadcast Data” to turn it back on.
                          </div>
                        </div>
                      ) : (
                      <>

                      {/* Date range presets */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        {[
                          { key: "today", label: "Today" },
                          { key: "yesterday", label: "Yesterday" },
                          { key: "last7", label: "Last 7 Days" },
                          { key: "last30", label: "Last 30 Days" },
                          { key: "thismonth", label: "This Month" },
                          { key: "prevmonth", label: "Previous Month" },
                          { key: "custom", label: "Custom" },
                        ].map((opt) => (
                          <button
                            key={opt.key}
                            onClick={() => setBroadcastRange(opt.key)}
                            style={{
                              fontSize: "9.5px",
                              fontWeight: "700",
                              padding: "5px 9px",
                              borderRadius: "20px",
                              border: "none",
                              cursor: "pointer",
                              backgroundColor: broadcastRange === opt.key ? "#3498db" : "#eef1f5",
                              color: broadcastRange === opt.key ? "#ffffff" : "#57606f",
                            }}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      {/* Custom date range inputs */}
                      {broadcastRange === "custom" && (
                        <div className="row g-2">
                          <div className="col-6">
                            <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>From</label>
                            <input
                              type="date"
                              value={broadcastFrom}
                              onChange={(e) => setBroadcastFrom(e.target.value)}
                              style={{ width: "100%", padding: "6px 8px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                            />
                          </div>
                          <div className="col-6">
                            <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>To</label>
                            <input
                              type="date"
                              value={broadcastTo}
                              onChange={(e) => setBroadcastTo(e.target.value)}
                              style={{ width: "100%", padding: "6px 8px", fontSize: "10px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Room type filter */}
                      <div style={{ display: "flex", gap: "6px" }}>
                        {[
                          { key: "all", label: "All Rooms" },
                          { key: "1", label: "Voice Room" },
                          { key: "0", label: "Live Room" },
                        ].map((opt) => (
                          <button
                            key={opt.key}
                            onClick={() => setBroadcastRoomType(opt.key)}
                            style={{
                              flex: 1,
                              fontSize: "9.5px",
                              fontWeight: "700",
                              padding: "6px 4px",
                              borderRadius: "8px",
                              border: "none",
                              cursor: "pointer",
                              backgroundColor: broadcastRoomType === opt.key ? "#2f3542" : "#eef1f5",
                              color: broadcastRoomType === opt.key ? "#ffffff" : "#57606f",
                            }}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      {/* Summary section */}
                      <div style={{ background: "linear-gradient(135deg, #3498db, #2c6fbf)", borderRadius: "16px", padding: "14px", color: "#fff" }}>
                        <div style={{ fontSize: "9px", opacity: 0.85, fontWeight: "700", marginBottom: "8px" }}>SUMMARY</div>
                        <div className="row g-2">
                          <div className="col-4">
                            <div style={{ fontSize: "8px", opacity: 0.8, fontWeight: "600" }}>Gift Received</div>
                            <div style={{ fontSize: "14px", fontWeight: "800" }}>{Number(broadcastSummary?.totalGiftReceived || 0).toLocaleString()}</div>
                          </div>
                          <div className="col-4">
                            <div style={{ fontSize: "8px", opacity: 0.8, fontWeight: "600" }}>Gift Sent</div>
                            <div style={{ fontSize: "14px", fontWeight: "800" }}>{Number(broadcastSummary?.totalGiftSent || 0).toLocaleString()}</div>
                          </div>
                          <div className="col-4">
                            <div style={{ fontSize: "8px", opacity: 0.8, fontWeight: "600" }}>Gift Value</div>
                            <div style={{ fontSize: "14px", fontWeight: "800" }}>{Number(broadcastSummary?.totalGiftValue || 0).toLocaleString()}</div>
                          </div>
                          <div className="col-4">
                            <div style={{ fontSize: "8px", opacity: 0.8, fontWeight: "600" }}>Dollar Earned</div>
                            <div style={{ fontSize: "14px", fontWeight: "800" }}>${Number(broadcastSummary?.totalDollarEarned || 0).toLocaleString()}</div>
                          </div>
                          <div className="col-4">
                            <div style={{ fontSize: "8px", opacity: 0.8, fontWeight: "600" }}>Voice Earning</div>
                            <div style={{ fontSize: "14px", fontWeight: "800" }}>{Number(broadcastSummary?.totalVoiceRoomEarning || 0).toLocaleString()}</div>
                          </div>
                          <div className="col-4">
                            <div style={{ fontSize: "8px", opacity: 0.8, fontWeight: "600" }}>Live Earning</div>
                            <div style={{ fontSize: "14px", fontWeight: "800" }}>{Number(broadcastSummary?.totalLiveRoomEarning || 0).toLocaleString()}</div>
                          </div>
                        </div>
                      </div>

                      {/* Transactions list */}
                      <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", minHeight: "180px" }}>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", margin: 0 }}>Gift Transactions</h6>
                          {broadcastData?.length ? (
                            <span style={{ fontSize: "9px", color: "#a4b0be", fontWeight: "600" }}>{broadcastData.length} record(s)</span>
                          ) : null}
                        </div>

                        {broadcastLoading ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted" style={{ minHeight: "120px" }}>
                            <i className="fas fa-spinner fa-spin mb-2" style={{ fontSize: "22px", opacity: 0.4 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6 }}>Loading transactions...</span>
                          </div>
                        ) : !broadcastData?.length ? (
                          <div className="d-flex flex-column align-items-center justify-content-center text-muted" style={{ minHeight: "120px" }}>
                            <i className="fas fa-gift mb-2" style={{ fontSize: "24px", opacity: 0.3 }}></i>
                            <span style={{ fontSize: "10px", fontWeight: "600", opacity: 0.6, textAlign: "center", maxWidth: "210px" }}>
                              No gift transactions in this period. Try a wider date range or a different room type.
                            </span>
                          </div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            {broadcastData.map((row) => (
                              <div key={row._id} style={{ padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "10px" }}>
                                <div className="d-flex justify-content-between align-items-start">
                                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    {row.giftImage ? (
                                      <img src={mediaSrc(row.giftImage)} alt={row.giftName} style={{ width: "30px", height: "30px", borderRadius: "6px", objectFit: "cover" }} onError={(e) => { e.currentTarget.style.display = "none"; }} />
                                    ) : (
                                      <div style={{ width: "30px", height: "30px", borderRadius: "6px", backgroundColor: "#e9edf2", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <i className="fas fa-gift" style={{ fontSize: "12px", color: "#a4b0be" }}></i>
                                      </div>
                                    )}
                                    <div style={{ display: "flex", flexDirection: "column" }}>
                                      <span style={{ fontSize: "10.5px", fontWeight: "800", color: "#2f3542" }}>
                                        {row.giftName || "Gift"}{row.giftCount > 1 ? ` ×${row.giftCount}` : ""}
                                      </span>
                                      <span
                                        style={{
                                          fontSize: "8px",
                                          fontWeight: "700",
                                          color: row.roomType === 1 ? "#8854d0" : "#eb3b5a",
                                        }}
                                      >
                                        {row.roomTypeLabel}{row.roomId ? ` · Room ${row.roomId}` : ""}
                                      </span>
                                    </div>
                                  </div>
                                  <div style={{ textAlign: "right" }}>
                                    <div style={{ fontSize: "11px", fontWeight: "800", color: "#f39c12" }}>
                                      {Number(row.giftAmount || 0).toLocaleString()}
                                    </div>
                                    <div style={{ fontSize: "9px", fontWeight: "800", color: "#20bf6b" }}>
                                      +${Number(row.dollarEarning || 0).toFixed(2)}
                                    </div>
                                  </div>
                                </div>

                                <div style={{ marginTop: "8px", borderTop: "1px dashed #dfe4ea", paddingTop: "7px", display: "flex", flexDirection: "column", gap: "3px" }}>
                                  <div className="d-flex justify-content-between">
                                    <span style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "600" }}>Sender</span>
                                    <span style={{ fontSize: "8.5px", color: "#2f3542", fontWeight: "700" }}>
                                      {row.senderName || "—"}{row.senderUserId ? ` (${row.senderUserId})` : ""}
                                    </span>
                                  </div>
                                  <div className="d-flex justify-content-between">
                                    <span style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "600" }}>Receiver</span>
                                    <span style={{ fontSize: "8.5px", color: "#2f3542", fontWeight: "700" }}>
                                      {row.receiverName || "—"}{row.receiverUserId ? ` (${row.receiverUserId})` : ""}
                                    </span>
                                  </div>
                                  <div className="d-flex justify-content-between">
                                    <span style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "600" }}>Date &amp; Time</span>
                                    <span style={{ fontSize: "8.5px", color: "#2f3542", fontWeight: "700" }}>
                                      {row.date}{row.time ? ` · ${row.time}` : ""}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      </>
                      )}
                    </div>
                  )}

                  {phoneScreen === "sendCoin" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SEND COIN</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                        <div style={{ fontSize: "10px", color: "#747d8c", fontWeight: "700", marginBottom: "10px" }}>
                          Available: {Number(earnings?.totals?.walletCoin || 0).toLocaleString()} coins
                          {earnings?.account?.coinLimit
                            ? ` · per-transfer limit ${Number(earnings.account.coinLimit).toLocaleString()}`
                            : ""}
                        </div>

                        <div className="mb-2">
                          <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>User ID</label>
                          <input
                            type="text"
                            value={sendCoinUserId}
                            onChange={(e) => setSendCoinUserId(e.target.value)}
                            placeholder="e.g. 10125369"
                            style={{ width: "100%", padding: "8px 10px", fontSize: "11px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                          />
                        </div>

                        <div className="mb-2">
                          <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Coins</label>
                          <input
                            type="number"
                            value={sendCoinAmount}
                            onChange={(e) => setSendCoinAmount(e.target.value)}
                            style={{ width: "100%", padding: "8px 10px", fontSize: "11px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542" }}
                          />
                        </div>

                        <div style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "600", marginBottom: "10px" }}>
                          The amount leaves your wallet and lands in the user's coin balance right away.
                        </div>

                        <button
                          disabled={sendCoinBusy}
                          onClick={submitSendCoin}
                          className="btn btn-warning btn-sm w-100"
                          style={{ fontSize: "11px", fontWeight: "800", borderRadius: "8px", padding: "8px 0" }}
                        >
                          {sendCoinBusy ? "Sending..." : "Send coins"}
                        </button>
                      </div>
                    </div>
                  )}

                  {phoneScreen === "inviteHost" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>INVITE HOST</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "11px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
                        </button>
                      </div>

                      <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                        <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Invite by user ID</h6>
                        <input
                          type="text"
                          value={inviteUserId}
                          onChange={(e) => setInviteUserId(e.target.value)}
                          placeholder="e.g. 10125369"
                          style={{ width: "100%", padding: "8px 12px", fontSize: "11px", borderRadius: "8px", border: "1px solid #ced4da", color: "#2f3542", marginBottom: "10px" }}
                        />
                        <div style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "600", marginBottom: "10px" }}>
                          The user sees this invitation in their own Apply Hub and becomes your host only after accepting it.
                        </div>
                        <button
                          disabled={inviteBusy}
                          onClick={sendHostInvite}
                          className="btn btn-primary btn-sm w-100"
                          style={{ fontSize: "11px", fontWeight: "800", borderRadius: "8px", padding: "8px 0" }}
                        >
                          {inviteBusy ? "Sending..." : "Send invitation"}
                        </button>
                      </div>
                    </div>
                  )}

                  {phoneScreen === "platformPolicy" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>PLATFORM POLICY</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Target User Banner */}
                      <div style={{
                        backgroundColor: "#2f3542",
                        borderRadius: "12px",
                        padding: "12px 14px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        color: "#ffffff"
                      }}>
                        <div>
                          <div style={{ fontSize: "12px", fontWeight: "800" }}>Target User: {user.name}</div>
                          <div style={{ fontSize: "9px", color: "#a4b0be", marginTop: "2px" }}>User ID: {user.profileId || "816548693"}</div>
                        </div>
                        <div style={{
                          backgroundColor: "#2ecc71",
                          color: "#ffffff",
                          fontSize: "10px",
                          fontWeight: "800",
                          borderRadius: "6px",
                          padding: "6px 10px"
                        }}>
                          0 Coins Collected
                        </div>
                      </div>

                      {/* Info Alert Box */}
                      <div style={{
                        backgroundColor: "#e8f0fe",
                        border: "1px solid #d2e3fc",
                        borderRadius: "8px",
                        padding: "10px",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "6px"
                      }}>
                        <i className="fas fa-info-circle text-primary" style={{ fontSize: "12px", marginTop: "2px" }}></i>
                        <span style={{ fontSize: "9px", color: "#1a73e8", fontWeight: "600", lineHeight: "1.3" }}>
                          <strong>Validity Period:</strong> 15 days per cycle. Complete any level to start your timer. Progress resets to Level 1 after each 15-day window.
                        </span>
                      </div>

                      {/* Levels Table Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "12px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        overflowX: "auto"
                      }}>
                        <table className="table table-borderless m-0 align-middle" style={{ fontSize: "8.5px", minWidth: "300px" }}>
                          <thead>
                            <tr style={{ color: "#747d8c", borderBottom: "1px solid #f1f2f6", fontWeight: "800" }}>
                              <th style={{ padding: "4px" }}>Level</th>
                              <th style={{ padding: "4px" }}>Validity</th>
                              <th style={{ padding: "4px" }}>Target (Coins)</th>
                              <th style={{ padding: "4px" }}>Host Dollar</th>
                              <th style={{ padding: "4px" }}>Commission</th>
                              <th style={{ padding: "4px" }}>Current Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {policyLevels.length === 0 ? (
                              <tr>
                                <td colSpan="6" className="text-center text-muted" style={{ padding: "14px 4px", fontSize: "10px" }}>No levels configured.</td>
                              </tr>
                            ) : (
                              policyLevels.map((rule, idx) => {
                                const share = Number(rule.agencyShare || 0);
                                const commission = (Number(rule.baseSalary || 0) * share) / 100;
                                return (
                                  <tr key={rule._id} style={idx === 0
                                    ? { backgroundColor: "#fff9e6", borderRadius: "8px", borderBottom: "1px solid #f1f2f6" }
                                    : { borderBottom: "1px solid #f1f2f6" }}>
                                    <td style={{ padding: "8px 4px", fontWeight: "800", color: idx === 0 ? "#d35400" : "#2f3542" }}>{rule.levelName}</td>
                                    <td style={{ padding: "8px 4px", color: "#747d8c", fontWeight: "600" }}>{rule.requiredDaysPerMonth || 0} Days</td>
                                    <td style={{ padding: "8px 4px", color: "#3867d6", fontWeight: "700" }}>{Number(rule.giftTarget || 0).toLocaleString()}</td>
                                    <td style={{ padding: "8px 4px", color: "#2f3542", fontWeight: "700" }}>${Number(rule.baseSalary || 0).toFixed(2)}</td>
                                    <td style={{ padding: "8px 4px", color: "#2ecc71", fontWeight: "700" }}>${commission.toFixed(2)} ({share}%)</td>
                                    <td style={{ padding: "8px 4px", color: "#747d8c", fontWeight: "600" }}>
                                      <i className="fas fa-user-clock text-muted me-1" style={{ fontSize: "8px" }}></i> {rule.enabled ? "Active" : "Disabled"}
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {phoneScreen === "setting" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SETTING</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Content Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "24px 16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        textAlign: "center"
                      }}>
                        <button
                          onClick={() => {
                            if (window.confirm("Are you sure you want to leave the agency?")) {
                              Toast(
                                "error",
                                "Leave Agency is not live yet. Contact your Agency / Admin to remove the host link."
                              );
                            }
                          }}
                          className="btn btn-danger btn-sm w-100"
                          style={{ fontSize: "11px", fontWeight: "700", padding: "10px 0", borderRadius: "8px" }}
                        >
                          Leave the Agency
                        </button>
                      </div>
                    </div>
                  )}

                  {phoneScreen === "bankAccount" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>BANK ACCOUNT</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Bank Details Card */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                      }}>
                        <div className="d-flex justify-content-between align-items-center" style={{ borderBottom: "1px solid #f1f2f6", paddingBottom: "8px" }}>
                          <span style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>Linked Bank Account</span>
                          {effectiveUser.bankDetails ? (
                            <span style={{ fontSize: "8px", color: "#2ecc71", backgroundColor: "#e8fdf0", padding: "2px 6px", borderRadius: "4px", fontWeight: "700" }}>
                              <span style={{ display: "inline-block", width: "4px", height: "4px", borderRadius: "50%", backgroundColor: "#2ecc71", marginRight: "4px" }}></span>
                              Active
                            </span>
                          ) : (
                            <span style={{ fontSize: "8px", color: "#856404", backgroundColor: "#fff3cd", padding: "2px 6px", borderRadius: "4px", fontWeight: "700" }}>
                              Not Linked
                            </span>
                          )}
                        </div>

                        {effectiveUser.bankDetails ? (
                          <div style={{ fontSize: "10px", color: "#2f3542", fontWeight: "600", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                            {effectiveUser.bankDetails}
                          </div>
                        ) : (
                          <div style={{ fontSize: "10px", color: "#747d8c", fontWeight: "600", textAlign: "center", padding: "8px 0" }}>
                            No bank account linked yet.
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {phoneScreen === "kycVerification" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {/* Header */}
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>KYC VERIFICATION</span>
                        <button
                          onClick={() => setPhoneScreen("grid")}
                          className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                          style={{ fontSize: "12px", fontWeight: "700" }}
                        >
                          <i className="fas fa-chevron-left" style={{ fontSize: "10px" }}></i> Back
                        </button>
                      </div>

                      {/* Form Container */}
                      <div style={{
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "16px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        maxHeight: "560px",
                        overflowY: "auto"
                      }} className="phone-screen-scroll">
                        <div className="d-flex justify-content-between align-items-center" style={{ marginBottom: "16px" }}>
                          <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", margin: 0 }}>KYC Verification</h6>
                          {kycStatus && (
                            <span style={{
                              fontSize: "9px",
                              fontWeight: "800",
                              padding: "3px 8px",
                              borderRadius: "4px",
                              border: "1px solid",
                              ...(kycStatus === "APPROVED"
                                ? { color: "#1e7e34", background: "#d4edda", borderColor: "#c3e6cb" }
                                : kycStatus === "REJECTED"
                                ? { color: "#a71d2a", background: "#f8d7da", borderColor: "#f5c6cb" }
                                : { color: "#856404", background: "#fff3cd", borderColor: "#ffeeba" }),
                            }}>{kycStatus}</span>
                          )}
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                          {/* Row 1: Full Name & Date of Birth */}
                          <div className="row g-2">
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Full Name</label>
                              <input
                                type="text"
                                value={kycFullName}
                                onChange={(e) => setKycFullName(e.target.value)}
                                style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                              />
                            </div>
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Date of Birth</label>
                              <input
                                type="date"
                                value={kycDob}
                                onChange={(e) => setKycDob(e.target.value)}
                                style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                              />
                            </div>
                          </div>

                          {/* Row 2: Nationality & ID Type */}
                          <div className="row g-2">
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Nationality</label>
                              <input
                                type="text"
                                value={kycNationality}
                                onChange={(e) => setKycNationality(e.target.value)}
                                style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                              />
                            </div>
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>ID Type</label>
                              <select
                                value={kycIdType}
                                onChange={(e) => setKycIdType(e.target.value)}
                                style={{ width: "100%", padding: "4px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                              >
                                <option value="Passport">Passport</option>
                                <option value="National ID">National ID</option>
                                <option value="Driving License">Driving License</option>
                              </select>
                            </div>
                          </div>

                          {/* Row 3: ID Number & Phone Number */}
                          <div className="row g-2">
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>ID Number</label>
                              <input
                                type="text"
                                placeholder="Enter ID number"
                                value={kycIdNumber}
                                onChange={(e) => setKycIdNumber(e.target.value)}
                                style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                              />
                            </div>
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Phone Number</label>
                              <input
                                type="text"
                                placeholder="+880xxxxxxxxxx"
                                value={kycPhoneNumber}
                                onChange={(e) => setKycPhoneNumber(e.target.value)}
                                style={{ width: "100%", padding: "6px 8px", fontSize: "10px", height: "30px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                              />
                            </div>
                          </div>

                          {/* Row 4: Residential Address */}
                          <div>
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Residential Address</label>
                            <textarea
                              rows="2"
                              placeholder="123 Main Street, City, Country"
                              value={kycAddress}
                              onChange={(e) => setKycAddress(e.target.value)}
                              style={{ width: "100%", padding: "6px 8px", fontSize: "10px", borderRadius: "6px", border: "1px solid #ced4da", backgroundColor: "#ffffff", color: "#000000" }}
                            ></textarea>
                          </div>

                          {/* Row 5: Upload ID front & back */}
                          <div className="row g-2">
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Upload ID Front</label>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => { setKycFrontFileObj(e.target.files[0] || null); setKycFrontFile(e.target.files[0]?.name || ""); }}
                                style={{ fontSize: "8px", width: "100%" }}
                              />
                              {kycFrontFile && <div style={{ fontSize: "7px", color: "#2ecc71", marginTop: "2px" }}>Selected: {kycFrontFile}</div>}
                            </div>
                            <div className="col-6">
                              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Upload ID Back</label>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => { setKycBackFileObj(e.target.files[0] || null); setKycBackFile(e.target.files[0]?.name || ""); }}
                                style={{ fontSize: "8px", width: "100%" }}
                              />
                              {kycBackFile && <div style={{ fontSize: "7px", color: "#2ecc71", marginTop: "2px" }}>Selected: {kycBackFile}</div>}
                            </div>
                          </div>

                          {/* Row 6: Selfie with ID */}
                          <div>
                            <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700", display: "block", marginBottom: "4px" }}>Selfie with ID</label>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => { setKycSelfieFileObj(e.target.files[0] || null); setKycSelfieFile(e.target.files[0]?.name || ""); }}
                              style={{ fontSize: "8px", width: "100%" }}
                            />
                            {kycSelfieFile && <div style={{ fontSize: "7px", color: "#2ecc71", marginTop: "2px" }}>Selected: {kycSelfieFile}</div>}
                          </div>

                          {/* Buttons */}
                          <div className="d-flex justify-content-end gap-2 mt-2">
                            <button
                              onClick={() => {
                                setKycFullName(effectiveUser.name || "");
                                setKycDob("");
                                setKycNationality(
                                  effectiveUser.country || effectiveUser.raw?.country || ""
                                );
                                setKycIdType("National ID");
                                setKycIdNumber("");
                                setKycPhoneNumber("");
                                setKycAddress("");
                                setKycFrontFile("");
                                setKycBackFile("");
                                setKycSelfieFile("");
                                setKycFrontFileObj(null);
                                setKycBackFileObj(null);
                                setKycSelfieFileObj(null);
                                Toast("success", "KYC fields reset successfully.");
                              }}
                              className="btn btn-secondary btn-sm"
                              style={{ fontSize: "10px", fontWeight: "700", padding: "6px 12px", borderRadius: "6px" }}
                            >
                              Reset
                            </button>
                            <button
                              disabled={kycSubmitting}
                              onClick={async () => {
                                if (!kycFullName || !kycIdNumber || !kycPhoneNumber) {
                                  Toast("error", "Please fill in all required fields (Name, ID, Phone).");
                                  return;
                                }
                                const uid = appUserId;
                                if (!uid) {
                                  Toast("error", "User not found.");
                                  return;
                                }
                                try {
                                  setKycSubmitting(true);
                                  const fd = new FormData();
                                  fd.append("userId", String(uid));
                                  fd.append("fullName", kycFullName);
                                  fd.append("dob", kycDob || "");
                                  fd.append("nationality", kycNationality || "");
                                  fd.append("idType", kycIdType || "");
                                  fd.append("idNumber", kycIdNumber);
                                  fd.append("phone", kycPhoneNumber);
                                  fd.append("address", kycAddress || "");
                                  if (kycFrontFileObj) fd.append("idFrontImage", kycFrontFileObj);
                                  if (kycBackFileObj) fd.append("idBackImage", kycBackFileObj);
                                  if (kycSelfieFileObj) fd.append("selfieImage", kycSelfieFileObj);

                                  const resp = await fetch(`${baseURL}kyc/submit`, {
                                    method: "POST",
                                    headers: { key },
                                    body: fd,
                                  });
                                  const json = await resp.json();
                                  if (json && json.status) {
                                    setKycStatus(json.data?.status || "PENDING");
                                    Toast("success", "KYC documents submitted successfully!");
                                    setPhoneScreen("grid");
                                  } else {
                                    Toast("error", json?.message || "KYC submit failed");
                                  }
                                } catch (err) {
                                  Toast("error", "KYC submit failed");
                                } finally {
                                  setKycSubmitting(false);
                                }
                              }}
                              className="btn btn-primary btn-sm"
                              style={{ fontSize: "10px", fontWeight: "700", padding: "6px 12px", borderRadius: "6px", backgroundColor: "#3867d6" }}
                            >
                              {kycSubmitting ? "SUBMITTING..." : "SUBMIT KYC"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <Suspense
                    fallback={
                      <div style={{ textAlign: "center", padding: "12px", fontSize: "10px", color: "#747d8c" }}>
                        <i className="fas fa-spinner fa-spin me-1"></i> Loading panel...
                      </div>
                    }
                  >
                    {isCountryManager && (
                      <CountryManagerPart
                        phoneScreen={phoneScreen}
                        setPhoneScreen={setPhoneScreen}
                        Toast={Toast}
                        territoryFrozen={territoryFrozen}
                        setTerritoryFrozen={setTerritoryFrozen}
                        user={effectiveUser}
                      />
                    )}
                    {isSubAdmin && (
                      <SubAdminPart
                        phoneScreen={phoneScreen}
                        setPhoneScreen={setPhoneScreen}
                        Toast={Toast}
                        user={effectiveUser}
                      />
                    )}
                    {isBD && (
                      <BdPart
                        phoneScreen={phoneScreen}
                        setPhoneScreen={setPhoneScreen}
                        Toast={Toast}
                        user={effectiveUser}
                      />
                    )}
                    {isAgency && (
                      <AgencyPart
                        phoneScreen={phoneScreen}
                        setPhoneScreen={setPhoneScreen}
                        Toast={Toast}
                        user={effectiveUser}
                        perfFilter={perfFilter}
                        setPerfFilter={setPerfFilter}
                        agencyBroadcastTitle={agencyBroadcastTitle}
                        setAgencyBroadcastTitle={setAgencyBroadcastTitle}
                        agencyBroadcastBody={agencyBroadcastBody}
                        setAgencyBroadcastBody={setAgencyBroadcastBody}
                        agencyBroadcastHistory={agencyBroadcastHistory}
                        setAgencyBroadcastHistory={setAgencyBroadcastHistory}
                      />
                    )}
                    {(isDirectSeller || isCoinSeller) && (
                      <P2pPart
                        phoneScreen={phoneScreen}
                        setPhoneScreen={setPhoneScreen}
                        Toast={Toast}
                        user={effectiveUser}
                        isDirectSeller={isDirectSeller}
                        isCoinSeller={isCoinSeller}
                        p2pTab={p2pTab}
                        setP2pTab={setP2pTab}
                        p2pOrdersList={p2pOrdersList}
                        setP2pOrdersList={setP2pOrdersList}
                        p2pOnlineState={p2pOnlineState}
                        setP2pOnlineState={setP2pOnlineState}
                        p2pSellRateVal={p2pSellRateVal}
                        setP2pSellRateVal={setP2pSellRateVal}
                        p2pBuyRateVal={p2pBuyRateVal}
                        setP2pBuyRateVal={setP2pBuyRateVal}
                        p2pBkashVal={p2pBkashVal}
                        setP2pBkashVal={setP2pBkashVal}
                        p2pNagadVal={p2pNagadVal}
                        setP2pNagadVal={setP2pNagadVal}
                      />
                    )}
                    {isHost && (
                      <HostPart
                        user={effectiveUser}
                        phoneScreen={phoneScreen}
                        setPhoneScreen={setPhoneScreen}
                        Toast={Toast}
                        hostScheduleTopic={hostScheduleTopic}
                        setHostScheduleTopic={setHostScheduleTopic}
                        hostScheduleTime={hostScheduleTime}
                        setHostScheduleTime={setHostScheduleTime}
                      />
                    )}
                    {isRegularUser && (
                      <UserPart
                        phoneScreen={phoneScreen}
                        setPhoneScreen={setPhoneScreen}
                        Toast={Toast}
                        user={effectiveUser}
                      />
                    )}
                  </Suspense>
                </div>
              </div>
            </div>
          </div>
        </div>
      
    </>
  );
};

export default PhoneSimulator;