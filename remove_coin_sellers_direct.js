/**
 * Direct MongoDB Script to Remove Coin Sellers
 * Run this directly in MongoDB shell or via mongosh
 */

// ============================================
// COPY AND PASTE THIS IN MONGODB SHELL
// ============================================

// 1. Show all coin sellers before removal
print("=== Current Coin Sellers ===");
db.coinsellers.find().forEach(function(seller) {
  var user = db.users.findOne({ _id: seller.user });
  print("Coin Seller: " + user.name + " (ID: " + seller.uniqueId + ")");
  print("  - Coin: " + seller.coin);
  print("  - Spend Coin: " + seller.spendCoin);
  print("  - Active: " + seller.isActive);
  print("  - Created: " + seller.createdAt);
  print("");
});

// 2. Count before removal
var coinSellerCount = db.coinsellers.countDocuments();
var historyCount = db.coinsellerhistories.countDocuments();
print("Total Coin Sellers: " + coinSellerCount);
print("Total History Records: " + historyCount);
print("");

// 3. Get user IDs to update
var userIds = [];
db.coinsellers.find().forEach(function(seller) {
  userIds.push(seller.user);
});

// 4. Remove all coin sellers
print("=== Removing Coin Sellers ===");

// Delete coin seller records
var deletedSellers = db.coinsellers.deleteMany({});
print("✅ Deleted " + deletedSellers.deletedCount + " coin seller(s)");

// Delete coin seller history
var deletedHistory = db.coinsellerhistories.deleteMany({});
print("✅ Deleted " + deletedHistory.deletedCount + " history record(s)");

// Update users - set isCoinSeller to false
var updatedUsers = db.users.updateMany(
  { _id: { $in: userIds } },
  { $set: { isCoinSeller: false } }
);
print("✅ Updated " + updatedUsers.modifiedCount + " user(s)");

print("");
print("=== Removal Complete ===");
print("All coin sellers have been removed!");

// 5. Verify removal
var remainingCoinSellers = db.coinsellers.countDocuments();
var remainingHistory = db.coinsellerhistories.countDocuments();
var usersWithCoinSeller = db.users.countDocuments({ isCoinSeller: true });

print("");
print("=== Verification ===");
print("Remaining Coin Sellers: " + remainingCoinSellers);
print("Remaining History: " + remainingHistory);
print("Users with isCoinSeller=true: " + usersWithCoinSeller);

if (remainingCoinSellers === 0 && remainingHistory === 0 && usersWithCoinSeller === 0) {
  print("✅ SUCCESS: All coin sellers removed completely!");
} else {
  print("⚠️  WARNING: Some records may still exist");
}
