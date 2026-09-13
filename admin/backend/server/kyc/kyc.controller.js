const mongoose = require("mongoose");
const Kyc = require("./kyc.model");
const User = require("../user/user.model");
const ManagementAccount = require("../managementAccount/managementAccount.model");
const Agency = require("../agency/agency.model");
const config = require("../../config");

const baseUrl = () =>
  String(config.baseURL || config.SERVER_PATH || "https://admin.luplive.com/").replace(
    /\/?$/,
    "/"
  );

const fileUrl = (files, field) => {
  if (files && files[field] && files[field][0]) {
    const file = files[field][0];
    const rawPath = String(file.path || "").replace(/\\/g, "/");
    const storageIdx = rawPath.lastIndexOf("storage/");
    const rel =
      storageIdx >= 0
        ? rawPath.slice(storageIdx)
        : `storage/${file.filename || pathBasename(rawPath)}`;
    return baseUrl() + rel;
  }
  return "";
};

function pathBasename(p) {
  const parts = String(p || "").split("/");
  return parts[parts.length - 1] || "";
}

/** Accept User id, or resolve ManagementAccount / Agency seat → linked User. */
async function resolveAppUserId(rawId) {
  if (!mongoose.isValidObjectId(rawId)) return null;
  const asUser = await User.exists({ _id: rawId });
  if (asUser) return String(rawId);

  const ma = await ManagementAccount.findById(rawId).select("user").lean();
  if (ma?.user) return String(ma.user);

  const agency = await Agency.findById(rawId).select("user").lean();
  if (agency?.user) return String(agency.user);

  return null;
}

// App-facing: a user submits (or resubmits) their KYC.
exports.submit = async (req, res) => {
  try {
    const rawUserId = req.body.userId || req.query.userId;
    const userId = await resolveAppUserId(rawUserId);
    if (!userId) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }

    const payload = {
      user: userId,
      fullName: (req.body.fullName || "").trim(),
      dob: req.body.dob || "",
      nationality: (req.body.nationality || "").trim(),
      idType: (req.body.idType || "").trim(),
      idNumber: (req.body.idNumber || "").trim(),
      phone: (req.body.phone || req.body.phoneNumber || "").trim(),
      address: (req.body.address || "").trim(),
      status: "PENDING",
      note: "",
      reviewedAt: null,
    };

    const front = fileUrl(req.files, "idFrontImage");
    const back = fileUrl(req.files, "idBackImage");
    const selfie = fileUrl(req.files, "selfieImage");
    if (front) payload.idFrontImage = front;
    if (back) payload.idBackImage = back;
    if (selfie) payload.selfieImage = selfie;

    // One active KYC per user: update the existing record, else create.
    const existing = await Kyc.findOne({ user: userId });
    let doc;
    if (existing) {
      Object.assign(existing, payload);
      doc = await existing.save();
    } else {
      doc = await Kyc.create(payload);
    }

    return res.status(200).json({
      status: true,
      message: "KYC submitted successfully",
      data: doc,
    });
  } catch (error) {
    console.error("kyc.submit", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

// App-facing: fetch the logged-in user's own KYC status.
exports.myKyc = async (req, res) => {
  try {
    const userId = await resolveAppUserId(req.query.userId || req.body.userId);
    if (!userId) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }
    const data = await Kyc.findOne({ user: userId }).lean();
    return res.status(200).json({
      status: true,
      data: data || null,
      kyc: data || null,
    });
  } catch (error) {
    console.error("kyc.myKyc", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

// Admin: list KYC submissions (paginated, optional status + search).
exports.index = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.start) || Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const query = {};
    if (req.query.status) query.status = String(req.query.status).toUpperCase();

    if (req.query.search && req.query.search !== "ALL") {
      const search = req.query.search;
      query.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { idNumber: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const [rows, total] = await Promise.all([
      Kyc.find(query)
        .populate("user", "name uniqueId image")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Kyc.countDocuments(query),
    ]);

    return res.status(200).json({ status: true, data: rows, total });
  } catch (error) {
    console.error("kyc.index", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(200).json({ status: false, message: "Invalid id" });
    }
    const data = await Kyc.findById(req.params.id)
      .populate("user", "name uniqueId image")
      .lean();
    if (!data) {
      return res.status(200).json({ status: false, message: "KYC not found" });
    }
    return res.status(200).json({ status: true, data });
  } catch (error) {
    console.error("kyc.getOne", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

// Admin: approve or reject a KYC submission.
exports.updateStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(200).json({ status: false, message: "Invalid id" });
    }
    const status = String(req.body.status || "").toUpperCase();
    if (!["APPROVED", "REJECTED", "PENDING"].includes(status)) {
      return res.status(200).json({ status: false, message: "Invalid status" });
    }
    const kyc = await Kyc.findById(req.params.id);
    if (!kyc) {
      return res.status(200).json({ status: false, message: "KYC not found" });
    }
    kyc.status = status;
    kyc.note = req.body.note ?? kyc.note;
    kyc.reviewedAt = new Date();
    await kyc.save();
    return res.status(200).json({
      status: true,
      message: `KYC marked as ${status}`,
      data: kyc,
    });
  } catch (error) {
    console.error("kyc.updateStatus", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};

exports.destroy = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(200).json({ status: false, message: "Invalid id" });
    }
    const deleted = await Kyc.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(200).json({ status: false, message: "KYC not found" });
    }
    return res.status(200).json({ status: true, message: "KYC deleted" });
  } catch (error) {
    console.error("kyc.destroy", error);
    return res.status(500).json({ status: false, message: error.message });
  }
};
