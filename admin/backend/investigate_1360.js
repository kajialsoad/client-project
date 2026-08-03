const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function investigate() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const user = await db.collection('users').findOne({ uniqueId: 1360 });

    if (!user) {
      console.log('User 1360 not found!');
      process.exit(0);
    }

    console.log('=== USER DETAILS (1360) ===');
    console.log(JSON.stringify(user, null, 2));

    // Check LiveUsers
    const liveUsers = await db.collection('liveusers').find({
      $or: [
        { liveUserId: user._id },
        { userId: user._id },
        { _id: user._id }
      ]
    }).toArray();
    console.log('=== LIVE USER ENTRIES FOR 1360 ===');
    console.log(JSON.stringify(liveUsers, null, 2));

    // Check all LiveUsers currently active
    const allLive = await db.collection('liveusers').find().toArray();
    console.log(`Total LiveUsers in DB: ${allLive.length}`);
    for (const l of allLive) {
      console.log(`LiveUser ID: ${l._id}, liveUserId: ${l.liveUserId}, name: ${l.name}, audio: ${l.audio}, roomName: ${l.roomName}`);
    }

    // Check Blocks
    const blocks = await db.collection('blocks').find({
      $or: [
        { userId: user._id },
        { blockUserId: user._id }
      ]
    }).toArray();
    console.log('=== BLOCKS INVOLVING 1360 ===');
    console.log(JSON.stringify(blocks, null, 2));

    // Check all collections for 1360
    const cols = await db.listCollections().toArray();
    for (const col of cols) {
      const name = col.name;
      const found = await db.collection(name).find({
        $or: [
          { userId: user._id },
          { liveUserId: user._id },
          { uniqueId: 1360 }
        ]
      }).toArray();
      if (found.length > 0 && !['users', 'liveusers', 'blocks'].includes(name)) {
        console.log(`=== Collection: ${name} ===`);
        console.log(JSON.stringify(found, null, 2));
      }
    }

    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

investigate();
