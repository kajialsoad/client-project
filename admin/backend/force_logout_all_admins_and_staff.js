require("dotenv").config();
const mongoose = require("mongoose");

const MONGO_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

async function forceLogoutAll() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB.\n");

    const db = mongoose.connection.db;

    const now = new Date();

    // 1. Force logout all Admins
    const adminRes = await db.collection("admins").updateMany(
      {},
      { $set: { passwordChangedAt: now, updatedAt: now } }
    );
    console.log(`✅ Admins updated (passwordChangedAt set to NOW):`, adminRes);

    // 2. Force logout all Staff (Sub-admins / Staff center)
    const staffRes = await db.collection("staffs").updateMany(
      {},
      { $set: { passwordChangedAt: now, updatedAt: now } }
    );
    console.log(`✅ Staff updated (passwordChangedAt set to NOW):`, staffRes);

    // 3. Force logout all Users with Portal access (sub_admin, bd, agency, coin_seller, etc.)
    const userRes = await db.collection("users").updateMany(
      { portalPasswordChangedAt: { $exists: true } },
      { $set: { portalPasswordChangedAt: now } }
    );
    console.log(`✅ Users updated (portalPasswordChangedAt set to NOW):`, userRes);

    console.log("\n=======================================================");
    console.log("🔒 ALL ACTIVE ADMIN & STAFF SESSIONS HAVE BEEN INVALIDATED!");
    console.log("Anyone currently logged in will be forced to log out.");
    console.log("=======================================================\n");

  } catch (err) {
    console.error("❌ Error forcing logout:", err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

forceLogoutAll();
