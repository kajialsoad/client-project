/**
 * Test User Access Script
 * Check if users can access the system
 */

const mongoose = require('mongoose');
const User = require('./server/user/user.model');

const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function testUserAccess() {
  console.log('🔍 Testing user access...\n');

  try {
    // 1. Check total users
    const totalUsers = await User.countDocuments({});
    const blockedUsers = await User.countDocuments({ isBlock: true });
    const activeUsers = totalUsers - blockedUsers;

    console.log('📊 User Statistics:');
    console.log(`   Total users: ${totalUsers}`);
    console.log(`   Blocked users: ${blockedUsers}`);
    console.log(`   Active users: ${activeUsers}\n`);

    // 2. Check if any users were accidentally blocked
    if (blockedUsers > 0) {
      console.log('⚠️  Blocked users found:\n');
      const blocked = await User.find({ isBlock: true })
        .select('name uniqueId email isBlock')
        .limit(20);
      
      for (const user of blocked) {
        console.log(`   • ${user.name} (ID: ${user.uniqueId})`);
        console.log(`     Email: ${user.email || 'N/A'}`);
        console.log(`     Blocked: ${user.isBlock}`);
        console.log('');
      }
    } else {
      console.log('✅ No blocked users found\n');
    }

    // 3. Check sample users
    console.log('📋 Sample of active users (first 10):\n');
    const sampleUsers = await User.find({ isBlock: false })
      .select('name uniqueId email diamond rCoin isBlock isCoinSeller')
      .limit(10);
    
    for (const user of sampleUsers) {
      console.log(`   • ${user.name} (ID: ${user.uniqueId})`);
      console.log(`     Email: ${user.email || 'N/A'}`);
      console.log(`     Diamond: ${user.diamond}`);
      console.log(`     RCoin: ${user.rCoin}`);
      console.log(`     Blocked: ${user.isBlock}`);
      console.log(`     CoinSeller: ${user.isCoinSeller}`);
      console.log('');
    }

    // 4. Check if isCoinSeller flag affects anything
    const coinSellerUsers = await User.countDocuments({ isCoinSeller: true });
    console.log(`\n💰 Users with isCoinSeller flag: ${coinSellerUsers}`);
    
    if (coinSellerUsers > 0) {
      console.log('⚠️  Found users with isCoinSeller=true:\n');
      const sellers = await User.find({ isCoinSeller: true })
        .select('name uniqueId isCoinSeller isBlock');
      
      for (const seller of sellers) {
        console.log(`   • ${seller.name} (ID: ${seller.uniqueId})`);
        console.log(`     isCoinSeller: ${seller.isCoinSeller}`);
        console.log(`     isBlock: ${seller.isBlock}`);
      }
    } else {
      console.log('✅ No users with isCoinSeller flag\n');
    }

    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('📊 SUMMARY:');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`Total users: ${totalUsers}`);
    console.log(`Active users: ${activeUsers}`);
    console.log(`Blocked users: ${blockedUsers}`);
    console.log(`Users with isCoinSeller flag: ${coinSellerUsers}`);
    console.log('═══════════════════════════════════════════════════════════\n');

    if (blockedUsers === 0 && coinSellerUsers === 0) {
      console.log('✅ All users should be able to access the app!\n');
      console.log('If users are reporting access issues, the problem might be:');
      console.log('   1. Server is down or not responding');
      console.log('   2. Network/firewall issues');
      console.log('   3. App version mismatch');
      console.log('   4. Secret key mismatch');
      console.log('   5. Database connection issues\n');
    } else {
      console.log('⚠️  Some users might have access issues!\n');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
    console.log('✅ Database connection closed.');
  }
}

testUserAccess();
