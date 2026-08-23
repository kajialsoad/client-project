const mongoose = require('mongoose');
const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function checkIntegrity() {
  try {
    await mongoose.connect(MONGODB_URI);
    const db = mongoose.connection.db;

    const user = await db.collection('users').findOne({ uniqueId: 12 });
    console.log('User 12 details:');
    console.log({
      _id: user._id,
      name: user.name,
      uniqueId: user.uniqueId,
      username: user.username,
      enableToLive: user.enableToLive,
      isHost: user.isHost,
      isAgency: user.isAgency,
      isBD: user.isBD,
      isCoinSeller: user.isCoinSeller,
      isVIP: user.isVIP,
      isBlock: user.isBlock,
      isBusy: user.isBusy,
      isOnline: user.isOnline,
      level: user.level,
      avatarFrame: user.avatarFrame,
      avatarFrameImage: user.avatarFrameImage,
      liveJoinSvga: user.liveJoinSvga,
      badges: user.badges,
      tags: user.tags
    });

    // Check badges
    if (user.badges && user.badges.length) {
      for (const b of user.badges) {
        const badgeDoc = await db.collection('badges').findOne({ _id: b.badge });
        console.log(`Badge ${b.badge}:`, badgeDoc ? badgeDoc.name || 'exists' : 'MISSING / INVALID ID');
      }
    }

    // Check tags
    if (user.tags && user.tags.length) {
      for (const t of user.tags) {
        const tagDoc = await db.collection('tags').findOne({ _id: t.tag });
        console.log(`Tag ${t.tag}:`, tagDoc ? tagDoc.name || 'exists' : 'MISSING / INVALID ID');
      }
    }

    // Check avatar frame
    if (user.avatarFrame) {
      const frame = await db.collection('avatarframes').findOne({ _id: user.avatarFrame });
      console.log('Avatar Frame:', frame ? frame.name || 'exists' : 'MISSING / INVALID ID');
    }

    // Check liveusers entries
    const liveRooms = await db.collection('liveusers').find({
      $or: [{ liveUserId: user._id }, { uniqueId: 12 }]
    }).toArray();
    console.log('LiveUser rooms for user 12:', liveRooms.length);
    for (const r of liveRooms) {
      console.log({
        _id: r._id,
        liveUserId: r.liveUserId,
        uniqueId: r.uniqueId,
        username: r.username,
        name: r.name,
        audio: r.audio,
        roomName: r.roomName,
        isActive: r.isActive,
        isHostExists: r.isHostExists,
        channel: r.channel,
        token: r.token ? r.token.substring(0, 30) + '...' : null,
        membersCount: r.members ? r.members.length : 0,
        subHostsCount: r.subHosts ? r.subHosts.length : 0,
        seat: r.seat ? r.seat.map(s => ({ pos: s.position, userId: s.userId, mute: s.mute, lock: s.lock })) : []
      });
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkIntegrity();
