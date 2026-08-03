const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function checkAllStuckUsers() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;

    // 1. Users with isBusy = true
    const busyUsers = await db.collection('users').find({ isBusy: true }).toArray();
    console.log(`\n1️⃣ Total users with isBusy = true: ${busyUsers.length}`);

    // Check how many of these busy users actually own an active LiveUser room
    const activeRooms = await db.collection('liveusers').find({ isActive: true }).toArray();
    const activeHostUserIds = new Set(activeRooms.map(r => r.liveUserId ? r.liveUserId.toString() : null).filter(Boolean));

    let stuckBusyUsers = [];
    for (const u of busyUsers) {
      if (!activeHostUserIds.has(u._id.toString())) {
        stuckBusyUsers.push({
          _id: u._id,
          name: u.name,
          uniqueId: u.uniqueId,
          identity: u.identity
        });
      }
    }
    console.log(`   👉 Users with isBusy = true WITHOUT an active room: ${stuckBusyUsers.length}`);
    if (stuckBusyUsers.length > 0) {
      console.log('   Sample stuck busy users (up to 10):');
      console.log(stuckBusyUsers.slice(0, 10));
    }

    // 2. Unclosed LiveStreamingHistories
    const openHistories = await db.collection('livestreaminghistories').find({
      $or: [{ endTime: null }, { endTime: "" }, { duration: "00:00:00" }]
    }).toArray();
    console.log(`\n2️⃣ Total unclosed LiveStreamingHistory records: ${openHistories.length}`);

    // Group open histories by userId
    const userHistoryMap = {};
    for (const h of openHistories) {
      if (h.userId) {
        const uid = h.userId.toString();
        userHistoryMap[uid] = (userHistoryMap[uid] || 0) + 1;
      }
    }
    console.log(`   👉 Unique users affected by unclosed histories: ${Object.keys(userHistoryMap).length}`);

    // 3. Inactive LiveUsers rooms in DB (isActive = false or stale)
    const inactiveRooms = await db.collection('liveusers').find({ isActive: false }).toArray();
    console.log(`\n3️⃣ Inactive LiveUser rooms in database: ${inactiveRooms.length}`);

    // 4. Users in members list of inactive rooms or other rooms
    let usersStuckInInactiveRooms = new Set();
    for (const room of inactiveRooms) {
      if (Array.isArray(room.members)) {
        room.members.forEach(m => usersStuckInInactiveRooms.add(m.toString()));
      }
    }
    console.log(`   👉 Unique users stuck in members array of INACTIVE rooms: ${usersStuckInInactiveRooms.size}`);

    process.exit(0);
  } catch (err) {
    console.error('Error checking stuck users:', err);
    process.exit(1);
  }
}

checkAllStuckUsers();
