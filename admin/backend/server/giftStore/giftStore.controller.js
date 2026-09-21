const GiftStoreAsset = require("./giftStore.model");
const GiftStoreGrant = require("./giftStoreGrant.model");
const Frame = require("../avatarFrame/avatarFrame.model");
const Svga = require("../svga/svga.model");
const User = require("../user/user.model");
const Purchase = require("../purchase/purchase.model");
const { deleteFile } = require("../../util/deleteFile");

const DAY_MS = 24 * 60 * 60 * 1000;
const CATALOG_KINDS = ["headFrame", "antiEffect", "medal", "chatBubble", "profileSort"];

function assertNever(kind) {
  const error = new Error(`Unsupported gift store kind: ${kind}`);
  error.statusCode = 400;
  throw error;
}

function parseValidity(label) {
  const text = String(label || "7 Days").trim();
  if (/lifetime/i.test(text)) {
    return { validity: 36500, validityType: "Days", validationTag: "Lifetime" };
  }
  const days = parseInt(text, 10);
  return {
    validity: Number.isFinite(days) && days > 0 ? days : 7,
    validityType: "Days",
    validationTag: text,
  };
}

function expiryFromDays(days) {
  const n = Number(days);
  if (!Number.isFinite(n) || n <= 0 || n >= 36500) {
    return new Date(Date.now() + 100 * 365 * DAY_MS);
  }
  return new Date(Date.now() + n * DAY_MS);
}

function detectAssetType(urlOrName) {
  const ext = String(urlOrName || "").split(".").pop().toLowerCase();
  if (ext === "svga") return "SVGA";
  if (ext === "webp") return "WEBP";
  if (ext === "webm" || ext === "mov" || ext === "mp4") return "VIDEO";
  if (ext === "mp3" || ext === "wav" || ext === "aac") return "AUDIO";
  if (ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "gif") return "IMAGE";
  return String(ext || "FILE").toUpperCase();
}

function uploadedFile(req) {
  const files = req.files;
  if (!files) return null;
  if (Array.isArray(files)) return files[0] || null;
  if (files.image?.[0]) return files.image[0];
  if (files.imageVideo?.[0]) return files.imageVideo[0];
  const firstKey = Object.keys(files)[0];
  return firstKey ? files[firstKey][0] : null;
}

function cleanupUploads(req) {
  const file = uploadedFile(req);
  if (file) deleteFile(file);
}

function resolveImage(req) {
  const file = uploadedFile(req);
  const fromBody = String(req.body?.imageUrl || req.body?.image || "").trim();
  return file?.path || fromBody || "";
}

function toPublicItem(doc, kind) {
  const image = doc.image || doc.thumbnail || "";
  return {
    _id: doc._id,
    id: String(doc._id),
    kind,
    name: doc.name || "Item",
    image,
    thumbnail: doc.thumbnail || "",
    diamond: doc.diamond || 0,
    coin: doc.diamond || 0,
    validity: doc.validationTag || `${doc.validity || ""} ${doc.validityType || ""}`.trim(),
    validityDays: doc.validity || 0,
    assetType: detectAssetType(image),
    type: kind,
  };
}

async function findUserByPublicId(raw) {
  const text = String(raw || "").trim();
  if (!text) return null;
  const asNumber = Number(text);
  if (Number.isFinite(asNumber)) {
    const byUnique = await User.findOne({ uniqueId: asNumber });
    if (byUnique) return byUnique;
  }
  if (/^[a-fA-F0-9]{24}$/.test(text)) {
    return User.findById(text);
  }
  return null;
}

async function listCatalog(kind) {
  switch (kind) {
    case "headFrame": {
      const rows = await Frame.find({ isDelete: false, rewardManaged: { $ne: true } }).sort({ createdAt: -1 });
      return rows.map((row) => toPublicItem(row, kind));
    }
    case "antiEffect": {
      const rows = await Svga.find({ isDelete: false, rewardManaged: { $ne: true } }).sort({ createdAt: -1 });
      return rows.map((row) => toPublicItem(row, kind));
    }
    case "medal":
    case "chatBubble":
    case "profileSort": {
      const rows = await GiftStoreAsset.find({ kind, isDelete: false }).sort({ createdAt: -1 });
      return rows.map((row) => toPublicItem(row, kind));
    }
    default:
      return assertNever(kind);
  }
}

