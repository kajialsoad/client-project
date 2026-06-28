const fs = require("fs");
const path = require("path");
const RelationLevel = require("./relationLevel.model");
const { syncLevelRewardStoreItems } = require("../relationship/relationshipReward.helper");

const VALID_VALIDITY_RESET_MODES = ["keep_progress", "restart_level", "restart_from_level_1"];

const normalizeValidityResetMode = (value) => {
  const normalized = String(value || "").trim().toLowerCase();
  return VALID_VALIDITY_RESET_MODES.includes(normalized) ? normalized : "keep_progress";
};

const sanitizeFilename = (fileName = "media") =>
  fileName
    .toString()
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_");

const getExtensionFromMime = (mimeType = "") => {
  const normalized = mimeType.toLowerCase();
  if (normalized.includes("jpeg")) return "jpg";
  if (normalized.includes("png")) return "png";
  if (normalized.includes("gif")) return "gif";
  if (normalized.includes("webp")) return "webp";
  if (normalized.includes("svga")) return "svga";
  return "";
};

const getExtensionFromFilename = (fileName = "") => {
  const ext = path.extname(fileName || "").replace(".", "").toLowerCase();
  if (ext === "jpeg") return "jpg";
  return ext;
};

// Helper to save generic media payloads as static files.
const saveRelationMedia = (mediaInput, subfolder = "relationLevels") => {
  if (!mediaInput) return null;

  if (typeof mediaInput === "string") {
    if (!mediaInput.startsWith("data:")) {
      return mediaInput;
    }
  } else if (typeof mediaInput !== "object") {
    return null;
  }

  const dataUrl = typeof mediaInput === "string" ? mediaInput : mediaInput.dataUrl;
  const fileName = typeof mediaInput === "object" ? mediaInput.fileName || mediaInput.name : "";
  const mimeType = typeof mediaInput === "object" ? mediaInput.mimeType || "" : "";

  if (!dataUrl || !dataUrl.startsWith("data:")) {
    return typeof mediaInput === "object" ? mediaInput.path || null : null;
  }

  const matches = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    return null;
  }

  const detectedMimeType = matches[1];
  const dataBuffer = Buffer.from(matches[2], "base64");
  const ext =
    getExtensionFromFilename(fileName) ||
    getExtensionFromMime(mimeType) ||
    getExtensionFromMime(detectedMimeType) ||
    "bin";

  const storageDir = path.join(__dirname, "..", "..", "storage", subfolder);
  if (!fs.existsSync(storageDir)) {
    fs.mkdirSync(storageDir, { recursive: true });
  }

  const safeName = sanitizeFilename(path.basename(fileName || `${subfolder}.${ext}`, path.extname(fileName || "")));
  const filename = `${safeName || subfolder}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${ext}`;
  const filePath = path.join(storageDir, filename);

  fs.writeFileSync(filePath, dataBuffer);

  return `/storage/${subfolder}/${filename}`;
};

