const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function globalCleanupAudioAndVideo() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;

    console.log('🧹 Starting Global Cleanup for Audio & Video Live Sessions...\n');

    // 1. Find all active LiveUser rooms
    const activeRooms = await db.collection('liveusers').find({ isActive: true }).toArray();
    const activeHostUserIds = new Set(activeRooms.map(r => r.liveUserId ? r.liveUserId.toString() : null).filter(Boolean));

    console.log(`1️⃣ Total Active Live Rooms (Audio & Video): ${activeRooms.length}`);

    // 2. Reset isBusy = false for all users NOT in an active room
    const busyUsers = await db.collection('users').find({ isBusy: true }).toArray();
    let resetCount = 0;
    for (const u of busyUsers) {
      if (!activeHostUserIds.has(u._id.toString())) {
        await db.collection('users').updateOne(
          { _id: u._id },
          { $set: { isBusy: false } }
        );
        resetCount++;
      }
    }
    console.log(`   ✅ Reset isBusy: false for ${resetCount} stuck users`);

    // 3. Delete duplicate or inactive non-audio (video) rooms
    const inactiveVideoRoomsDel = await db.collection('liveusers').deleteMany({
      audio: false,
      isActive: false
    });
    console.log(`2️⃣ Deleted inactive Video rooms: ${inactiveVideoRoomsDel.deletedCount}`);

    // 4. Pull stuck users from members/roomHosts of inactive or ended rooms
    const inactiveRoomIds = (await db.collection('liveusers').find({ isActive: false }).toArray()).map(r => r._id);
    const pullStuckMembers = await db.collection('liveusers').updateMany(
      { _id: { $in: inactiveRoomIds } },
      {
        $set: {
          members: [],
          roomHosts: [],
          view: []
        }
      }
    );
    console.log(`3️⃣ Cleared members/hosts from inactive rooms: ${pullStuckMembers.modifiedCount}`);

    // 5. Close all unclosed LiveStreamingHistory entries (Audio & Video)
    const nowStr = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    const historyUpdateResult = await db.collection('livestreaminghistories').updateMany(
      { $or: [{ endTime: null }, { endTime: "" }, { duration: "00:00:00" }] },
      { $set: { endTime: nowStr, duration: "00:10:00" } }
    );
    console.log(`4️⃣ Closed open LiveStreamingHistory records (Audio & Video): ${historyUpdateResult.modifiedCount}`);

    console.log('\n✨ Global Audio & Video Database Cleanup Completed Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error during global cleanup:', err);
    process.exit(1);
  }
}

globalCleanupAudioAndVideo();
