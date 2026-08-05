require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const MONGO_URI =
  process.env.MONGODB_URI ||
  "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin";

const NEW_EMAIL = "alsadmunna12@gmail.com";
const NEW_PASSWORD = "LupAdmin@2026#Secure!"; // New strong password

async function runUpdate() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB.\n");

    const db = mongoose.connection.db;

    // List all collections and search for rkariful9@gmail.com
    const collections = await db.listCollections().toArray();
    console.log(`Checking ${collections.length} collections for existing references...\n`);

    for (const colInfo of collections) {
      const colName = colInfo.name;
      const collection = db.collection(colName);
      const docs = await collection.find({
        $or: [
          { email: "rkariful9@gmail.com" },
          { email: /rofiqul/i },
          { username: /rofiqul/i }
        ]
      }).toArray();

      if (docs.length > 0) {
        console.log(`Found ${docs.length} matching document(s) in collection '${colName}':`);
        console.log(docs);
      }
    }

    // Now update Admin collection specifically
    const adminCollection = db.collection("admins");
    const hashedPassword = await bcrypt.hash(NEW_PASSWORD, 10);

    const updateResult = await adminCollection.updateMany(
      {
        $or: [
          { email: "rkariful9@gmail.com" },
          { email: /rofiqul/i },
          { name: "Admin" }
        ]
      },
      {
        $set: {
          email: NEW_EMAIL,
          password: hashedPassword,
          passwordChangedAt: new Date(),
          updatedAt: new Date()
        }
      }
    );

    console.log("\nUpdate result on 'admins' collection:", updateResult);

    // Verify updated admin
    const updatedAdmins = await adminCollection.find({}).toArray();
    console.log("\nCurrent Admin collection state:");
    updatedAdmins.forEach(a => {
      console.log(` - Name: ${a.name}, Email: ${a.email}, UpdatedAt: ${a.updatedAt}`);
    });

    console.log("\n==============================================");
    console.log("✅ Main Admin credentials successfully updated!");
    console.log(`📧 New Email: ${NEW_EMAIL}`);
    console.log(`🔑 New Password: ${NEW_PASSWORD}`);
    console.log("==============================================\n");

  } catch (err) {
    console.error("❌ Error updating admin credentials:", err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

runUpdate();
