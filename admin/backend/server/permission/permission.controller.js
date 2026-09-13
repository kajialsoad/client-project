const mongoose = require("mongoose");
const { getUserPermissions } = require("./permission.service");

exports.status = async (req, res) => {
  try {
    const userId = req.query.userId || req.body.userId;
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(200).json({
        status: false,
        message: "Valid userId is required",
      });
    }

    const data = await getUserPermissions(userId);
    return res.status(200).json({
      status: true,
      message: "Permission status fetched successfully",
      data,
    });
  } catch (error) {
    return res.status(error.statusCode && error.statusCode >= 500 ? error.statusCode : 200).json({
      status: false,
      message: error.message || "Internal Server Error",
    });
  }
};
