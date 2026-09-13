const mongoose = require("mongoose");
const { getHostHub } = require("./hostCenter.service");

exports.hub = async (req, res) => {
  try {
    const userId = req.query.userId || req.body.userId;
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(200).json({
        status: false,
        message: "Valid host userId is required",
      });
    }

    const data = await getHostHub(userId);
    return res.status(200).json({
      status: true,
      message: "Host center hub fetched successfully",
      data,
    });
  } catch (error) {
    return res.status(error.statusCode && error.statusCode >= 500 ? error.statusCode : 200).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};
