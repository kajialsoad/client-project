/**
 * Set unique portal passwords for each QA demo account (880001–880009).
 */
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./server/user/user.model");

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

const PASSWORDS = {
  880001: "User880001@Qa",
  880002: "Host880002@Qa",
  880003: "Agency880003@Qa",
  880004: "Bd880004@Qa",
  880005: "Sub880005@Qa",
  880006: "Cm880006@Qa",
  880007: "Dsl880007@Qa",
  880008: "Cs880008@Qa",
  880009: "Gift880009@Qa",
};

(async () => {
  await mongoose.connect(MONGODB_URI);
  for (const [uid, password] of Object.entries(PASSWORDS)) {
    const hash = await bcrypt.hash(password, 10);
    const res = await User.updateOne(
      { uniqueId: Number(uid) },
      {
        $set: {
          portalPassword: hash,
          portalPasswordChangedAt: new Date(),
        },
      }
    );
    console.log(
      uid,
      password,
      res.matchedCount ? "OK" : "MISSING"
    );
  }
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
