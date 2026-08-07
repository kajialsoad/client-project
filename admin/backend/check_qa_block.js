const mongoose = require("mongoose");
const User = require("./server/user/user.model");

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

const IDS = [880001, 880002, 880003, 880004, 880005, 880006, 880007, 880008, 880009];

(async () => {
  await mongoose.connect(MONGODB_URI);
  const users = await User.find({ uniqueId: { $in: IDS } })
    .select("uniqueId name isBlock gameBlock updatedAt")
    .lean();
  console.log("QA accounts:");
  for (const u of users) {
    console.log(
      u.uniqueId,
      u.name,
      "isBlock=",
      u.isBlock,
      "gameBlock=",
      u.gameBlock
    );
  }

  const blocked = await User.find({ isBlock: true })
    .sort({ updatedAt: -1 })
    .limit(20)
    .select("uniqueId name isBlock updatedAt")
    .lean();
  console.log("\nRecent blocked users:");
  for (const u of blocked) {
    console.log(u.uniqueId, u.name, u.updatedAt);
  }

  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
