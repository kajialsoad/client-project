const mongoose = require("mongoose");
const { getStealthStatus, updateStealthSettings } = require("./stealth.service");

const fail = (res, error) =>
  res.status(error.statusCode && error.statusCode >= 500 ? error.statusCode : 200).json({
    status: false,
    message: error.message || "Internal Server Error",
  });

exports.status = async (req, res) => {
  try {
    const userId = req.query.userId || req.body.userId;
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }
    const data = await getStealthStatus(userId);
    return res.status(200).json({ status: true, message: data.message, data });
  } catch (error) {
    return fail(res, error);
  }
};

exports.update = async (req, res) => {
  try {
    const userId = req.body.userId || req.query.userId;
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(200).json({ status: false, message: "Valid userId is required" });
    }
    const data = await updateStealthSettings(userId, {
      isStealth: req.body.isStealth,
      hideWallet: req.body.hideWallet,
    });
    return res.status(200).json({ status: true, message: data.message, data });
  } catch (error) {
    return fail(res, error);
  }
};
