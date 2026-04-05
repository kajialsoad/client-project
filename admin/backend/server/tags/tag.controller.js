const Tag                = require("./tag.model");
const mongoose           = require("mongoose");
const fs                 = require("fs");
const config             = require("../../config");

const { compressImage }  = require("../../util/compressImage");
const { deleteFiles }    = require("../../util/deleteFile");

// ─────────────────────────────────────────────────────────────
// GET /tags – list or search
// ─────────────────────────────────────────────────────────────
exports.index = async (req, res) => {
  try {
    const raw = req.query.search;
    const search = raw && raw.toUpperCase() !== "ALL" ? raw.trim() : "";

    const match = search
      ? { name: { $regex: search, $options: "i" } }
      : {};

    const tags = await Tag.find(match).sort({ createdAt: -1 });
    return res.status(200).json({ status: true, message: "Success", tags });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, error: err.message });
  }
};


// ─────────────────────────────────────────────────────────────
// POST /tags – create
// ─────────────────────────────────────────────────────────────
exports.create = async (req, res) => {
  try {
    if (!req.body.name) {
      deleteFiles(req.files);
      return res.status(200).json({ status: false, message: "name is required" });
    }

    const exists = await Tag.exists({
      name: { $regex: new RegExp(`^${req.body.name}$`, "i") },
    });

    if (exists) {
      deleteFiles(req.files);
      return res.status(200).json({ status: false, message: "Tag name already exists" });
    }

    const tag = new Tag();
    tag.name = req.body.name.trim();
    tag.description = (req.body.description || "").trim();

    if (req?.files?.image) {
      compressImage(req.files.image[0]);
      tag.image = `${config.baseURL}${req.files.image[0].path}`;
    }

    await tag.save();
    return res.status(200).json({ status: true, message: "Success", tag });
  } catch (err) {
    deleteFiles(req.files);
    return res.status(500).json({ status: false, error: err.message });
  }
};


// ─────────────────────────────────────────────────────────────
// PATCH /tags/:tagId – update
// ─────────────────────────────────────────────────────────────
exports.update = async (req, res) => {
  try {
    const tag = await Tag.findById(req.params.tagId);
    if (!tag) {
      deleteFiles(req.files);
      return res.status(200).json({ status: false, message: "Tag not found" });
    }

    // name update
    if (req.body.name && req.body.name.trim() !== tag.name) {
      const duplicate = await Tag.exists({
        _id: { $ne: new mongoose.Types.ObjectId(req.params.tagId) },
        name: { $regex: new RegExp(`^${req.body.name}$`, "i") },
      });

      if (duplicate) {
        deleteFiles(req.files);
        return res.status(200).json({ status: false, message: "Tag name already exists" });
      }
      tag.name = req.body.name.trim();
    }

    // image update
    if (req?.files?.image) {
      const split = tag.image.split("storage");
      if (split[1] && fs.existsSync(`storage${split[1]}`)) {
        fs.unlinkSync(`storage${split[1]}`);
      }
      compressImage(req.files.image[0]);
      tag.image = `${config.baseURL}${req.files.image[0].path}`;
    }

    if (req.body.description !== undefined) {
      tag.description = req.body.description.trim();
    }

    await tag.save();
    return res.status(200).json({ status: true, message: "Success", tag });
  } catch (err) {
    deleteFiles(req.files);
    return res.status(500).json({ status: false, error: err.message });
  }
};


// ─────────────────────────────────────────────────────────────
// DELETE /tags/:tagId
// ─────────────────────────────────────────────────────────────
exports.remove = async (req, res) => {
  try {
    const tag = await Tag.findByIdAndDelete(req.params.tagId);

    if (!tag) {
      return res.status(200).json({ status: false, message: "Tag not found" });
    }

    const split = tag.image.split("storage");
    if (split[1] && !/tags\/default\.png$/i.test(split[1]) && fs.existsSync(`storage${split[1]}`)) {
      fs.unlinkSync(`storage${split[1]}`);
    }

    return res.status(200).json({ status: true, message: "Success" });
  } catch (err) {
    return res.status(500).json({ status: false, error: err.message });
  }
};
