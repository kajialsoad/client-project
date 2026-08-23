const mongoose = require('mongoose');
const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function diagnoseUser12() {
  try {
    await mongoose.connect(MONGODB_URI);
    const db = mongoose.connection.db;

    const user = await db.collection('users').findOne({ uniqueId: 12 });
    if (!user) {
      console.log('User 12 not found!');
      process.exit(1);
    }

    const userId = user._id;
    console.log('=== 1. USER OBJECT ===');
    console.log(JSON.stringify(user, null, 2));

    console.log('=== 2. LIVEUSERS FOR THIS USER ===');
    const liveUsers = await db.collection('liveusers').find({
      $or: [
        { liveUserId: userId },
        { uniqueId: 12 }
      ]
    }).toArray();
    console.log(JSON.stringify(liveUsers, null, 2));

    console.log('=== 3. CHECK IF IN SEATS OR SUBHOSTS OR MEMBERS OF OTHER ROOMS ===');
    const otherRooms = await db.collection('liveusers').find({
      liveUserId: { $ne: userId },
      $or: [
        { "seat.userId": userId },
        { subHosts: userId },
        { members: userId },
        { "view.userId": userId },
        { "blockedUsers.blockedUserId": userId }
      ]
    }).toArray();
    console.log('Found in other rooms:', otherRooms.length);
    if (otherRooms.length > 0) {
      console.log(JSON.stringify(otherRooms.map(r => ({ _id: r._id, liveUserId: r.liveUserId, roomName: r.roomName })), null, 2));
    }

    console.log('=== 4. BLOCKS ===');
    const blocks = await db.collection('blocks').find({
      $or: [{ userId: userId }, { blockUserId: userId }]
    }).toArray();
    console.log('Blocks count:', blocks.length, blocks);

    console.log('=== 5. OPEN LIVESTREAMING HISTORIES ===');
    const histories = await db.collection('livestreaminghistories').find({
      userId: userId
    }).sort({ createdAt: -1 }).limit(10).toArray();
    console.log('Recent histories count:', histories.length);
    console.log(JSON.stringify(histories, null, 2));

    console.log('=== 6. HOST RECORD ===');
    const hostRec = await db.collection('hosts').find({
      $or: [{ userId: userId }, { uniqueId: 12 }]
    }).toArray();
    console.log('Host record:', hostRec);

    console.log('=== 7. HOST REQUESTS ===');
    const hostRequests = await db.collection('hostrequests').find({
      $or: [{ userId: userId }, { uniqueId: 12 }]
    }).toArray();
    console.log('Host requests:', hostRequests);

    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

diagnoseUser12();
