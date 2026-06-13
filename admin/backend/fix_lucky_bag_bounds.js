const mongoose = require("mongoose");
const config = require("./config");
const LuckyBagSetting = require("./server/luckyBagSetting/luckyBagSetting.model");

const run = async () => {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(config.MongoDb_Connection_String);

    let setting = await LuckyBagSetting.findOne();
    if (!setting) {
      console.log("No LuckyBagSetting found. Creating a new one with defaults...");
      setting = new LuckyBagSetting();
    }

    const slabs = (setting.coinSlabs && setting.coinSlabs.length)
      ? setting.coinSlabs
      : [10000, 300000, 600000, 1500000, 3000000];

    const minSlab = Math.min(...slabs);
    const maxSlab = Math.max(...slabs);

    // Make sure the create bounds always cover the configured coin slabs.
    setting.minCoins = Math.min(setting.minCoins || minSlab, minSlab, 100);
    setting.maxCoins = Math.max(setting.maxCoins || maxSlab, maxSlab);

    await setting.save();
    console.log("Updated LuckyBagSetting bounds:", {
      minCoins: setting.minCoins,
      maxCoins: setting.maxCoins,
      coinSlabs: setting.coinSlabs,
      minCoinsForBroadcast: setting.minCoinsForBroadcast,
    });
  } catch (error) {
    console.error("Error updating LuckyBag bounds:", error);
  } finally {
    await mongoose.connection.close();
    console.log("Disconnected from MongoDB.");
  }
};

run();
