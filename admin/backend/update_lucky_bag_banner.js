const mongoose = require("mongoose");
const config = require("./config");
const LuckyBagSetting = require("./server/luckyBagSetting/luckyBagSetting.model");

const run = async () => {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(config.MongoDb_Connection_String);
    console.log("Connected! Checking LuckyBagSetting document...");

    let setting = await LuckyBagSetting.findOne();
    if (!setting) {
      console.log("No LuckyBagSetting document found. Creating a new one...");
      setting = new LuckyBagSetting();
    }

    setting.bannerUrl = "storage/lucky_bag_banner.png";
    await setting.save();
    console.log("Successfully updated bannerUrl to 'storage/lucky_bag_banner.png' in DB settings!");

  } catch (error) {
    console.error("Error updating bannerUrl in DB:", error);
  } finally {
    await mongoose.connection.close();
    console.log("Disconnected from MongoDB.");
  }
};

run();
