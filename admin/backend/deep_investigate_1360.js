const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function deepInvestigate() {
  try {
    await mongoose.connect(MONGODB_URI);
    const db = mongoose.connection.db;

    const user = await db.collection('users').findOne({ uniqueId: 1360 });

    if (!user) {
      console.log('User 1360 not found!');
      process.exit(0);
    }

    console.log('=== USER DETAILS ===');
    console.log({
      _id: user._id,
      name: user.name,
      uniqueId: user.uniqueId,
      identity: user.identity,
      email: user.email,
      ip: user.ip,
      isBlock: user.isBlock,
      gameBlock: user.gameBlock,
      enableToLive: user.enableToLive,
      isOnline: user.isOnline,
      isBusy: user.isBusy,
      isHost: user.isHost,
      channel: user.channel,
      liveStreamingId: user.liveStreamingId,
      lastLogin: user.lastLogin
    });

    const liveUsers = await db.collection('liveusers').find({
      $or: [
        { liveUserId: user._id },
        { userId: user._id },
        { _id: user._id }
      ]
    }).toArray();
    console.log('=== LIVE USER ENTRIES ===');
    console.log(JSON.stringify(liveUsers, null, 2));

    const openHistories = await db.collection('livestreaminghistories').find({
      userId: user._id,
      $or: [{ endTime: null }, { endTime: "" }, { duration: "00:00:00" }]
    }).toArray();
    console.log('=== UNCLOSED HISTORIES COUNT ===', openHistories.length);

    // Check if 1360 is stuck in roomHosts or members of OTHER active rooms
    const inOtherRooms = await db.collection('liveusers').find({
      $and: [
        { liveUserId: { $ne: user._id } },
        {
          $or: [
            { "roomHosts.userId": user._id },
            { members: user._id },
            { "seatCount.userId": user._id }
          ]
        }
      ]
    }).toArray();
    console.log('=== STUCK IN OTHER ROOMS ===');
    console.log(inOtherRooms.map(r => ({ _id: r._id, liveUserId: r.liveUserId, roomName: r.roomName })));

    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

deepInvestigate();
