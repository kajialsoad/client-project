const express = require("express");
const mongoose = require("mongoose");
const app = express();
const path = require("path");
const cors = require("cors");
const fs = require("fs");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

// ── Security Headers ─────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }, // allow images/files to load
  contentSecurityPolicy: false, // managed separately
}));

// ── CORS ──────────────────────────────────────────────────────
app.use(cors({
  origin: [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:5001",
    "https://admin.luplive.com",
    "https://agency.luplive.com",
    "https://host.luplive.com",
    "https://bd.luplive.com",
    "https://reseller.luplive.com",
    "https://coinseller.luplive.com",
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Authorization", "Content-Type", "key"],
  credentials: true,
}));

// ── Rate Limiting (auth endpoints only) ──────────────────────
// Trust Nginx proxy for express-rate-limit
app.set("trust proxy", 1);

app.use(express.json({ limit: "50mb" }));

const config = require("./config");

var logger = require("morgan");
app.use(logger("dev"));

//socket io
const http = require("http");
const server = http.createServer(app);
global.io = require("socket.io")(server);

//import model
const Setting = require("./server/setting/setting.model");

//settingJson
const settingJson = require("./setting");

//Declare global variable
global.settingJSON = settingJson;

//handle global.settingJSON when pm2 restart
async function initializeSettings() {
  try {
    const setting = await Setting.findOne().sort({ createdAt: -1 });
    if (setting) {
      console.log("In setting initialize Settings");
      if (!setting.currency || setting.currency.symbol === "₹" || setting.currency.currencyCode === "INR") {
        setting.currency = {
          name: "USD",
          symbol: "$",
          countryCode: "US",
          currencyCode: "USD",
          isDefault: true,
        };
        await setting.save();
        console.log("Auto-migrated setting currency to USD $ in database.");
      }
      global.settingJSON = setting;
    } else {
      global.settingJSON = settingJson;
    }
  } catch (error) {
    console.error("Failed to initialize settings:", error);
  }
}

module.exports = { initializeSettings };

//Declare the function as a global variable to update the setting.js file
global.updateSettingFile = (settingData) => {
  const settingJSON = JSON.stringify(settingData, null, 2);
  fs.writeFileSync("setting.js", `module.exports = ${settingJSON};`, "utf8");

  global.settingJSON = settingData; // Update global variable
  console.log("Settings file updated.");
};

//route.js
const Route = require("./route");
app.use("/", Route);
app.use("/api", Route);

// Handle preflight OPTIONS requests (after routes)
app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Authorization, Content-Type, key');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.sendStatus(200);
});

//socket.js
require("./socket");

app.use(express.static(path.join(__dirname, "public")));
app.use("/storage", express.static(path.join(__dirname, "storage")));
app.use("/svga", express.static(path.join(__dirname, "svga")));
app.use("/svga", (req, res) => {
  res.status(404).json({ status: false, message: "SVGA file not found" });
});

app.get("/*", function (req, res) {
  res.status(200).sendFile(path.join(__dirname, "public", "index.html"));
});

//mongodb connection
async function startServer() {
  const primaryUri = config?.MongoDb_Connection_String || "mongodb://admin:dbadmin123@127.0.0.1:27017/luplive?authSource=admin";
  try {
    console.log("Connecting to MongoDB:", primaryUri.split("@").pop());
    await mongoose.connect(primaryUri, { serverSelectionTimeoutMS: 25000 });
    console.log("MONGO: successfully connected to db....");
  } catch (err) {
    console.warn("Primary MongoDB connection timed out (" + err.message + "). Connecting to local fallback...");
    try {
      await mongoose.connect("mongodb://admin:dbadmin123@127.0.0.1:27017/luplive?authSource=admin", { serverSelectionTimeoutMS: 5000 });
      console.log("MONGO: successfully connected to local fallback db....");
    } catch (localErr) {
      console.error("Local DB connection also failed:", localErr.message);
    }
  }

  //Initialize settings before starting the server
  await initializeSettings();

  //start the server
  server.listen(config.PORT, () => {
    console.log("Magic happens on port: " + config.PORT);
  });
}

startServer();

//node-cron
const cron = require("node-cron");

//import model
const User = require("./server/user/user.model");
const { processDueLiveSchedules } = require("./server/liveSchedule/liveSchedule.service");

//Schedule a task to update user's daily watch Ads
cron.schedule("0 0 * * *", async () => {
  await User.updateMany(
    {
      "ad.count": { $gt: 0 },
      "ad.date": { $ne: null },
    },
    {
      $set: {
        "ad.count": 0,
        "ad.date": null,
      },
    }
  );
});

cron.schedule("* * * * *", async () => {
  try {
    await processDueLiveSchedules();
  } catch (error) {
    console.error("Scheduled live notification cron error:", error);
  }
});
