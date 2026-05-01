/**
 * Investigation Script + Block ADMIRE Account
 * This will investigate all coin sellers and block ADMIRE
 */

const mongoose = require('mongoose');
const User = require('./admin/backend/server/user/user.model');
const CoinSeller = require('./admin/backend/server/coinSeller/coinSeller.model');
const CoinSellerHistory = require('./admin/backend/server/coinSellerHistory/coinSellerhistory.model');
const Wallet = require('./admin/backend/server/wallet/wallet.model');

// MongoDB Connection String
const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function investigateAndBlock() {
  console.log('🔍 Starting Investigation and ADMIRE Block...\n');

  try {
    // 1. Get all coin sellers
    console.log('1️⃣ Finding all coin sellers...');
    const coinSellers = await CoinSeller.find().populate('user', 'name uniqueId email ip lastLogin createdAt diamond rCoin');
    
    console.log(`   ✅ Found ${coinSellers.length} coin seller(s)\n`);

    if (coinSellers.length === 0) {
      console.log('   ℹ️  No coin sellers found. Exiting...\n');
      return;
    }

    // 2. Display details of each coin seller
    console.log('2️⃣ Coin Seller Details:\n');
    
    for (const [index, seller] of coinSellers.entries()) {
      const isSuspicious = seller.coin > 1000000 || seller.user?.diamond > 1000000;
      
      console.log(`   ${isSuspicious ? '🚨' : '📋'} Coin Seller ${index + 1}:`);
      console.log(`   ├─ Name: ${seller.user?.name || 'N/A'}`);
      console.log(`   ├─ Unique ID: ${seller.uniqueId}`);
      console.log(`   ├─ Coin Balance: ${seller.coin.toLocaleString()}`);
      console.log(`   ├─ Spend Coin: ${seller.spendCoin.toLocaleString()}`);
      console.log(`   ├─ User Diamond: ${seller.user?.diamond?.toLocaleString() || 0}`);
      console.log(`   ├─ User RCoin: ${seller.user?.rCoin?.toLocaleString() || 0}`);
      console.log(`   ├─ Is Active: ${seller.isActive}`);
      console.log(`   ├─ Mobile: ${seller.countryCode ? '+' + seller.countryCode : ''}${seller.mobileNumber || 'N/A'}`);
      console.log(`   ├─ Created: ${seller.createdAt}`);
      console.log(`   ├─ User IP: ${seller.user?.ip || 'N/A'}`);
      console.log(`   └─ ${isSuspicious ? '⚠️  SUSPICIOUS!' : 'Normal'}\n`);
    }

    // 3. Find ADMIRE specifically
    console.log('3️⃣ Locating ADMIRE account...\n');
    
    const admireCS = await CoinSeller.findOne({ uniqueId: 10000 }).populate('user');
    
    if (!admireCS) {
      console.log('   ℹ️  ADMIRE coin seller not found\n');
    } else {
      console.log('   🚨 ADMIRE FOUND:');
      console.log(`   ├─ Name: ${admireCS.user?.name}`);
      console.log(`   ├─ Unique ID: ${admireCS.uniqueId}`);
      console.log(`   ├─ Coin Seller Balance: ${admireCS.coin.toLocaleString()}`);
      console.log(`   ├─ User Diamond: ${admireCS.user?.diamond?.toLocaleString()}`);
      console.log(`   ├─ User RCoin: ${admireCS.user?.rCoin?.toLocaleString()}`);
      console.log(`   ├─ Spend Coin: ${admireCS.spendCoin.toLocaleString()}`);
      console.log(`   ├─ Is Active: ${admireCS.isActive}`);
      console.log(`   ├─ User ID: ${admireCS.user?._id}`);
      console.log(`   └─ IP: ${admireCS.user?.ip}\n`);

      // 4. Check ADMIRE's transaction history
      console.log('4️⃣ Checking ADMIRE transaction history...\n');
      
      const admireHistory = await CoinSellerHistory.find({ 
        coinSeller: admireCS._id 
      }).sort({ createdAt: -1 }).limit(10);

      if (admireHistory.length > 0) {
        console.log(`   Found ${admireHistory.length} transaction(s):\n`);
        admireHistory.forEach((h, i) => {
          console.log(`   ${i + 1}. ${h.isIncome ? '📥 Income' : '📤 Expense'}: ${h.coin.toLocaleString()} coins`);
          console.log(`      Date: ${h.date}`);
        });
        console.log('');
      } else {
        console.log('   No transaction history found\n');
      }

      // 5. Check wallet transactions
      const walletTx = await Wallet.find({ 
        userId: admireCS.user._id 
      }).sort({ createdAt: -1 }).limit(10);

      console.log(`5️⃣ ADMIRE Wallet Transactions: ${walletTx.length} found\n`);
      
      if (walletTx.length > 0) {
        walletTx.forEach((tx, i) => {
          console.log(`   ${i + 1}. Type: ${tx.type}, Diamond: ${tx.diamond || 0}, RCoin: ${tx.rCoin || 0}`);
          console.log(`      ${tx.isIncome ? 'Income' : 'Expense'}, Date: ${tx.date}`);
        });
        console.log('');
      }

      // 6. BLOCK ADMIRE ACCOUNT
      console.log('6️⃣ BLOCKING ADMIRE ACCOUNT...\n');
      
      console.log('   Performing the following actions:');
      console.log('   • Delete coin seller record');
      console.log('   • Delete coin seller history');
      console.log('   • Reset user balance to 0');
      console.log('   • Set isCoinSeller = false');
      console.log('   • Block the account (isBlock = true)');
      console.log('   • Delete wallet transactions\n');

      const [
        deletedCS,
        deletedHistory,
        deletedWallet,
        updatedUser
      ] = await Promise.all([
        // Delete coin seller record
        CoinSeller.deleteOne({ uniqueId: 10000 }),
        
        // Delete coin seller history
        CoinSellerHistory.deleteMany({ coinSeller: admireCS._id }),
        
        // Delete wallet transactions
        Wallet.deleteMany({ userId: admireCS.user._id }),
        
        // Update user: reset balance and block
        User.updateOne(
          { uniqueId: 10000 },
          { 
            $set: { 
              diamond: 0,
              rCoin: 0,
              isCoinSeller: false,
              isBlock: true,
              purchasedCoin: 0,
              spentCoin: 0,
              currentCoin: 0
            } 
          }
        )
      ]);

      console.log('   ✅ Results:');
      console.log(`   • Coin seller deleted: ${deletedCS.deletedCount > 0 ? 'Yes' : 'No'}`);
      console.log(`   • History deleted: ${deletedHistory.deletedCount} record(s)`);
      console.log(`   • Wallet transactions deleted: ${deletedWallet.deletedCount} record(s)`);
      console.log(`   • User updated: ${updatedUser.modifiedCount > 0 ? 'Yes' : 'No'}`);
      console.log('');

      // 7. Verify ADMIRE is blocked
      console.log('7️⃣ Verifying ADMIRE is blocked...\n');
      
      const verifyUser = await User.findOne({ uniqueId: 10000 });
      const verifyCS = await CoinSeller.findOne({ uniqueId: 10000 });
      
      console.log('   Verification Results:');
      console.log(`   • User exists: ${verifyUser ? 'Yes' : 'No'}`);
      console.log(`   • User blocked: ${verifyUser?.isBlock ? 'Yes ✅' : 'No ❌'}`);
      console.log(`   • Diamond balance: ${verifyUser?.diamond || 0}`);
      console.log(`   • RCoin balance: ${verifyUser?.rCoin || 0}`);
      console.log(`   • Is coin seller: ${verifyUser?.isCoinSeller ? 'Yes ❌' : 'No ✅'}`);
      console.log(`   • Coin seller record exists: ${verifyCS ? 'Yes ❌' : 'No ✅'}`);
      console.log('');

      if (verifyUser?.isBlock && !verifyCS && verifyUser?.diamond === 0) {
        console.log('   ✅ SUCCESS: ADMIRE account successfully blocked!\n');
      } else {
        console.log('   ⚠️  WARNING: Some issues detected. Please verify manually.\n');
      }
    }

    // 8. Summary of all coin sellers
    console.log('8️⃣ Summary of Remaining Coin Sellers:\n');
    
    const remainingCS = await CoinSeller.find().populate('user', 'name uniqueId diamond rCoin');
    
    console.log(`   Total remaining: ${remainingCS.length}\n`);
    
    if (remainingCS.length > 0) {
      remainingCS.forEach((cs, i) => {
        console.log(`   ${i + 1}. ${cs.user?.name} (${cs.uniqueId})`);
        console.log(`      Coins: ${cs.coin.toLocaleString()}, Active: ${cs.isActive}`);
      });
      console.log('');
    }

    // 9. Final Summary
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📊 FINAL SUMMARY');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`Total coin sellers investigated: ${coinSellers.length}`);
    console.log(`ADMIRE account blocked: ${admireCS ? 'Yes ✅' : 'Not found'}`);
    console.log(`Remaining coin sellers: ${remainingCS.length}`);
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('✅ Investigation and blocking complete!\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
    console.log('✅ Database connection closed.');
  }
}

// Run the script
console.log('═══════════════════════════════════════════════════════════');
console.log('🔍 COIN SELLER INVESTIGATION & ADMIRE BLOCK');
console.log('═══════════════════════════════════════════════════════════');
console.log('This script will:');
console.log('  • Investigate all coin sellers');
console.log('  • Show detailed information');
console.log('  • Block ADMIRE account (uniqueId: 10000)');
console.log('  • Reset ADMIRE balance to 0');
console.log('  • Delete ADMIRE coin seller records');
console.log('═══════════════════════════════════════════════════════════\n');

investigateAndBlock();
