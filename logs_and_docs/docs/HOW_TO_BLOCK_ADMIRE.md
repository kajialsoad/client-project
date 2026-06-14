# 🚨 How to Block ADMIRE Account - Step by Step Guide

## 📋 Overview

**ADMIRE** account has **10 billion coins** which is clearly fraudulent. This guide will help you:
1. Investigate the account
2. Block the account
3. Remove all coin seller records
4. Reset balance to 0

---

## 🛠️ Method 1: Using MongoDB Compass (Easiest)

### Step 1: Connect to Database

1. Open **MongoDB Compass**
2. Click "New Connection"
3. Paste this connection string:
   ```
   mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin
   ```
4. Click "Connect"

### Step 2: Open MONGOSH Tab

1. At the bottom of Compass, click the **"MONGOSH"** tab
2. You'll see a command prompt

### Step 3: Run Investigation Commands

Copy and paste this:

```javascript
// Switch to database
use luplive

// View ADMIRE details
db.users.findOne({ uniqueId: 10000 })
```

You should see ADMIRE's details with 10 billion diamonds.

### Step 4: Block ADMIRE

Copy and paste ALL of this at once:

```javascript
// Get ADMIRE's IDs
var admireUser = db.users.findOne({ uniqueId: 10000 });
var admireUserId = admireUser._id;
var admireCS = db.coinsellers.findOne({ uniqueId: 10000 });
var admireCoinSellerId = admireCS ? admireCS._id : null;

print("=== Blocking ADMIRE ===");
print("User ID: " + admireUserId);
print("Coin Seller ID: " + admireCoinSellerId);

// Delete coin seller
var r1 = db.coinsellers.deleteOne({ uniqueId: 10000 });
print("✅ Coin seller deleted: " + r1.deletedCount);

// Delete history
var r2 = db.coinsellerhistories.deleteMany({ coinSeller: admireCoinSellerId });
print("✅ History deleted: " + r2.deletedCount);

// Delete transactions
var r3 = db.wallets.deleteMany({ userId: admireUserId });
print("✅ Transactions deleted: " + r3.deletedCount);

// Block user
var r4 = db.users.updateOne(
  { uniqueId: 10000 },
  { $set: { 
    diamond: 0,
    rCoin: 0,
    isCoinSeller: false,
    isBlock: true,
    purchasedCoin: 0,
    spentCoin: 0
  }}
);
print("✅ User blocked: " + r4.modifiedCount);

print("\n=== ADMIRE BLOCKED SUCCESSFULLY! ===");
```

### Step 5: Verify

```javascript
// Check if blocked
db.users.findOne({ uniqueId: 10000 }, { 
  name: 1, 
  diamond: 1, 
  rCoin: 1, 
  isBlock: 1, 
  isCoinSeller: 1 
})

// Should show:
// diamond: 0
// rCoin: 0
// isBlock: true
// isCoinSeller: false
```

---

## 🛠️ Method 2: Using mongosh (Command Line)

### Step 1: Connect

```bash
mongosh "mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin"
```

### Step 2: Run Commands

Same commands as Method 1, Step 4.

---

## 🛠️ Method 3: Using Node.js Script

### Step 1: Install Dependencies

```bash
cd G:\Lup-main
npm install mongoose
```

### Step 2: Run Script

```bash
node investigate_and_block_admire.js
```

This will automatically:
- Investigate all coin sellers
- Block ADMIRE
- Show detailed report

---

## ✅ Verification Checklist

After blocking, verify these:

- [ ] ADMIRE's diamond balance is 0
- [ ] ADMIRE's rCoin balance is 0
- [ ] ADMIRE's isBlock is true
- [ ] ADMIRE's isCoinSeller is false
- [ ] Coin seller record is deleted
- [ ] Coin seller history is deleted
- [ ] Wallet transactions are deleted

### Verification Commands:

```javascript
// 1. Check user
db.users.findOne({ uniqueId: 10000 })

// 2. Check coin seller (should be null)
db.coinsellers.findOne({ uniqueId: 10000 })

// 3. Check remaining coin sellers
db.coinsellers.countDocuments()

// 4. List remaining coin sellers
db.coinsellers.find().pretty()
```

---

## 📊 What About Young Leah?

**Young Leah** (uniqueId: 1999) has:
- Coin: 9,000
- Spend Coin: 1,000

This seems **legitimate**. You can:

### Option A: Keep Young Leah (Recommended)
If 9,000 coins is reasonable for your app, keep this coin seller.

### Option B: Investigate Young Leah

```javascript
// Check Young Leah details
db.users.findOne({ uniqueId: 1999 })
db.coinsellers.findOne({ uniqueId: 1999 })

// Check history
var youngLeahCS = db.coinsellers.findOne({ uniqueId: 1999 });
db.coinsellerhistories.find({ coinSeller: youngLeahCS._id }).pretty()
```

### Option C: Remove Young Leah Too

```javascript
// Same process as ADMIRE
var youngLeahUser = db.users.findOne({ uniqueId: 1999 });
var youngLeahCS = db.coinsellers.findOne({ uniqueId: 1999 });

db.coinsellers.deleteOne({ uniqueId: 1999 });
db.coinsellerhistories.deleteMany({ coinSeller: youngLeahCS._id });
db.users.updateOne({ uniqueId: 1999 }, { $set: { isCoinSeller: false } });
```

---

## 🚨 Troubleshooting

### Issue: "Cannot connect to MongoDB"

**Solution:**
1. Check if VPS is running
2. Check if MongoDB is running on VPS
3. Verify connection string is correct
4. Check firewall settings

### Issue: "Commands not working"

**Solution:**
1. Make sure you're in the correct database: `use luplive`
2. Copy the entire command block, not line by line
3. Check for syntax errors

### Issue: "ADMIRE still has coins"

**Solution:**
Run the update command again:
```javascript
db.users.updateOne(
  { uniqueId: 10000 },
  { $set: { diamond: 0, rCoin: 0 } }
)
```

---

## 📝 After Blocking

### 1. Monitor Admin Panel
- Check if ADMIRE can still login
- Verify coin seller list is updated

### 2. Check Logs
- Review who created ADMIRE as coin seller
- Check admin panel access logs

### 3. Prevent Future Issues
- Add maximum coin limit (e.g., 1 million)
- Add audit logging for coin seller creation
- Implement 2FA for admin panel
- Add alerts for large transactions

---

## 🔄 Rollback (Emergency Only)

If you blocked the wrong account:

```javascript
// Unblock
db.users.updateOne(
  { uniqueId: 10000 },
  { $set: { isBlock: false } }
)
```

**Note:** This only unblocks. It doesn't restore coins or coin seller status.

---

## 📞 Need Help?

If you encounter issues:
1. Check `BLOCK_ADMIRE_COMMANDS.txt` for raw commands
2. Review `investigate_and_block_admire.js` for automated script
3. Check MongoDB logs for errors

---

## ✅ Success Indicators

You'll know it worked when:
- ✅ Admin panel shows only 1 coin seller (Young Leah)
- ✅ ADMIRE cannot login (blocked)
- ✅ ADMIRE's balance is 0
- ✅ No coin seller record for ADMIRE

---

**Good luck! 🎉**
