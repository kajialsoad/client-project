/**
 * Reset Young Leah's Diamond Balance to 0
 * This script will reset Young Leah's diamond balance without removing coin seller status
 */

const mongoose = require('mongoose');
const User = require('./admin/backend/server/user/user.model');
const CoinSeller = require('./admin/backend/server/coinSeller/coinSeller.model');

// MongoDB Connection String
const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function resetYoungLeahDiamond() {
  console.log('🔧 Resetting Young Leah Diamond Balance...\n');

  try {
    // 1. Find Young Leah user
    console.log('1️⃣ Finding Young Leah (uniqueId: 1999)...');
    const youngLeah = await User.findOne({ uniqueId: 1999 });
    
    if (!youngLeah) {
      console.log('   ❌ Young Leah not found!\n');
      return;
    }

    console.log('   ✅ Found Young Leah:');
    console.log(`   ├─ Name: ${youngLeah.name}`);
    console.log(`   ├─ Unique ID: ${youngLeah.uniqueId}`);
    console.log(`   ├─ Current Diamond: ${youngLeah.diamond?.toLocaleString() || 0}`);
    console.log(`   ├─ Current RCoin: ${youngLeah.rCoin?.toLocaleString() || 0}`);
    console.log(`   ├─ Is Coin Seller: ${youngLeah.isCoinSeller}`);
    console.log(`   └─ Is Blocked: ${youngLeah.isBlock}\n`);

    // 2. Find coin seller record
    console.log('2️⃣ Checking Coin Seller Record...');
    const coinSeller = await CoinSeller.findOne({ uniqueId: 1999 });
    
    if (coinSeller) {
      console.log('   ✅ Coin Seller Record Found:');
      console.log(`   ├─ Coin Balance: ${coinSeller.coin?.toLocaleString()}`);
      console.log(`   ├─ Spend Coin: ${coinSeller.spendCoin?.toLocaleString()}`);
      console.log(`   ├─ Is Active: ${coinSeller.isActive}`);
      console.log(`   └─ Mobile: ${coinSeller.countryCode ? '+' + coinSeller.countryCode : ''}${coinSeller.mobileNumber || 'N/A'}\n`);
    } else {
      console.log('   ℹ️  No coin seller record found\n');
    }

    // 3. Reset diamond balance
    console.log('3️⃣ Resetting Diamond Balance to 0...');
    
    const updateResult = await User.updateOne(
      { uniqueId: 1999 },
      { 
        $set: { 
          diamond: 0
        } 
      }
    );

    if (updateResult.modifiedCount > 0) {
      console.log('   ✅ Diamond balance reset successfully!\n');
    } else {
      console.log('   ⚠️  No changes made (diamond might already be 0)\n');
    }

    // 4. Verify the change
    console.log('4️⃣ Verifying Changes...');
    const verifyUser = await User.findOne({ uniqueId: 1999 });
    
    console.log('   Updated User Details:');
    console.log(`   ├─ Name: ${verifyUser.name}`);
    console.log(`   ├─ Diamond: ${verifyUser.diamond} ${verifyUser.diamond === 0 ? '✅' : '❌'}`);
    console.log(`   ├─ RCoin: ${verifyUser.rCoin?.toLocaleString() || 0}`);
    console.log(`   ├─ Is Coin Seller: ${verifyUser.isCoinSeller}`);
    console.log(`   └─ Is Blocked: ${verifyUser.isBlock}\n`);

    // 5. Summary
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📊 SUMMARY');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`User: Young Leah (${verifyUser.uniqueId})`);
    console.log(`Diamond Balance: ${youngLeah.diamond} → ${verifyUser.diamond}`);
    console.log(`Status: ${verifyUser.diamond === 0 ? '✅ Successfully Reset' : '❌ Failed'}`);
    console.log(`Coin Seller Status: ${verifyUser.isCoinSeller ? 'Active ✅' : 'Inactive'}`);
    console.log('═══════════════════════════════════════════════════════════\n');

    if (verifyUser.diamond === 0) {
      console.log('✅ Young Leah diamond balance reset to 0 successfully!\n');
      console.log('📝 Note: Coin seller status is still active.');
      console.log('   Young Leah can still sell coins to users.\n');
    } else {
      console.log('⚠️  Warning: Diamond balance was not reset properly.\n');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
    console.log('✅ Database connection closed.');
  }
}

// Run the script
console.log('═══════════════════════════════════════════════════════════');
console.log('🔧 RESET YOUNG LEAH DIAMOND BALANCE');
console.log('═══════════════════════════════════════════════════════════');
console.log('This script will:');
console.log('  • Find Young Leah (uniqueId: 1999)');
console.log('  • Reset diamond balance to 0');
console.log('  • Keep coin seller status active');
console.log('  • Keep RCoin balance unchanged');
console.log('═══════════════════════════════════════════════════════════\n');

resetYoungLeahDiamond();
