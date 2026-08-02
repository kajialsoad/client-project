require("dotenv").config();
const mongoose = require("mongoose");
const config = require("./config");
const User = require("./server/user/user.model");

const mongoUri = process.env.MONGODB_URI || config.MongoDb_Connection_String || "mongodb://127.0.0.1:27017/reyzi";

mongoose
  .connect(mongoUri)
  .then(async () => {
    console.log("Connected to Production DB...");

    const blockedBefore = await User.countDocuments({ isBlock: true });
    console.log(`Currently Blocked Users: ${blockedBefore}`);

    if (blockedBefore === 0) {
      console.log("No blocked users to unblock.");
      process.exit(0);
    }

    const res = await User.updateMany({ isBlock: true }, { $set: { isBlock: false } });
    console.log(`\n✅ SUCCESS: Unblocked ${res.modifiedCount} users!`);

    const blockedAfter = await User.countDocuments({ isBlock: true });
    console.log(`Remaining Blocked Users: ${blockedAfter}`);

    process.exit(0);
  })
  .catch((err) => {
    console.error("DB Error:", err);
    process.exit(1);
  });
