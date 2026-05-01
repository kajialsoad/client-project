# Remove All Coin Sellers - MongoDB Commands

## Quick Commands (Copy & Paste in MongoDB Shell)

### 1. View All Coin Sellers First

```javascript
// Show all coin sellers
db.coinsellers.find().pretty()

// Count coin sellers
db.coinsellers.countDocuments()

// Show with user details
db.coinsellers.aggregate([
  {
    $lookup: {
      from: "users",
      localField: "user",
      foreignField: "_id",
      as: "userDetails"
    }
  },
  { $unwind: "$userDetails" },
  {
    $project: {
      uniqueId: 1,
      coin: 1,
      spendCoin: 1,
      isActive: 1,
      "userDetails.name": 1,
      "userDetails.uniqueId": 1,
      "userDetails.ip": 1,
      createdAt: 1
    }
  }
])
```

---

### 2. Remove Specific Coin Sellers (ADMIRE & Young Leah)

```javascript
// Remove ADMIRE (uniqueId: 10000)
db.coinsellers.deleteOne({ uniqueId: 10000 });
db.users.updateOne({ uniqueId: 10000 }, { $set: { isCoinSeller: false } });

// Remove Young Leah (uniqueId: 1999)
db.coinsellers.deleteOne({ uniqueId: 1999 });
db.users.updateOne({ uniqueId: 1999 }, { $set: { isCoinSeller: false } });

// Delete their history
db.coinsellerhistories.deleteMany({ 
  coinSeller: { $in: [
    // Add coin seller ObjectIds here if needed
  ]}
});
```

---

### 3. Remove ALL Coin Sellers (Nuclear Option)

```javascript
// ⚠️  WARNING: This removes ALL coin sellers!

// Step 1: Get all user IDs first
var userIds = [];
db.coinsellers.find().forEach(function(seller) {
  userIds.push(seller.user);
});

// Step 2: Delete all coin seller records
db.coinsellers.deleteMany({});

// Step 3: Delete all coin seller history
db.coinsellerhistories.deleteMany({});

// Step 4: Update all users
db.users.updateMany(
  { _id: { $in: userIds } },
  { $set: { isCoinSeller: false } }
);

// Step 5: Verify
db.coinsellers.countDocuments();  // Should be 0
db.users.countDocuments({ isCoinSeller: true });  // Should be 0
```

---

### 4. Investigation Queries

```javascript
// Find users who became coin sellers recently
db.coinsellers.find({
  createdAt: { $gte: new Date('2026-04-01') }
}).pretty()

// Find coin sellers with high balances
db.coinsellers.find({
  coin: { $gt: 100000 }
}).pretty()

// Find coin sellers who sold coins
db.coinsellers.find({
  spendCoin: { $gt: 0 }
}).pretty()

// Check wallet transactions for coin sellers
db.wallets.find({
  type: 12  // Coin seller type
}).pretty()

// Find all users with isCoinSeller = true
db.users.find({
  isCoinSeller: true
}, {
  name: 1,
  uniqueId: 1,
  diamond: 1,
  rCoin: 1,
  ip: 1,
  createdAt: 1
}).pretty()
```

---

### 5. Specific User Investigation

```javascript
// Investigate ADMIRE (uniqueId: 10000)
var admire = db.users.findOne({ uniqueId: 10000 });
print("User: " + admire.name);
print("Diamond: " + admire.diamond);
print("RCoin: " + admire.rCoin);
print("Is Coin Seller: " + admire.isCoinSeller);
print("Created: " + admire.createdAt);
print("IP: " + admire.ip);

// Check coin seller record
var admireCS = db.coinsellers.findOne({ uniqueId: 10000 });
if (admireCS) {
  print("Coin Seller Coin: " + admireCS.coin);
  print("Spend Coin: " + admireCS.spendCoin);
}

// Check history
db.coinsellerhistories.find({ 
  coinSeller: admireCS._id 
}).forEach(function(h) {
  print("History: " + h.coin + " coins, " + (h.isIncome ? "Income" : "Expense") + ", " + h.date);
});
```

---

### 6. Reset Suspicious Balances

```javascript
// Reset ADMIRE's balance (if suspicious)
db.users.updateOne(
  { uniqueId: 10000 },
  { 
    $set: { 
      diamond: 0,
      rCoin: 0,
      isCoinSeller: false,
      purchasedCoin: 0,
      spentCoin: 0
    } 
  }
);

// Reset Young Leah's balance
db.users.updateOne(
  { uniqueId: 1999 },
  { 
    $set: { 
      diamond: 0,
      rCoin: 0,
      isCoinSeller: false,
      purchasedCoin: 0,
      spentCoin: 0
    } 
  }
);
```

---

## How to Use

### Option 1: MongoDB Shell (mongosh)

```bash
# Connect to your database
mongosh "mongodb://your-connection-string"

# Switch to your database
use your_database_name

# Copy and paste commands from above
```

### Option 2: MongoDB Compass

1. Open MongoDB Compass
2. Connect to your database
3. Go to the "MONGOSH" tab at the bottom
4. Copy and paste commands

### Option 3: Node.js Script

```bash
# Run the investigation script
node remove_all_coin_sellers.js

# Or run the direct script
node remove_coin_sellers_direct.js
```

---

## Verification After Removal

```javascript
// Check if all removed
db.coinsellers.countDocuments();  // Should be 0
db.coinsellerhistories.countDocuments();  // Should be 0
db.users.countDocuments({ isCoinSeller: true });  // Should be 0

// Check specific users
db.users.find(
  { uniqueId: { $in: [10000, 1999] } },
  { name: 1, uniqueId: 1, isCoinSeller: 1, diamond: 1, rCoin: 1 }
).pretty()
```

---

## Safety Notes

⚠️  **Before running removal commands:**
1. Make a database backup
2. Review the coin sellers first
3. Understand what will be deleted
4. Test on a staging database first

✅ **After removal:**
1. Verify all coin sellers are removed
2. Check that user accounts are intact
3. Monitor for any issues
4. Review admin panel access logs

---

## Quick One-Liner (Dangerous!)

```javascript
// ⚠️  ONLY USE IF YOU'RE SURE!
db.coinsellers.deleteMany({}); db.coinsellerhistories.deleteMany({}); db.users.updateMany({}, { $set: { isCoinSeller: false } });
```

---

## Rollback (If Needed)

If you have a backup and need to restore:

```bash
# Restore from backup
mongorestore --uri="mongodb://your-connection-string" --db=your_database_name /path/to/backup
```
