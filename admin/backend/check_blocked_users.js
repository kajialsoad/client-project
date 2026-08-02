require("dotenv").config();
const mongoose = require("mongoose");
const config = require("./config");
const User = require("./server/user/user.model");

const mongoUri = process.env.MONGODB_URI || config.MongoDb_Connection_String || "mongodb://127.0.0.1:27017/reyzi";

mongoose
  .connect(mongoUri)
  .then(async () => {
    console.log("Connected to Production DB...");

    const totalUsers = await User.countDocuments();
    const blockedUsersCount = await User.countDocuments({ isBlock: true });
    const activeUsersCount = await User.countDocuments({ isBlock: false });

    console.log(`\n=================== BLOCKED USERS AUDIT ===================`);
    console.log(`Total Users in DB    : ${totalUsers}`);
    console.log(`Blocked Users (true) : ${blockedUsersCount}`);
    console.log(`Active Users (false) : ${activeUsersCount}`);

    const blockedList = await User.find({ isBlock: true })
      .select("name uniqueId email role roleType isBlock createdAt updatedAt")
      .limit(20)
      .lean();

    console.log(`\nSample Blocked Users (up to 20):`);
    console.log(JSON.stringify(blockedList, null, 2));

    process.exit(0);
  })
  .catch((err) => {
    console.error("DB Error:", err);
    process.exit(1);
  });