async function createCatalogItem(kind, fields) {
  switch (kind) {
    case "headFrame": {
      const row = await Frame.create(fields);
      return toPublicItem(row, kind);
    }
    case "antiEffect": {
      const row = await Svga.create(fields);
      return toPublicItem(row, kind);
    }
    case "medal":
    case "chatBubble":
    case "profileSort": {
      const row = await GiftStoreAsset.create({ ...fields, kind });
      return toPublicItem(row, kind);
    }
    default:
      return assertNever(kind);
  }
}

async function deleteCatalogItem(kind, id) {
  switch (kind) {
    case "headFrame":
      return Frame.findByIdAndUpdate(id, { isDelete: true }, { new: true });
    case "antiEffect":
      return Svga.findByIdAndUpdate(id, { isDelete: true }, { new: true });
    case "medal":
    case "chatBubble":
    case "profileSort":
      return GiftStoreAsset.findOneAndUpdate({ _id: id, kind }, { isDelete: true }, { new: true });
    default:
      return assertNever(kind);
  }
}

async function loadCatalogItem(kind, id) {
  switch (kind) {
    case "headFrame":
      return Frame.findOne({ _id: id, isDelete: false });
    case "antiEffect":
      return Svga.findOne({ _id: id, isDelete: false });
    case "medal":
    case "chatBubble":
    case "profileSort":
      return GiftStoreAsset.findOne({ _id: id, kind, isDelete: false });
    default:
      return assertNever(kind);
  }
}

async function assignCatalogItem({ kind, item, user, durationDays, action }) {
  const expiresAt = expiryFromDays(durationDays);

  switch (kind) {
    case "headFrame": {
      if (action === "remove") {
        item.exclusiveFor = (item.exclusiveFor || []).filter(
          (id) => String(id) !== String(user._id)
        );
        if (!item.exclusiveFor.length) item.exclusive = false;
        await item.save();
        if (String(user.avatarFrame || "") === String(item._id)) {
          user.avatarFrame = null;
          user.avatarFrameImage = "";
          await user.save();
        }
        await Purchase.deleteMany({ userId: user._id, frame: item._id });
        return "Frame removed";
      }
      const already = (item.exclusiveFor || []).some((id) => String(id) === String(user._id));
      if (!already) {
        item.exclusiveFor = [...(item.exclusiveFor || []), user._id];
      }
      item.exclusive = true;
      await item.save();
      user.avatarFrame = item._id;
      user.avatarFrameImage = item.image || "";
      await user.save();
      await Purchase.findOneAndUpdate(
        { userId: user._id, frame: item._id },
        { userId: user._id, frame: item._id, time: expiresAt },
        { upsert: true, new: true }
      );
      return "Head Frame assigned";
    }
    case "antiEffect": {
      if (action === "remove") {
        if (String(user.liveJoinSvga || "") === String(item._id)) {
          user.liveJoinSvga = null;
          await user.save();
        }
        await Purchase.deleteMany({ userId: user._id, svga: item._id });
        return "Anti Effect removed";
      }
      user.liveJoinSvga = item._id;
      await user.save();
      await Purchase.findOneAndUpdate(
        { userId: user._id, svga: item._id },
        { userId: user._id, svga: item._id, time: expiresAt },
        { upsert: true, new: true }
      );
      return "Anti Effect assigned";
    }
    case "medal":
    case "chatBubble":
    case "profileSort": {
      const userFields = {
        medal: ["giftMedal", "giftMedalImage"],
        chatBubble: ["giftChatBubble", "giftChatBubbleImage"],
        profileSort: ["giftProfileSort", "giftProfileSortImage"],
      }[kind];
      if (action === "remove") {
        await GiftStoreGrant.deleteOne({ userId: user._id, asset: item._id, kind });
        if (String(user[userFields[0]] || "") === String(item._id)) {
          user[userFields[0]] = null;
          user[userFields[1]] = "";
          await user.save();
        }
        return `${kind} removed`;
      }
      await GiftStoreGrant.findOneAndUpdate(
        { userId: user._id, asset: item._id, kind },
        { userId: user._id, asset: item._id, kind, expiresAt },
        { upsert: true, new: true }
      );
      user[userFields[0]] = item._id;
      user[userFields[1]] = item.image || "";
      await user.save();
      return `${kind} assigned`;
    }
    default:
      return assertNever(kind);
  }
}

