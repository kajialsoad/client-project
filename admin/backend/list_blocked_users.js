const mongoose = require("mongoose");
const User = require("./server/user/user.model");

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

(async () => {
  await mongoose.connect(MONGODB_URI);

  const blockedCount = await User.countDocuments({ isBlock: true });
  const gameBlockCount = await User.countDocuments({ gameBlock: true });
  const total = await User.countDocuments({});

  console.log("total users:", total);
  console.log("isBlock=true:", blockedCount);
  console.log("gameBlock=true:", gameBlockCount);

  const list = await User.find({ isBlock: true })
    .sort({ updatedAt: -1 })
    .limit(50)
    .select("uniqueId name isBlock gameBlock isDemo updatedAt lastLogin")
    .lean();

  console.log("\n--- blocked list (up to 50) ---");
  for (const u of list) {
    console.log(
      String(u.uniqueId),
      "|",
      u.name,
      "| demo=",
      !!u.isDemo,
      "| updated=",
      u.updatedAt
    );
  }

  // QA accounts status
  const qa = await User.find({
    uniqueId: {
      $in: [880001, 880002, 880003, 880004, 880005, 880006, 880007, 880008, 880009],
    },
  })
    .select("uniqueId name isBlock identity")
    .lean();
  console.log("\n--- QA ---");
  for (const u of qa) {
    console.log(u.uniqueId, u.isBlock, u.identity);
  }

  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
