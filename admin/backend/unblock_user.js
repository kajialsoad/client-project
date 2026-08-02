require("dotenv").config();
const mongoose = require("mongoose");
const config = require("./config");
const User = require("./server/user/user.model");

const queryArg = process.argv[2];

if (!queryArg) {
  console.log("Usage: node unblock_user.js <uniqueId_or_userId>");
  process.exit(1);
}

const mongoUri = process.env.MONGODB_URI || config.MongoDb_Connection_String || "mongodb://127.0.0.1:27017/reyzi";

mongoose
  .connect(mongoUri)
  .then(async () => {
    console.log("Connected to DB...");

    let query = {};
    if (mongoose.isValidObjectId(queryArg)) {
      query = { _id: queryArg };
    } else if (!isNaN(queryArg)) {
      query = { uniqueId: Number(queryArg) };
    } else {
      query = { username: queryArg };
    }

    const user = await User.findOne(query);
    if (!user) {
      console.log(`User not found with query:`, query);
      process.exit(1);
    }

    console.log(`Found User: Name: ${user.name}, ID: ${user.uniqueId}, Currently Blocked: ${user.isBlock}`);

    user.isBlock = false;
    await user.save();

    console.log(`✅ SUCCESS: User ${user.name} (ID: ${user.uniqueId}) has been UNBLOCKED!`);
    process.exit(0);
  })
  .catch((err) => {
    console.error("DB Connection Error:", err);
    process.exit(1);
  });
