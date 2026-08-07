const mongoose = require("mongoose");
const User = require("./server/user/user.model");

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

(async () => {
  await mongoose.connect(MONGODB_URI);
  const before = await User.find({ isBlock: true })
    .select("uniqueId name")
    .lean();
  console.log("Before unblock:", before.length);
  for (const u of before) console.log(" -", u.uniqueId, u.name);

  const res = await User.updateMany(
    { isBlock: true },
    { $set: { isBlock: false, gameBlock: false } }
  );
  console.log("modified:", res.modifiedCount);

  const after = await User.countDocuments({ isBlock: true });
  console.log("Still blocked:", after);
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