exports.index = async (req, res) => {
  try {
    const kind = String(req.query.kind || "").trim();
    if (!CATALOG_KINDS.includes(kind)) {
      return res.status(200).json({ status: false, message: "kind is required" });
    }
    const data = await listCatalog(kind);
    return res.status(200).json({ status: true, message: "Success", data });
  } catch (error) {
    console.error("giftStore.index", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

exports.store = async (req, res) => {
  try {
    const kind = String(req.body.kind || req.query.kind || "").trim();
    if (!CATALOG_KINDS.includes(kind)) {
      cleanupUploads(req);
      return res.status(200).json({ status: false, message: "kind is required" });
    }

    const name = String(req.body.name || "").trim();
    const image = resolveImage(req);
    if (!name || !image) {
      cleanupUploads(req);
      return res.status(200).json({ status: false, message: "Name and asset are required" });
    }

    const validity = parseValidity(req.body.validity);
    const fields = {
      name,
      image,
      diamond: Number(req.body.diamond || 0),
      validity: validity.validity,
      validityType: validity.validityType,
      validationTag: validity.validationTag,
      isDelete: false,
    };

    const data = await createCatalogItem(kind, fields);
    return res.status(200).json({ status: true, message: "Created", data });
  } catch (error) {
    cleanupUploads(req);
    console.error("giftStore.store", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

exports.destroy = async (req, res) => {
  try {
    const kind = String(req.query.kind || req.body.kind || "").trim();
    if (!CATALOG_KINDS.includes(kind)) {
      return res.status(200).json({ status: false, message: "kind is required" });
    }
    const row = await deleteCatalogItem(kind, req.params.id);
    if (!row) {
      return res.status(200).json({ status: false, message: "Item not found" });
    }
    return res.status(200).json({ status: true, message: "Deleted" });
  } catch (error) {
    console.error("giftStore.destroy", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

exports.assign = async (req, res) => {
  try {
    const kind = String(req.body.kind || "").trim();
    const itemId = String(req.body.itemId || req.body.id || "").trim();
    const uniqueId = req.body.uniqueId || req.body.profileId;
    const action = String(req.body.action || "add").trim() === "remove" ? "remove" : "add";
    const durationDays = Number(req.body.durationDays || req.body.duration || 7);

    if (!CATALOG_KINDS.includes(kind) || !itemId) {
      return res.status(200).json({ status: false, message: "kind and itemId are required" });
    }

    const user = await findUserByPublicId(uniqueId);
    if (!user) {
      return res.status(200).json({ status: false, message: "User not found. Use Unique ID." });
    }

    const item = await loadCatalogItem(kind, itemId);
    if (!item) {
      return res.status(200).json({ status: false, message: "Catalog item not found" });
    }

    const message = await assignCatalogItem({ kind, item, user, durationDays, action });
    return res.status(200).json({
      status: true,
      message,
      user: { uniqueId: user.uniqueId, name: user.name },
    });
  } catch (error) {
    console.error("giftStore.assign", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

exports.userGrants = async (req, res) => {
  try {
    const user = await findUserByPublicId(req.query.uniqueId);
    if (!user) {
      return res.status(200).json({ status: false, message: "User not found" });
    }
    const grants = await GiftStoreGrant.find({ userId: user._id }).populate("asset").sort({ createdAt: -1 });
    return res.status(200).json({ status: true, data: grants });
  } catch (error) {
    console.error("giftStore.userGrants", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};
