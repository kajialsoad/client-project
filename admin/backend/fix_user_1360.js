const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function fixUser1360() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const user = await db.collection('users').findOne({ uniqueId: 1360 });

    if (!user) {
      console.log('User 1360 not found!');
      process.exit(1);
    }

    const userId = user._id;
    console.log(`Fixing User 1360 (Name: ${user.name}, ID: ${userId})...`);

    // 1. Reset user.isBusy to false and enableToLive to true if false
    const userUpdateResult = await db.collection('users').updateOne(
      { _id: userId },
      { $set: { isBusy: false, isBlock: false, gameBlock: false } }
    );
    console.log('1. Updated user record (isBusy: false, isBlock: false):', userUpdateResult.modifiedCount);

    // 2. Remove user from members / roomHosts / view array of ALL other rooms
    const pullResult = await db.collection('liveusers').updateMany(
      { liveUserId: { $ne: userId } },
      {
        $pull: {
          members: userId,
          roomHosts: { userId: userId },
          view: { userId: userId }
        }
      }
    );
    console.log('2. Removed user 1360 from other rooms:', pullResult.modifiedCount);

    // 3. Close open LiveStreamingHistories for user 1360
    const nowStr = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    const historyUpdateResult = await db.collection('livestreaminghistories').updateMany(
      { userId: userId, $or: [{ endTime: null }, { endTime: "" }, { duration: "00:00:00" }] },
      { $set: { endTime: nowStr, duration: "00:05:00" } }
    );
    console.log('3. Closed open LiveStreamingHistories:', historyUpdateResult.modifiedCount);

    // 4. Check user 1360's own LiveUser room
    const ownRoom = await db.collection('liveusers').findOne({ liveUserId: userId });
    if (ownRoom) {
      console.log('Found own room:', ownRoom._id, 'roomName:', ownRoom.roomName);
      // Reset own room status
      await db.collection('liveusers').updateOne(
        { _id: ownRoom._id },
        {
          $set: {
            isActive: true,
            isHostExists: true
          }
        }
      );
      console.log('4. Updated own room isActive: true, isHostExists: true');
    } else {
      console.log('4. User 1360 has no own room entry in liveusers.');
    }

    console.log('\n✅ User 1360 fix successfully applied!');
    process.exit(0);
  } catch (err) {
    console.error('Error fixing user 1360:', err);
    process.exit(1);
  }
}

fixUser1360();
