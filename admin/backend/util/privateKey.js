const admin = require("firebase-admin");
const { initializeSettings } = require("../index");

const initFirebase = async () => {
  try {
    await initializeSettings();
    admin.initializeApp({
      credential: admin.credential.cert(settingJSON.privateKey),
    });
    console.log("Firebase Admin SDK initialized successfully");
    return admin;
  } catch (error) {
    console.warn("Firebase Admin SDK not initialized (missing local privateKey):", error.message);
    return null;
  }
};

module.exports = initFirebase();
