const mongoose = require('mongoose');
const config = require('./config');
const Setting = require('./server/setting/setting.model');

async function check() {
  await mongoose.connect(config.MongoDb_Connection_String);
  console.log("Connected to MongoDB.");
  
  const setting = await Setting.findOne().sort({ createdAt: -1 });
  if (!setting) {
    console.log("No settings found.");
  } else {
    console.log("Settings fields:");
    console.log(JSON.stringify(setting.toObject(), null, 2).substring(0, 1500));
    console.log("...");
    console.log("privateKey field type:", typeof setting.privateKey);
    console.log("privateKey content:", setting.privateKey);
  }
  
  await mongoose.disconnect();
}

check().catch(console.error);