// Helper to delete an existing file
const deleteFile = (relativePath) => {
  if (!relativePath || !relativePath.startsWith("/storage/")) return;

  const actualPath = path.join(__dirname, "..", "..", relativePath.replace(/^\//, ""));
  if (fs.existsSync(actualPath)) {
    try {
      fs.unlinkSync(actualPath);
    } catch (err) {
      console.error(`Failed to delete file: ${actualPath}`, err);
    }
  }
};

// GET: Retrieve all levels by type
exports.getLevels = async (req, res) => {
  try {
    const { type } = req.query;
    if (!type || !["couple", "friend"].includes(type)) {
      return res.status(400).json({ status: false, message: "Invalid or missing relation type." });
    }

    const levels = await RelationLevel.find({ type }).sort({ target: 1 });
    return res.status(200).json({ status: true, message: "Success", data: levels });
  } catch (error) {
    console.error("Error fetching relation levels:", error);
    return res.status(500).json({ status: false, message: error.message || "Internal Server Error" });
  }
};

// POST: Create a new relation level
exports.createLevel = async (req, res) => {
  try {
    const { name, target, validity, validityResetMode, type, image, coupleBox, friendIcon, friendSlots, gifts } = req.body;

    if (!name || !target || !validity || !type) {
      return res.status(400).json({ status: false, message: "Required fields are missing." });
    }

    // Process base64 files
    const levelIconPath = saveRelationMedia(image, "levels");
    const coupleBoxPath = saveRelationMedia(coupleBox, "coupleBoxes");
    const friendIconPath = saveRelationMedia(friendIcon, "friendIcons");

    let processedGifts = [];
    if (gifts && Array.isArray(gifts)) {
      processedGifts = gifts.map((gift) => {
        const giftImgPath = saveRelationMedia(gift.image, "relationGifts");
        return {
          type: gift.type,
          image: giftImgPath,
          validity: gift.validity,
          partnerRing: gift.partnerRing === true || gift.partnerRing === "true"
        };
      });
    }

    const newLevel = new RelationLevel({
      name,
      target: parseInt(target, 10),
      validity: parseInt(validity, 10),
      validityResetMode: normalizeValidityResetMode(validityResetMode),
      type,
      image: levelIconPath,
      coupleBox: coupleBoxPath,
      friendIcon: friendIconPath,
      friendSlots: type === "friend" ? (parseInt(friendSlots, 10) || 9) : 9,
      gifts: processedGifts
    });

    await newLevel.save();
    await syncLevelRewardStoreItems(newLevel);

    return res.status(200).json({ status: true, message: "Relation level created successfully!", data: newLevel });
  } catch (error) {
    console.error("Error creating relation level:", error);
    return res.status(500).json({ status: false, message: error.message || "Internal Server Error" });
  }
};

// PATCH: Update an existing relation level
exports.updateLevel = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, target, validity, validityResetMode, image, coupleBox, friendIcon, friendSlots, gifts } = req.body;

    const level = await RelationLevel.findById(id);
    if (!level) {
      return res.status(404).json({ status: false, message: "Relation level not found." });
    }

    // Clean up old level icon if updated
    const incomingImageDataUrl = typeof image === "string" ? image : image?.dataUrl;
    if (incomingImageDataUrl && incomingImageDataUrl.startsWith("data:")) {
      deleteFile(level.image);
      level.image = saveRelationMedia(image, "levels");
    } else if (image === null || image === "") {
      deleteFile(level.image);
      level.image = null;
    } else if (image) {
      level.image = image;
    }

    // Clean up old couple box if updated
    const incomingCoupleBoxDataUrl = typeof coupleBox === "string" ? coupleBox : coupleBox?.dataUrl;
    if (incomingCoupleBoxDataUrl && incomingCoupleBoxDataUrl.startsWith("data:")) {
      deleteFile(level.coupleBox);
      level.coupleBox = saveRelationMedia(coupleBox, "coupleBoxes");
    } else if (coupleBox === null || coupleBox === "") {
      deleteFile(level.coupleBox);
      level.coupleBox = null;
    } else if (coupleBox) {
      level.coupleBox = coupleBox;
    }

    // Clean up old friend icon if updated
    const incomingFriendIconDataUrl = typeof friendIcon === "string" ? friendIcon : friendIcon?.dataUrl;
    if (incomingFriendIconDataUrl && incomingFriendIconDataUrl.startsWith("data:")) {
      deleteFile(level.friendIcon);
      level.friendIcon = saveRelationMedia(friendIcon, "friendIcons");
    } else if (friendIcon === null || friendIcon === "") {
      deleteFile(level.friendIcon);
      level.friendIcon = null;
    } else if (friendIcon) {
      level.friendIcon = friendIcon;
    }

    if (name) level.name = name;
    if (target) level.target = parseInt(target, 10);
    if (validity) level.validity = parseInt(validity, 10);
    if (validityResetMode !== undefined) {
      level.validityResetMode = normalizeValidityResetMode(validityResetMode);
    }
    if (friendSlots !== undefined) {
      level.friendSlots = parseInt(friendSlots, 10) || 9;
    }

    // Process gifts comparison and updates
    if (gifts && Array.isArray(gifts)) {
      // Find deleted gifts' images to clean up
      const oldGiftImages = level.gifts.map(g => g.image).filter(Boolean);
      const newGiftImages = gifts
        .map((g) => {
          if (!g?.image) return null;
          return typeof g.image === "string" ? g.image : g.image.path || null;
        })
        .filter(Boolean);

      oldGiftImages.forEach(oldImg => {
        if (!newGiftImages.includes(oldImg)) {
          deleteFile(oldImg);
        }
      });

      const processedGifts = gifts.map((gift, idx) => {
        let giftImgPath = gift.image;
        const incomingGiftDataUrl =
          typeof gift.image === "string" ? gift.image : gift.image?.dataUrl;
        if (incomingGiftDataUrl && incomingGiftDataUrl.startsWith("data:")) {
          // If it has an existing image in this slot, clean it up before saving new
          const oldGift = level.gifts[idx];
          if (oldGift && oldGift.image) {
            deleteFile(oldGift.image);
          }
          giftImgPath = saveRelationMedia(gift.image, "relationGifts");
        } else if (gift.image && typeof gift.image === "object") {
          giftImgPath = gift.image.path || null;
        }
        return {
          type: gift.type,
          image: giftImgPath,
          validity: gift.validity,
          partnerRing: gift.partnerRing === true || gift.partnerRing === "true"
        };
      });

      level.gifts = processedGifts;
    }

    await level.save();
    await syncLevelRewardStoreItems(level);

    return res.status(200).json({ status: true, message: "Relation level updated successfully!", data: level });
  } catch (error) {
    console.error("Error updating relation level:", error);
    return res.status(500).json({ status: false, message: error.message || "Internal Server Error" });
  }
};

// DELETE: Delete a relation level
exports.deleteLevel = async (req, res) => {
  try {
    const { id } = req.params;
    const level = await RelationLevel.findById(id);
    if (!level) {
      return res.status(404).json({ status: false, message: "Relation level not found." });
    }

    // Delete static files
    deleteFile(level.image);
    deleteFile(level.coupleBox);
    deleteFile(level.friendIcon);
    if (level.gifts && Array.isArray(level.gifts)) {
      level.gifts.forEach(gift => {
        if (gift.image) {
          deleteFile(gift.image);
        }
      });
    }

    await level.deleteOne();

    return res.status(200).json({ status: true, message: "Relation level deleted successfully!" });
  } catch (error) {
    console.error("Error deleting relation level:", error);
    return res.status(500).json({ status: false, message: error.message || "Internal Server Error" });
  }
};
