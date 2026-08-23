const mongoose = require('mongoose');
const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function scanAllCollections() {
  try {
    await mongoose.connect(MONGODB_URI);
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();

    console.log('=== SCANNING ALL COLLECTIONS FOR 1360 AND USER ID ===');
    const user = await db.collection('users').findOne({ uniqueId: 1360 });
    const userId = user ? user._id : null;
    console.log('User found:', user ? { _id: user._id, name: user.name, uniqueId: user.uniqueId, username: user.username } : 'None');

    for (const col of collections) {
      const name = col.name;
      const count1360 = await db.collection(name).countDocuments({
        $or: [
          { uniqueId: 1360 },
          { uniqueId: "1360" },
          { username: "1360" },
          { host1UniqueId: 1360 },
          { host2UniqueId: 1360 }
        ]
      });

      let countUserObj = 0;
      if (userId) {
        countUserObj = await db.collection(name).countDocuments({
          $or: [
            { userId: userId },
            { liveUserId: userId },
            { host1Id: userId },
            { host2Id: userId },
            { toUserId: userId },
            { fromUserId: userId },
            { senderId: userId },
            { receiverId: userId }
          ]
        });
      }

      if (count1360 > 0 || countUserObj > 0) {
        console.log(`Collection [${name}]: matching uniqueId/1360=${count1360}, matching userId=${countUserObj}`);
        const sample1360 = await db.collection(name).find({
          $or: [
            { uniqueId: 1360 },
            { uniqueId: "1360" },
            { username: "1360" },
            { host1UniqueId: 1360 },
            { host2UniqueId: 1360 }
          ]
        }).limit(3).toArray();
        if (sample1360.length > 0) {
          console.log(`  Sample 1360 records in ${name}:`, JSON.stringify(sample1360, null, 2));
        }
      }
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

scanAllCollections();
