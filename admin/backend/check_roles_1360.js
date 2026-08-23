const mongoose = require('mongoose');
const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

async function checkAllUserRoles() {
  try {
    await mongoose.connect(MONGODB_URI);
    const db = mongoose.connection.db;
    const user1360 = await db.collection('users').findOne({ uniqueId: 1360 });
    const userId = user1360._id;

    console.log('User 1360:', {
      _id: userId,
      name: user1360.name,
      uniqueId: user1360.uniqueId,
      username: user1360.username,
      isBD: user1360.isBD,
      isAgency: user1360.isAgency,
      isHost: user1360.isHost,
      isCoinSeller: user1360.isCoinSeller,
      isReseller: user1360.isReseller,
      isCountryManager: user1360.isCountryManager,
      isSubAdmin: user1360.isSubAdmin,
      bdLoginString: user1360.bdLoginString
    });

    const collections = [
      'agencies', 'coinsellers', 'hosts', 'bds', 'resellers',
      'subadmins', 'countrymanagers', 'managementaccounts', 'staffs',
      'liveusers', 'livestreaminghistories'
    ];

    for (const c of collections) {
      try {
        const docs = await db.collection(c).find({
          $or: [
            { userId: userId },
            { liveUserId: userId },
            { uniqueId: 1360 },
            { uniqueId: "1360" }
          ]
        }).toArray();
        if (docs.length > 0) {
          console.log(`Found in collection [${c}] (${docs.length} docs):`);
          console.log(JSON.stringify(docs, null, 2));
        }
      } catch (e) {
        // collection might not exist
      }
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkAllUserRoles();
