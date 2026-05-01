/**
 * Remove All Coin Sellers Script
 * This script will remove all coin sellers and investigate how they became coin sellers
 */

const mongoose = require('mongoose');
const User = require('./admin/backend/server/user/user.model');
const CoinSeller = require('./admin/backend/server/coinSeller/coinSeller.model');
const CoinSellerHistory = require('./admin/backend/server/coinSellerHistory/coinSellerhistory.model');
const Wallet = require('./admin/backend/server/wallet/wallet.model');

// Connect to your database
mongoose.connect('YOUR_MONGODB_CONNECTION_STRING', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function removeAllCoinSellers() {
  console.log('🔍 Starting Coin Seller Investigation and Removal...\n');

  try {
    // 1. Get all coin sellers
    console.log('1️⃣ Finding all coin sellers...');
    const coinSellers = await CoinSeller.find().populate('user', 'name uniqueId email ip lastLogin createdAt');
    
    console.log(`   ✅ Found ${coinSellers.length} coin seller(s)\n`);

    if (coinSellers.length === 0) {
      console.log('   ℹ️  No coin sellers found. Exiting...\n');
      return;
    }

    // 2. Display details of each coin seller
    console.log('2️⃣ Coin Seller Details:\n');
    
    for (const [index, seller] of coinSellers.entries()) {
      console.log(`   Coin Seller ${index + 1}:`);
      console.log(`   ├─ Name: ${seller.user?.name || 'N/A'}`);
      console.log(`   ├─ Unique ID: ${seller.uniqueId}`);
      console.log(`   ├─ Coin Balance: ${seller.coin}`);
      console.log(`   ├─ Spend Coin: ${seller.spendCoin}`);
      console.log(`   ├─ Is Active: ${seller.isActive}`);
      console.log(`   ├─ Mobile: ${seller.countryCode ? '+' + seller.countryCode : ''}${seller.mobileNumber || 'N/A'}`);
      console.log(`   ├─ Created: ${seller.createdAt}`);
      console.log(`   ├─ User IP: ${seller.user?.ip || 'N/A'}`);
      console.log(`   ├─ User Created: ${seller.user?.createdAt || 'N/A'}`);
      console.log(`   └─ Last Login: ${seller.user?.lastLogin || 'N/A'}\n`);
    }

    // 3. Check coin seller history
    console.log('3️⃣ Checking Coin Seller History...\n');
    
    for (const seller of coinSellers) {
      const history = await CoinSellerHistory.find({ coinSeller: seller._id })
        .sort({ createdAt: 1 })
        .limit(5);
      
      console.log(`   History for ${seller.user?.name} (${seller.uniqueId}):`);
      
      if (history.length === 0) {
        console.log(`   └─ No history found\n`);
      } else {
        history.forEach((h, i) => {
          console.log(`   ${i + 1}. ${h.isIncome ? 'Income' : 'Expense'}: ${h.coin} coins on ${h.date}`);
        });
        console.log('');
      }
    }

    // 4. Check wallet transactions (type 12 = coin seller)
    console.log('4️⃣ Checking Wallet Transactions (Coin Seller Type)...\n');
    
    const userIds = coinSellers.map(s => s.user?._id).filter(Boolean);
    const walletTransactions = await Wallet.find({
      userId: { $in: userIds },
      type: 12  // Coin seller type
    }).populate('userId', 'name uniqueId');

    console.log(`   ✅ Found ${walletTransactions.length} coin seller transaction(s)\n`);
    
    if (walletTransactions.length > 0) {
      walletTransactions.forEach((tx, i) => {
        console.log(`   Transaction ${i + 1}:`);
        console.log(`   ├─ User: ${tx.userId?.name} (${tx.userId?.uniqueId})`);
        console.log(`   ├─ Diamond: ${tx.diamond || 0}`);
        console.log(`   ├─ Is Income: ${tx.isIncome}`);
        console.log(`   └─ Date: ${tx.date}\n`);
      });
    }

    // 5. Investigation: Check how they became coin sellers
    console.log('5️⃣ Investigation: How did they become coin sellers?\n');
    
    for (const seller of coinSellers) {
      console.log(`   Investigating ${seller.user?.name} (${seller.uniqueId}):`);
      
      // Check if account is very new
      const accountAge = Date.now() - new Date(seller.user?.createdAt).getTime();
      const accountAgeDays = Math.floor(accountAge / (1000 * 60 * 60 * 24));
      
      console.log(`   ├─ Account Age: ${accountAgeDays} days`);
      
      // Check if coin seller was created shortly after account
      const timeDiff = new Date(seller.createdAt) - new Date(seller.user?.createdAt);
      const timeDiffMinutes = Math.floor(timeDiff / (1000 * 60));
      
      console.log(`   ├─ Time between account creation and coin seller: ${timeDiffMinutes} minutes`);
      
      // Check if they have suspicious balance
      if (seller.coin > 1000000) {
        console.log(`   ├─ ⚠️  SUSPICIOUS: Very high coin balance (${seller.coin})`);
      }
      
      // Check if they spent coins
      if (seller.spendCoin > 0) {
        console.log(`   ├─ Spent ${seller.spendCoin} coins (possibly sold to users)`);
      }
      
      console.log(`   └─ Status: ${seller.isActive ? 'Active' : 'Inactive'}\n`);
    }

    // 6. Ask for confirmation before removal
    console.log('6️⃣ Ready to Remove All Coin Sellers\n');
    console.log('   ⚠️  WARNING: This will:');
    console.log('   • Delete all coin seller records');
    console.log('   • Delete all coin seller history');
    console.log('   • Set isCoinSeller = false for all users');
    console.log('   • Keep user accounts intact\n');

    // Uncomment the lines below to actually perform the removal
    console.log('   ℹ️  To proceed, uncomment the removal code in the script\n');

    /*
    // 7. Perform removal
    console.log('7️⃣ Removing all coin sellers...\n');
    
    const userIdsToUpdate = coinSellers.map(s => s.user?._id).filter(Boolean);
    
    const [
      deletedSellers,
      deletedHistory,
      updatedUsers
    ] = await Promise.all([
      CoinSeller.deleteMany({}),
      CoinSellerHistory.deleteMany({}),
      User.updateMany(
        { _id: { $in: userIdsToUpdate } },
        { $set: { isCoinSeller: false } }
      )
    ]);

    console.log(`   ✅ Deleted ${deletedSellers.deletedCount} coin seller record(s)`);
    console.log(`   ✅ Deleted ${deletedHistory.deletedCount} coin seller history record(s)`);
    console.log(`   ✅ Updated ${updatedUsers.modifiedCount} user(s)\n`);

    console.log('✅ All coin sellers removed successfully!\n');
    */

    // 8. Summary
    console.log('📊 INVESTIGATION SUMMARY:');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`Total Coin Sellers Found: ${coinSellers.length}`);
    console.log(`Total Coin Seller Transactions: ${walletTransactions.length}`);
    
    const totalCoins = coinSellers.reduce((sum, s) => sum + s.coin, 0);
    const totalSpent = coinSellers.reduce((sum, s) => sum + s.spendCoin, 0);
    
    console.log(`Total Coins in Circulation: ${totalCoins}`);
    console.log(`Total Coins Spent/Sold: ${totalSpent}`);
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('🔍 FINDINGS:');
    
    // Check for suspicious patterns
    const suspiciousUsers = coinSellers.filter(s => {
      const accountAge = Date.now() - new Date(s.user?.createdAt).getTime();
      const accountAgeDays = Math.floor(accountAge / (1000 * 60 * 60 * 24));
      return accountAgeDays < 7 || s.coin > 1000000;
    });

    if (suspiciousUsers.length > 0) {
      console.log(`   ⚠️  ${suspiciousUsers.length} suspicious coin seller(s) found:`);
      suspiciousUsers.forEach(s => {
        console.log(`   • ${s.user?.name} (${s.uniqueId}) - ${s.coin} coins`);
      });
    } else {
      console.log('   ✅ No suspicious patterns detected');
    }

    console.log('\n📝 RECOMMENDATIONS:');
    console.log('   1. Review how these users became coin sellers');
    console.log('   2. Check if admin panel was accessed by unauthorized users');
    console.log('   3. Verify all coin seller creation logs');
    console.log('   4. Consider implementing additional verification for coin sellers');
    console.log('   5. Add audit logging for coin seller creation\n');

  } catch (error) {
    console.error('❌ Error during investigation:', error);
  } finally {
    mongoose.connection.close();
    console.log('✅ Database connection closed.');
  }
}

// Run the investigation
console.log('═══════════════════════════════════════════════════════════');
console.log('⚠️  COIN SELLER INVESTIGATION & REMOVAL TOOL');
console.log('═══════════════════════════════════════════════════════════');
console.log('This script will:');
console.log('  • List all coin sellers');
console.log('  • Show their transaction history');
console.log('  • Investigate how they became coin sellers');
console.log('  • Optionally remove all coin sellers');
console.log('═══════════════════════════════════════════════════════════\n');

// Uncomment to run
// removeAllCoinSellers();

console.log('To run this script:');
console.log('1. Update MongoDB connection string');
console.log('2. Uncomment the last line: removeAllCoinSellers()');
console.log('3. Run: node remove_all_coin_sellers.js\n');
