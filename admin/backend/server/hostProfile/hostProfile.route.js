const express = require("express");
const HostProfile = require("./hostProfile.model");
const Agency = require("../agency/agency.model");
const {
  upsertHostProfile,
  deactivateHostProfile,
  backfillFromLegacyHosts,
  syncUserHostFlags,
} = require("./hostProfile.service");
const adminMiddleware = require("../middleware/admin.middleware");
const staffPermission = require("../middleware/staffPermission.middleware");
const checkAccessWithKey = require("../../checkAccess");

const router = express.Router();

router.use(adminMiddleware, checkAccessWithKey());

router.get(
  "/",
  staffPermission("admin/host", "List"),
  async (req, res) => {
    try {
      const roomType =
        req.query.roomType === undefined || req.query.roomType === ""
          ? undefined
          : Number(req.query.roomType) === 1
            ? 1
            : 0;
      const search = (req.query.search || "").trim();
      const page = Math.max(parseInt(req.query.page || "1", 10), 1);
      const limit = Math.min(
        Math.max(parseInt(req.query.limit || "50", 10), 1),
        200
      );

      const filter = { isActive: true };
      if (roomType !== undefined) filter.roomType = roomType;
      if (req.query.agencyId) filter.agency = req.query.agencyId;

      let rows = await HostProfile.find(filter)
        .populate("user", "name username uniqueId image country diamond rCoin isBlock")
        .populate("agency", "name agencyCode roomType bd currentLiveHostCoin currentVoiceHostCoin")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

      if (search && search !== "ALL") {
        const s = search.toLowerCase();
        rows = rows.filter((row) => {
          const u = row.user || {};
          return (
            String(u.name || "").toLowerCase().includes(s) ||
            String(u.uniqueId || "").includes(s) ||
            String(row.agency?.name || "").toLowerCase().includes(s) ||
            String(row.agency?.agencyCode || "").includes(s)
          );
        });
      }

      const total = await HostProfile.countDocuments(filter);

      return res.status(200).json({
        status: true,
        message: "Success",
        data: rows,
        total,
        page,
        limit,
      });
    } catch (error) {
      console.error("hostProfile.list", error);
      return res.status(500).json({ status: false, message: error.message });
    }
  }
);

router.post(
  "/backfill",
  staffPermission("admin/host", "Create"),
  async (req, res) => {
    try {
      const created = await backfillFromLegacyHosts();
      await Agency.updateMany(
        { roomType: { $exists: false } },
        { $set: { roomType: 0, isVerified: true } }
      );
      return res.status(200).json({
        status: true,
        message: "Backfill complete",
        data: { created },
      });
    } catch (error) {
      console.error("hostProfile.backfill", error);
      return res.status(500).json({ status: false, message: error.message });
    }
  }
);

router.patch(
  "/:userId/deactivate",
  staffPermission("admin/host", "Edit"),
  async (req, res) => {
    try {
      const roomType = Number(req.body.roomType) === 1 ? 1 : 0;
      const profile = await deactivateHostProfile(req.params.userId, roomType);
      if (!profile) {
        return res
          .status(200)
          .json({ status: false, message: "Host profile not found" });
      }
      return res.status(200).json({ status: true, message: "Deactivated", data: profile });
    } catch (error) {
      console.error("hostProfile.deactivate", error);
      return res.status(500).json({ status: false, message: error.message });
    }
  }
);

router.post(
  "/",
  staffPermission("admin/host", "Create"),
  async (req, res) => {
    try {
      const { userId, agencyId, bankDetails, hostLoginString } = req.body;
      const roomType = Number(req.body.roomType) === 1 ? 1 : 0;
      if (!userId) {
        return res.status(200).json({ status: false, message: "userId required" });
      }
      if (agencyId) {
        const agency = await Agency.findById(agencyId);
        if (!agency) {
          return res.status(200).json({ status: false, message: "Agency not found" });
        }
        if (agency.roomType !== roomType) {
          return res.status(200).json({
            status: false,
            message: "Agency roomType must match host roomType",
          });
        }
      }
      const profile = await upsertHostProfile({
        userId,
        roomType,
        agencyId: agencyId || null,
        bankDetails,
        hostLoginString,
        isActive: true,
      });
      return res.status(200).json({ status: true, message: "Success", data: profile });
    } catch (error) {
      console.error("hostProfile.create", error);
      return res.status(500).json({ status: false, message: error.message });
    }
  }
);

module.exports = router;
module.exports.syncUserHostFlags = syncUserHostFlags;
