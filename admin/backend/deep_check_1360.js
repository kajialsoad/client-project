const mongoose = require('mongoose');
const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function deepCheck() {
  try {
    await mongoose.connect(MONGODB_URI);
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    console.log('=== CHECKING ALL COLLECTIONS FOR ANY 1360 VALUE ===');
    for (const col of collections) {
      const name = col.name;
      // Search for 1360 in any field by doing a regex/equality search if possible or sampling
      const docs = await db.collection(name).find({
        $or: [
          { uniqueId: 1360 },
          { uniqueId: "1360" },
          { username: "1360" },
          { host1UniqueId: 1360 },
          { host2UniqueId: 1360 },
          { code: 1360 },
          { shortId: 1360 },
          { shortCode: 1360 }
        ]
      }).toArray();

      if (docs.length > 0) {
        console.log(`Collection [${name}]: ${docs.length} matches`);
        console.log(JSON.stringify(docs, null, 2));
      }
    }

    // Check user 1360's live rooms specifically
    const user = await db.collection('users').findOne({ uniqueId: 1360 });
    if (user) {
      const liveRooms = await db.collection('liveusers').find({
        $or: [
          { liveUserId: user._id },
          { uniqueId: 1360 }
        ]
      }).toArray();
      console.log('=== USER LIVE / AUDIO ROOMS ===');
      console.log(JSON.stringify(liveRooms, null, 2));
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

deepCheck();
