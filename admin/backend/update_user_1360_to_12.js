/**
 * Update User 1360 to Short Code 12 and update all Live/Audio rooms
 */
const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function updateUniqueIdTo12() {
  console.log('====================================================');
  console.log('🔄 UPDATING USER 1360 TO SHORT CODE (UNIQUE ID) 12');
  console.log('====================================================\n');

  try {
    await mongoose.connect(MONGODB_URI);
    const db = mongoose.connection.db;

    // 1. Find user 1360
    console.log('1️⃣ Finding user with uniqueId 1360...');
    const user = await db.collection('users').findOne({ uniqueId: 1360 });

    if (!user) {
      console.log('❌ User with uniqueId 1360 not found! Checking if already updated to 12...');
      const user12 = await db.collection('users').findOne({ uniqueId: 12 });
      if (user12) {
        console.log('✅ User already has uniqueId 12:', {
          _id: user12._id,
          name: user12.name,
          uniqueId: user12.uniqueId,
          username: user12.username
        });
      }
      process.exit(0);
    }

    const userId = user._id;
    console.log('   ✅ Found user:');
    console.log(`   ├─ Name: ${user.name}`);
    console.log(`   ├─ User ID (_id): ${userId}`);
    console.log(`   ├─ Current uniqueId: ${user.uniqueId}`);
    console.log(`   ├─ Current username: ${user.username}`);
    console.log(`   ├─ Email: ${user.email}`);
    console.log(`   └─ BD Role: ${user.isBD}\n`);

    // 2. Check if 12 is already taken by someone else
    console.log('2️⃣ Checking if uniqueId 12 is available...');
    const existing12 = await db.collection('users').findOne({ uniqueId: 12, _id: { $ne: userId } });
    if (existing12) {
      console.log(`   ❌ uniqueId 12 is already taken by ${existing12.name} (${existing12._id})`);
      process.exit(1);
    }
    console.log('   ✅ uniqueId 12 is available!\n');

    // 3. Update User document
    console.log('3️⃣ Updating User document (uniqueId: 12, username: "12")...');
    const updateUserData = {
      uniqueId: 12
    };
    if (user.username === '1360' || !user.username) {
      updateUserData.username = '12';
    }

    const userUpdateRes = await db.collection('users').updateOne(
      { _id: userId },
      { $set: updateUserData }
    );
    console.log(`   ✅ User updated: modified ${userUpdateRes.modifiedCount} document(s)\n`);

    // 4. Update LiveUser / Audio Room documents
    console.log('4️⃣ Updating LiveUser / Audio Room documents...');
    const liveUpdateRes = await db.collection('liveusers').updateMany(
      {
        $or: [
          { liveUserId: userId },
          { uniqueId: 1360 }
        ]
      },
      {
        $set: {
          uniqueId: 12,
          username: updateUserData.username || '12'
        }
      }
    );
    console.log(`   ✅ LiveUsers updated: modified ${liveUpdateRes.modifiedCount} document(s)\n`);

    // 5. Update any other collections referencing uniqueId 1360
    console.log('5️⃣ Checking and updating any other collections referencing 1360...');
    const collections = await db.listCollections().toArray();
    for (const col of collections) {
      const name = col.name;
      if (name === 'users' || name === 'liveusers') continue;

      const res = await db.collection(name).updateMany(
        { uniqueId: 1360 },
        { $set: { uniqueId: 12 } }
      );
      if (res.modifiedCount > 0) {
        console.log(`   ├─ Updated ${res.modifiedCount} document(s) in collection [${name}]`);
      }
    }
    console.log('   ✅ Other collections check complete.\n');

    // 6. Verification
    console.log('6️⃣ Verifying changes...');
    const verifiedUser = await db.collection('users').findOne({ _id: userId });
    const verifiedLiveRooms = await db.collection('liveusers').find({ liveUserId: userId }).toArray();

    console.log('====================================================');
    console.log('📊 VERIFICATION SUMMARY');
    console.log('====================================================');
    console.log(`User Name: ${verifiedUser.name}`);
    console.log(`User ID (_id): ${verifiedUser._id}`);
    console.log(`New Unique ID (Short Code): ${verifiedUser.uniqueId} (was 1360)`);
    console.log(`New Username: ${verifiedUser.username}`);
    console.log(`Live Rooms Updated (${verifiedLiveRooms.length} room(s)):`);
    for (const room of verifiedLiveRooms) {
      console.log(`  - Room ID: ${room._id}, Room Name: "${room.roomName}", UniqueId: ${room.uniqueId}, Audio: ${room.audio}`);
    }
    console.log('====================================================\n');
    console.log('🎉 Successfully changed ID 1360 to Short Code 12 and updated all live/audio rooms!\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Error during update:', err);
    process.exit(1);
  }
}

updateUniqueIdTo12();
