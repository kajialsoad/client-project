const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function fixSohiraAndDuplicates() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;

    // 1. Find User 1360 (Sohira)
    const user = await db.collection('users').findOne({ uniqueId: 1360 });
    if (!user) {
      console.log('User 1360 not found!');
      process.exit(1);
    }

    console.log('1️⃣ Fixing User 1360 (Sohira) profile...');
    // Update country from "Kafrul" to "Bangladesh" and reset isBusy
    await db.collection('users').updateOne(
      { _id: user._id },
      {
        $set: {
          country: 'Bangladesh',
          isBusy: false,
          isBlock: false
        }
      }
    );
    console.log('   ✅ Country updated to "Bangladesh" and isBusy reset to false');

    // 2. Remove all stale/duplicate liveusers entries for 1360 except valid ones
    console.log('2️⃣ Cleaning up liveusers entries for 1360...');
    const deletedUserRooms = await db.collection('liveusers').deleteMany({
      liveUserId: user._id
    });
    console.log(`   ✅ Deleted ${deletedUserRooms.deletedCount} liveusers documents for 1360`);

    // 3. Clean up all inactive rooms from liveusers database system-wide
    console.log('3️⃣ System-wide cleanup of inactive rooms...');
    const deletedInactive = await db.collection('liveusers').deleteMany({
      $or: [
        { isActive: false },
        { liveUserId: null }
      ]
    });
    console.log(`   ✅ Deleted ${deletedInactive.deletedCount} inactive/broken liveusers documents`);

    console.log('\n✨ Sohira & Database Cleanup Completed Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error during cleanup:', err);
    process.exit(1);
  }
}

fixSohiraAndDuplicates();
