/**
 * ============================================================
 *  Admin Password Reset Script — LupLive
 *  Run: node resetAdminPassword.js
 * ============================================================
 */

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ── Config ────────────────────────────────────────────────
const MONGO_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

// ✅ নতুন Strong Password — চাইলে নিচে পরিবর্তন করুন
const NEW_PASSWORD = "LupAdmin@2024#Secure!";

// ── Admin Schema (minimal) ────────────────────────────────
const adminSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    password: String,
    passwordChangedAt: Date,
  },
  { timestamps: true, versionKey: false }
);

const Admin = mongoose.model("Admin", adminSchema);

// ── Main ──────────────────────────────────────────────────
async function resetPassword() {
  try {
    console.log("\n🔄 MongoDB এ সংযুক্ত হচ্ছে...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB সংযুক্ত হয়েছে!\n");

    // সব Admin দেখাও
    const admins = await Admin.find({}, "name email");
    if (admins.length === 0) {
      console.log("❌ কোনো Admin পাওয়া যায়নি!");
      process.exit(1);
    }

    console.log("📋 বিদ্যমান Admin অ্যাকাউন্ট:");
    admins.forEach((a, i) => {
      console.log(`   ${i + 1}. ${a.name || "N/A"} — ${a.email}`);
    });

    // প্রথম Admin এর password রিসেট করো
    const admin = admins[0];

    const hashedPassword = await bcrypt.hash(NEW_PASSWORD, 10);

    await Admin.updateOne(
      { _id: admin._id },
      {
        $set: {
          password: hashedPassword,
          passwordChangedAt: new Date(Date.now() - 1000),
        },
      }
    );

    console.log("\n✅ Password সফলভাবে রিসেট হয়েছে!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`   Admin Email : ${admin.email}`);
    console.log(`   নতুন Password: ${NEW_PASSWORD}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(
      "\n⚠️  এই password দিয়ে Login করার পর Profile থেকে পরিবর্তন করুন!\n"
    );
  } catch (err) {
    console.error("❌ Error:", err.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 MongoDB সংযোগ বন্ধ হয়েছে।");
    process.exit(0);
  }
}

resetPassword();
