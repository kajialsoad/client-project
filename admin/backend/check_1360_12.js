const mongoose = require('mongoose');
const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function run() {
  try {
    await mongoose.connect(MONGODB_URI);
    const db = mongoose.connection.db;
    
    const u12 = await db.collection('users').findOne({ uniqueId: 12 });
    console.log('User with uniqueId 12:', u12 ? { _id: u12._id, name: u12.name, uniqueId: u12.uniqueId, username: u12.username } : 'NOT FOUND');
    
    const shortUsers = await db.collection('users').find({ uniqueId: { $lt: 1000 } }).toArray();
    console.log('Users with uniqueId < 1000:', shortUsers.map(u => ({ _id: u._id, name: u.name, uniqueId: u.uniqueId, username: u.username })));

    const u1360 = await db.collection('users').findOne({ uniqueId: 1360 });
    console.log('User 1360:', u1360 ? { _id: u1360._id, name: u1360.name, uniqueId: u1360.uniqueId, username: u1360.username, email: u1360.email, identity: u1360.identity } : 'NOT FOUND');

    const live1360 = await db.collection('liveusers').find({ uniqueId: 1360 }).toArray();
    console.log('LiveUser with uniqueId 1360:', live1360.map(l => ({ _id: l._id, liveUserId: l.liveUserId, uniqueId: l.uniqueId, username: l.username, roomName: l.roomName, audio: l.audio })));

    const liveByUser = await db.collection('liveusers').find({ liveUserId: u1360._id }).toArray();
    console.log('LiveUser with liveUserId of 1360:', liveByUser.map(l => ({ _id: l._id, liveUserId: l.liveUserId, uniqueId: l.uniqueId, username: l.username, roomName: l.roomName, audio: l.audio })));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

run();
