const Svga = require("./svga.model");
const User = require("../user/user.model");
const Frame = require("../avatarFrame/avatarFrame.model");
const Wallet = require("../wallet/wallet.model");
const Purchase = require("../purchase/purchase.model");
const LiveUser = require("../liveUser/liveUser.model");

const moment = require("moment");

const fs = require("fs");
const { deleteFiles, deleteFile } = require("../../util/deleteFile");

// get all svga
exports.index = async (req, res) => {
  try {
    let data, type;

    if (req.query.type == "svga") {
      data = await Svga.find({ isDelete: false }).sort({ createdAt: -1 });
      type = "svga";
    } else {
      data = await Frame.find({ isDelete: false }).sort({ createdAt: -1 });
      type = "frame";
    }
    data = data.map((item) => ({
      ...item.toObject(),
      type: type,
    }));
    return res.status(200).json({
      status: true,
      message: "Success!!",
      data,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

exports.get = async (req, res) => {
  try {
    const user = await User.findById(req.query.userId);
    if (!user) {
      return res.status(200).json({ status: false, message: "User not found!" });
    }

    // 1) Build the match stage:
    const matchStage = { isDelete: false };

    if (req.query.type === "exclusive") {
      // Only the exclusives this user is allowed to see
      matchStage.exclusive   = true;
      matchStage.exclusiveFor = user._id;
    }
    else if (req.query.type === "svga") {
      // no extra filtering
    }
    else {
      // all other flows => only public frames
      matchStage.exclusive = false;
    }

    // 2) Pick the right Model & purchase list
    let Model, purchase, selectedId;
    if (req.query.type === "svga") {
      Model      = Svga;
      purchase   = await Purchase.findOne({ userId: user._id }).distinct("svga");
      selectedId = user.liveJoinSvga;
    } else {
      Model      = Frame;
      purchase   = await Purchase.findOne({ userId: user._id }).distinct("frame");
      selectedId = user.avatarFrame;
    }

    // 3) Run the aggregation
    const data = await Model.aggregate([
      { $match: matchStage },
      { $addFields: { type: req.query.type } },
      { $addFields: {
          isPurchase: user.isVIP
            ? true
            : { $in: ["$_id", purchase] }
        }
      },
      { $addFields: {
          isSelected: { $eq: ["$_id", selectedId] }
        }
      },
      { $skip:  parseInt(req.query.start || "0", 10) },
      { $limit: parseInt(req.query.limit || "20", 10) }
    ]);

    return res.status(200).json({
      status:  true,
      message: "Success!!",
      data
    });
  }
  catch (error) {
    console.error(error);
    return res.status(500).json({ status: false, error: error.message });
  }
};





//store svga
exports.store = async (req, res) => {
  try {
    if (!req.body.diamond || !req.files) {
      if (req.files) {
        if (req.files?.imageVideo && fs.existsSync(req.files?.imageVideo[0]?.path)) {
          fs.unlinkSync(req.files?.imageVideo[0]?.path);
        }
        if (req.files?.thumbnail && fs.existsSync(req.files?.thumbnail[0]?.path)) {
          fs.unlinkSync(req.files?.thumbnail[0]?.path);
        }
      }
      return res.status(200).json({ status: false, message: "Invalid Details!" });
    }
    let dataObj = {
      image: req.files?.imageVideo[0]?.path,
      thumbnail: req.files?.thumbnail && req.files?.thumbnail[0]?.path,
      diamond: req.body?.diamond,
      name: req.body?.name,
      validity: req.body?.validity,
      validityType: req.body?.validityType,
      validationTag: `${req.body?.validity} ${req.body?.validityType}`,
    };

    let data = await new Svga(dataObj).save();

    return res.status(200).json({
      status: true,
      message: "Success!",
      data: { ...data._doc, type: "svga" },
    });
  } catch (error) {
    console.log(error);
    if (req.files) {
      if (req.files?.imageVideo && fs.existsSync(req.files?.imageVideo[0]?.path)) {
        fs.unlinkSync(req.files?.imageVideo[0]?.path);
      }
      if (req.files?.thumbnail && fs.existsSync(req.files?.thumbnail[0]?.path)) {
        fs.unlinkSync(req.files?.thumbnail[0]?.path);
      }
    }
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

//store multiple svga
exports.frameStore = async (req, res) => {
  try {
    const {
      diamond,
      name,
      validity,
      validityType,
      exclusive = false    // optional flag: true/false or "true"/"false"
    } = req.body;

    // 1) Basic validation
    if (!diamond || !req.files || req.files.length === 0) {
      if (req.files) deleteFiles(req.files);
      return res.status(400).json({
        status: false,
        message: "Invalid details: diamond and at least one file are required."
      });
    }

    // 2) Parse exclusive flag
    const isExclusive = exclusive === true || exclusive === "true";

    // 3) Build documents array
    const docs = req.files.map(file => ({
      image:       file.path,
      diamond:     Number(diamond),
      name,
      validity:    Number(validity),
      validityType,
      validationTag: `${validity} ${validityType}`,
      exclusive:     isExclusive,
      exclusiveFor:  []         // leave empty for now
    }));

    // 4) Insert into Mongo
    let inserted = await Frame.insertMany(docs);

    // 5) Shape response
    inserted = inserted.map(doc => ({
      ...doc.toObject(),
      type: "frame"
    }));

    return res.status(201).json({
      status: true,
      message: "Frames created successfully!",
      data: inserted
    });

  } catch (error) {
    // On error, delete any uploaded files
    if (req.files) deleteFiles(req.files);
    console.error(error);
    return res.status(500).json({
      status: false,
      message: error.message || "Server Error"
    });
  }
};

// update svga or frame (with exclusive support for frames)
exports.update = async (req, res) => {
  try {
    let Model, message;
    const isSvga = req.query?.type === "svga";

    if (isSvga) {
      Model = Svga;
      message = "Svga";
    } else {
      Model = Frame;
      message = "Frame";
    }

    const model = await Model.findById(req.params.Id);
    if (!model) {
      deleteFile(req.file);
      return res
        .status(404)
        .json({ status: false, message: `${message} does not exist!` });
    }

    // 1) handle new uploads (unchanged)
    if (req.files && req.files.imageVideo) {
      if (fs.existsSync(model.image)) fs.unlinkSync(model.image);
      model.image = req.files.imageVideo[0].path;

      if (!isSvga) {
        // update users’ avatarFrameImage when frames change
        await User.updateMany(
          { avatarFrame: model._id },
          { avatarFrameImage: model.image }
        );
      } else if (req.files.thumbnail) {
        if (fs.existsSync(model.thumbnail)) fs.unlinkSync(model.thumbnail);
        model.thumbnail = req.files.thumbnail[0].path;
      }
    }

    // 2) update basic fields
    model.diamond      = req.body.diamond      ?? model.diamond;
    model.name         = req.body.name         ?? model.name;
    model.validity     = req.body.validity     ?? model.validity;
    model.validityType = req.body.validityType ?? model.validityType;
    if (req.body.validity || req.body.validityType) {
      model.validationTag = `${model.validity} ${model.validityType}`;
    }

    // 3) NEW — handle exclusive **for frames only**
    if (!isSvga && req.body.exclusive != null) {
      // note: req.body.exclusive comes in as "true"/"false" or boolean
      const exFlag = req.body.exclusive === "true" || req.body.exclusive === true;
      model.exclusive = exFlag;
      if (!exFlag) {
        // if turning exclusivity off, clear any assigned users
        model.exclusiveFor = [];
      }
    }

    // 4) save & respond
    await model.save();
    return res.status(200).json({
      status: true,
      message: "Success!",
      data: model,
    });

  } catch (error) {
    console.error(error);
    // cleanup on error
    if (req.files) {
      if (req.files.imageVideo && fs.existsSync(req.files.imageVideo[0].path)) {
        fs.unlinkSync(req.files.imageVideo[0].path);
      }
      if (req.files.thumbnail && fs.existsSync(req.files.thumbnail[0].path)) {
        fs.unlinkSync(req.files.thumbnail[0].path);
      }
    }
    return res.status(500).json({
      status: false,
      error: error.message || "Server Error",
    });
  }
};


// delete svga
exports.destroy = async (req, res) => {
  try {
    let Model, type, model, query1, query2, query3, query4;
    if (req.query.type == "svga") {
      console.log("svga :");
      Model = Svga;
      type = "svga";
      model = await Model.findById(req.params.Id);
      query1 = { svga: model?._id };
      query2 = { $pull: { svga: { $in: [model?._id] } } };
      query3 = { liveJoinSvga: model?._id };
      query4 = { liveJoinSvga: null };
    } else {
      Model = Frame;
      type = "frame";
      model = await Model.findById(req.params.Id);
      query1 = { frame: model?._id };
      query2 = { $pull: { frame: { $in: [model?._id] } } };
      query3 = { avatarFrame: model?._id };
      query4 = { avatarFrame: null, avatarFrameImage: "" };
    }
    if (!model) return res.status(200).json({ status: false, message: `${type} does not Exist!` });

    if (fs.existsSync(model.image)) {
      fs.unlinkSync(model.image);
    }
    if (fs.existsSync(model?.thumbnail)) {
      fs.unlinkSync(model.thumbnail);
    }
    Purchase.updateMany(query1, query2);
    User.updateMany(query3, query4, (err, result) => {
      if (err) {
        console.error("error: ", err);
      } else {
        console.log(`Removed frame .`, result);
      }
    });
    model.isDelete = true;
    await model.save();

    return res.status(200).json({ status: true, message: "Success !!" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// purchase the svga
exports.purchase = async (req, res) => {
  try {
    let type, model, query, purchase;

    if (!req.body.userId || !req.body.Id) {
      return res.send({
        status: false,
        message: "OOps ! Invalid details.",
      });
    }

    const user = await User.findById(req.body.userId).populate("level liveJoinSvga avatarFrame");
    if (!user) {
      return res.send({
        status: false,
        message: "User does not found.",
      });
    }

    if (req.query.type == "svga") {
      type = "svga";
      model = await Svga.findById(req.body.Id);
      if (!model) {
        return res.send({
          status: false,
          message: `svga does not exist!!`,
        });
      }

      query = {
        userId: req.body.userId,
        svga: model._id,
      };
    } else {
      type = "frame";
      model = await Frame.findById(req.body.Id);
      if (!model) {
        return res.send({
          status: false,
          message: `${type} does not exist!!`,
        });
      }

      query = {
        userId: req.body.userId,
        frame: model._id,
      };
    }

    purchase = await Purchase.findOne(query);
    if (purchase) {
      return res.send({
        status: false,
        message: `already purchased for ${type}`,
      });
    }

    if (user.diamond < model.diamond) {
      return res.send({
        status: false,
        message: "Your diamond is not enough!!",
      });
    }

    const validDate = moment().add(model?.validity, `${model?.validityType}`);

    purchase = new Purchase();
    purchase.userId = req.body.userId;
    purchase.frame = type == "frame" ? model?._id : null;
    purchase.svga = type == "svga" ? model._id : null;
    purchase.time = validDate.toISOString();
    await purchase.save();

    user.diamond -= model.diamond;
    user.spentCoin += model.diamond;

    const wallet = new Wallet();
    wallet.userId = user._id;
    wallet.diamond = model.diamond;
    wallet.isIncome = false;
    wallet.date = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });

    if (req.query.type == "svga") {
      wallet.svgaId = model._id;
      wallet.type = 9;
    } else {
      wallet.avatarFrameId = model._id;
      wallet.type = 11;
    }

    await Promise.all([user.save(), purchase.save(), wallet.save()]);

    return res.send({
      status: true,
      message: "Success",
      user,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// select svga or frame in user
exports.select = async (req, res) => {
  try {
    console.log("body ===============", req.body);

    let user = await User.findById(req.body?.userId);
    if (!user) {
      deleteFile(req.file);
      return res.status(200).json({ status: false, message: "User does not found!" });
    }

    let model, type, purchase, selectType;
    selectType = req.body.selectType || false;

    if (req.body.type == "svga") {
      type = "svga";
      model = await Svga.findById(req?.body?.Id);
      if (!model) {
        deleteFile(req.file);
        return res.status(200).json({ status: false, message: `Svga does not found!` });
      }

      if (user.isVIP) {
        if (selectType === true) {
          user.liveJoinSvga = model._id;
          await user.save();
        } else if (selectType === false) {
          user.liveJoinSvga = null;
          await user.save();
        }
      } else {
        purchase = await Purchase.findOne({ userId: req.body?.userId, svga: model._id });
        if (purchase) {
          if (selectType === true) {
            user.liveJoinSvga = model._id;
            await user.save();
          } else if (selectType === false) {
            user.liveJoinSvga = null;
            await user.save();
          }
        } else {
          return res.status(200).json({
            status: false,
            message: `First purchase the svga frame!`,
          });
        }
      }
    } else {
      type = "frame";
      model = await Frame.findById(req.body?.Id);
      if (!model) {
        deleteFile(req.file);
        return res.status(200).json({ status: false, message: `Frame does not Exist!` });
      }

      if (user.isVIP) {
        if (selectType === true) {
          user.avatarFrame = model._id;
          user.avatarFrameImage = model.image;
          await user.save();
        } else if (selectType === false) {
          user.avatarFrame = null;
          user.avatarFrameImage = "";
          await user.save();
        }
      } else {
        purchase = await Purchase.findOne({ userId: req.body?.userId, frame: model._id });
        if (purchase) {
          if (selectType === true) {
            user.avatarFrame = model._id;
            user.avatarFrameImage = model.image;
            await user.save();
          } else if (selectType === false) {
            user.avatarFrame = null;
            user.avatarFrameImage = "";
            await user.save();
          }
        } else {
          deleteFile(req.file);
          return res.status(200).json({
            status: false,
            message: `First purchase the frame!`,
          });
        }
      }
    }

    user = await User.findById(req.body?.userId).populate("level liveJoinSvga avatarFrame");

    res.status(200).json({ status: true, message: "Success", user });

    const liveUser = await LiveUser.findOne({ liveUserId: user._id, audio: true });
    if (liveUser) {
      liveUser.avatarFrameImage = user?.avatarFrameImage;
      await liveUser.save();
    }
  } catch (error) {
    console.log(error);
    deleteFile(req.file);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};


const mongoose = require("mongoose");

exports.getUserPurchases = async (req, res) => {
  try {
    const uniqueId = req.query.uniqueId;

    if (!uniqueId) {
      return res.status(400).json({ status: false, message: "uniqueId is required!" });
    }

    // Find user by uniqueId (NOT _id)
    const user = await User.findOne({ uniqueId });
    if (!user) {
      return res.status(404).json({ status: false, message: "User not found!" });
    }

    // Use user's _id to find purchases
    const purchases = await Purchase.find({ userId: user._id })
      .populate("svga")
      .populate("frame")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: true,
      message: "User purchases fetched successfully!",
      data: purchases,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: false,
      error: error.message || "Server Error",
    });
  }
};
// Assign a frame as exclusive to one user (by uniqueId)
// controllers/SvgaController.js

// controllers/SvgaController.js

exports.assignFrameExclusive = async (req, res) => {
  try {
    // 1) frameId in the URL, uniqueId/action in the body
    const frameId = req.params.Id;
    const { uniqueId, action = "add" } = req.body; // action: "add" | "remove" | "clear"

    // 2) Validate frameId
    if (!frameId) {
      return res
        .status(200)
        .json({ status: false, message: "frameId (URL param) is required" });
    }

    // 3) Load the frame
    const frame = await Frame.findById(frameId);
    if (!frame) {
      return res
        .status(200)
        .json({ status: false, message: "Frame not found" });
    }

    // 4) For add/remove we need a user; skip for clear
    let user = null;
    if (action !== "clear") {
      if (!uniqueId) {
        return res
          .status(200)
          .json({ status: false, message: "uniqueId is required" });
      }
      user = await User.findOne({ uniqueId });
      if (!user) {
        return res
          .status(200)
          .json({ status: false, message: "User not found" });
      }
    }

    // ─── clear EVERY exclusive user ───────────────────────────
    if (action === "clear") {
      frame.exclusiveFor = [];
      frame.exclusive    = false;
      await frame.save();

      // Return the user *without* any assignedFrame
      const clearedUser = await User.findOne({ uniqueId }).lean();
      clearedUser.assignedFrame = null;
      return res.json({
        status:  true,
        message: "All exclusive users cleared",
        user:    clearedUser,
      });
    }

    // ─── remove ONE user ─────────────────────────────────────
    if (action === "remove") {
      frame.exclusiveFor = frame.exclusiveFor.filter(
        (id) => id.toString() !== user._id.toString()
      );
      if (frame.exclusiveFor.length === 0) {
        frame.exclusive = false;
      }
      await frame.save();
    }
    // ─── add ONE user ────────────────────────────────────────
    else {
      const already = frame.exclusiveFor.some(
        (id) => id.toString() === user._id.toString()
      );
      if (!already) {
        frame.exclusiveFor.push(user._id);
      }
      frame.exclusive = true;
      await frame.save();
    }

    // 5) Build the updated user object with a fresh `assignedFrame`
    const updatedUser = await User.findOne({ uniqueId }).lean();

    // Look up the one exclusive frame for that user, if any:
    const assignedFrame = await Frame.findOne(
      { exclusive: true, exclusiveFor: updatedUser._id },
      { _id: 1, name: 1, image: 1, diamond: 1, validationTag: 1 }
    ).lean();

    updatedUser.assignedFrame = assignedFrame || null;

    // 6) Return the updated user
    return res.json({
      status:  true,
      message: action === "remove" ? "Exclusive removed" : "Success",
      user:    updatedUser,
    });
  } catch (err) {
    console.error("assignFrameExclusive error:", err);
    return res.status(500).json({
      status: false,
      error:  err.message || "Server Error",
    });
  }
};

