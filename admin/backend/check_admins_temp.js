require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const MONGO_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

const adminSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    password: String,
    passwordChangedAt: Date,
  },
  { timestamps: true, versionKey: false, strict: false }
);

const Admin = mongoose.model("Admin", adminSchema);

async function checkAdmins() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB.");

    const admins = await Admin.find({});
    console.log("Found Admins:", admins);
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

checkAdmins();
