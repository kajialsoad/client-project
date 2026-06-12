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
    const obj = setting.toObject();
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string') {
        if (value.startsWith('P') || value.includes('\u0000') || value.includes('\uFFFD') || /[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(value)) {
          console.log(`Field '${key}' starts with P or has control/binary chars:`);
          console.log(`Value length: ${value.length}`);
          console.log(`First 100 chars:`, JSON.stringify(value.substring(0, 100)));
        }
      } else if (typeof value === 'object' && value !== null) {
        console.log(`Field '${key}' is object:`, JSON.stringify(value).substring(0, 200));
      }
    }
  }
  
  await mongoose.disconnect();
}

check().catch(console.error);
