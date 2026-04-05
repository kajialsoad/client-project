const Badge              = require("./badge.model");
const mongoose           = require("mongoose");
const fs                 = require("fs");
const config             = require("../../config");

const { compressImage }  = require("../../util/compressImage");
const { deleteFiles }    = require("../../util/deleteFile");

// ─────────────────────────────────────────────────────────────
// GET  /badges – list or search
// ─────────────────────────────────────────────────────────────
exports.index = async (req, res) => {
  try {
    const raw = req.query.search;
    // only build a regex if search is provided *and* not literally "ALL"
    const search = raw && raw.toUpperCase() !== "ALL" ? raw.trim() : "";
    const match  = search
      ? { name: { $regex: search, $options: "i" } }
      : {};

    const badges = await Badge.find(match).sort({ createdAt: -1 });
    return res.status(200).json({ status: true, message: "Success", badges });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, error: err.message || "Server Error" });
  }
};


// ─────────────────────────────────────────────────────────────
// POST /badges – create
// ─────────────────────────────────────────────────────────────
exports.create = async (req, res) => {
  try {
    if (!req.body.name) {
      deleteFiles(req.files);
      return res.status(200).json({ status: false, message: "name is required" });
    }

    // name must be unique
    const exists = await Badge.exists({ name: { $regex: new RegExp(`^${req.body.name}$`, "i") } });
    if (exists) {
      deleteFiles(req.files);
      return res.status(200).json({ status: false, message: "Badge name already exists" });
    }

    const badge      = new Badge();
    badge.name       = req.body.name.trim();
    badge.description = (req.body.description || "").trim();

    if (req?.files?.image) {
      compressImage(req.files.image[0]);
      badge.image = `${config.baseURL}${req.files.image[0].path}`;
    }

    await badge.save();
    return res.status(200).json({ status: true, message: "Success", badge });
  } catch (err) {
    deleteFiles(req.files);
    console.log(err);
    return res.status(500).json({ status: false, error: err.message || "Server Error" });
  }
};

// ─────────────────────────────────────────────────────────────
// PATCH /badges/:badgeId – edit
// ─────────────────────────────────────────────────────────────

exports.update = async (req, res) => {
  try {
    const badge = await Badge.findById(req.params.badgeId);
    if (!badge) {
      deleteFiles(req.files);
      return res.status(200).json({ status: false, message: "Badge not found" });
    }

    /* ---------- name update (keep unique) ---------- */
    if (req.body.name && req.body.name.trim() !== badge.name) {
      const duplicate = await Badge.exists({
        _id : { $ne: new mongoose.Types.ObjectId(req.params.badgeId) },
        name: { $regex: new RegExp(`^${req.body.name}$`, "i") },
      });
      if (duplicate) {
        deleteFiles(req.files);
        return res.status(200).json({ status: false, message: "Badge name already exists" });
      }
      badge.name = req.body.name.trim();
    }

    /* ---------- image update ---------- */
    if (req?.files?.image) {
      const imgSplit = badge.image.split("storage");
      if (imgSplit[1] && fs.existsSync(`storage${imgSplit[1]}`)) {
        fs.unlinkSync(`storage${imgSplit[1]}`);
      }
      compressImage(req.files.image[0]);
      badge.image = `${config.baseURL}${req.files.image[0].path}`;
    }

   /* ---------- description update ---------- */
   if (req.body.description !== undefined) {
     badge.description = req.body.description.trim();
   }

    await badge.save();
    return res.status(200).json({ status: true, message: "Success", badge });
  } catch (err) {
    deleteFiles(req.files);
    console.log(err);
    return res.status(500).json({ status: false, error: err.message || "Server Error" });
  }
};


// DELETE /badges/:badgeId  – remove
exports.remove = async (req, res) => {
  try {
    /* delete in ONE statement so the post-middleware fires */
    const badge = await Badge.findByIdAndDelete(req.params.badgeId);

    if (!badge) {
      return res
        .status(200)
        .json({ status: false, message: "Badge not found" });
    }

    // remove stored image file (if not the default placeholder)
    const imgSplit = badge.image.split("storage");
    if (
      imgSplit[1] &&
      !/badges\/default\.png$/i.test(imgSplit[1]) &&
      fs.existsSync(`storage${imgSplit[1]}`)
    ) {
      fs.unlinkSync(`storage${imgSplit[1]}`);
    }

    return res.status(200).json({ status: true, message: "Success" });
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json({ status: false, error: err.message || "Server Error" });
  }
};

