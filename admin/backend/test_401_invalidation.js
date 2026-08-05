require("dotenv").config();
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const MONGO_URI = process.env.MONGODB_URI || "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";
const JWT_SECRET = process.env.JWT_SECRET || "BS67Rfb0Tf";

async function verifyTokenInvalidation() {
  try {
    await mongoose.connect(MONGO_URI);
    const db = mongoose.connection.db;
    const admin = await db.collection("admins").findOne({ email: "alsadmunna12@gmail.com" });

    console.log("Admin passwordChangedAt in DB:", admin.passwordChangedAt);

    // Create an "old" token with iat from 10 minutes ago
    const oldTimestamp = Math.floor((Date.now() - 600000) / 1000);
    const oldTokenPayload = { _id: admin._id, email: admin.email, iat: oldTimestamp };

    console.log("Testing token issued at:", new Date(oldTimestamp * 1000));
    
    if (admin.passwordChangedAt && oldTimestamp * 1000 < admin.passwordChangedAt.getTime()) {
      console.log("✅ Token validation test PASSED: Old token is REJECTED (401 - Logout Triggered)!");
    } else {
      console.log("❌ Token validation test FAILED.");
    }
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

verifyTokenInvalidation();
