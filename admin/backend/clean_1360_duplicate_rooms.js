const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function clean() {
  try {
    await mongoose.connect(MONGODB_URI);
    const db = mongoose.connection.db;

    const user = await db.collection('users').findOne({ uniqueId: 1360 });
    if (!user) {
      console.log('User 1360 not found');
      process.exit(1);
    }

    const delRes = await db.collection('liveusers').deleteMany({ liveUserId: user._id, audio: false });
    console.log('Deleted duplicate video rooms for 1360:', delRes.deletedCount);

    await db.collection('users').updateOne({ _id: user._id }, { $set: { isBusy: false } });
    console.log('Reset user.isBusy to false for 1360');

    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

clean();
