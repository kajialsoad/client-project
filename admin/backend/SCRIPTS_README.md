# Database Management Scripts

⚠️ **SECURITY WARNING**: These scripts are excluded from git for security reasons as they contain database credentials and perform critical operations.

## Available Scripts

### 1. `check_coin_sellers.js`
**Purpose**: Check all current coin sellers in the database
**Usage**: `node check_coin_sellers.js`
**What it does**:
- Lists all coin sellers with their details
- Shows user information for each coin seller
- Checks for orphaned coin seller flags

### 2. `remove_all_coin_sellers.js`
**Purpose**: Remove ALL coin seller records from the database
**Usage**: `node remove_all_coin_sellers.js`
**What it does**:
- Removes all coin seller records
- Removes all coin seller history
- Sets isCoinSeller flag to false for all affected users

### 3. `remove_duplicate_coin_sellers.js`
**Purpose**: Find and remove duplicate coin seller entries
**Usage**: `node remove_duplicate_coin_sellers.js`
**What it does**:
- Finds users with multiple coin seller entries
- Removes ALL coin seller records for those users
- Cleans up associated history

### 4. `reset_user_coins.js`
**Purpose**: Reset coins for specific users (ADMIRE and Young Leah)
**Usage**: `node reset_user_coins.js`
**What it does**:
- Resets diamond, rCoin, spentCoin to 0
- Targets specific user IDs: 10000, 1999

### 5. `reset_all_users_rcoin.js`
**Purpose**: Reset rCoin to 0 for ALL users
**Usage**: `node reset_all_users_rcoin.js`
**What it does**:
- Sets rCoin to 0 for every user in the database
- Sets withdrawalRcoin to 0 for every user

### 6. `check_total_diamonds.js`
**Purpose**: Check total diamonds across all users
**Usage**: `node check_total_diamonds.js`
**What it does**:
- Shows total diamonds in the system
- Lists top 20 users with most diamonds
- Shows diamond distribution statistics

### 7. `set_all_diamonds_150.js`
**Purpose**: Set diamond to 150 for ALL users
**Usage**: `node set_all_diamonds_150.js`
**What it does**:
- Sets diamond to exactly 150 for every user
- Replaces all existing diamond values

## ⚠️ Important Notes

1. **Always backup your database before running any script**
2. These scripts connect directly to production database
3. All operations are PERMANENT and cannot be undone
4. Scripts are excluded from git via .gitignore
5. Database credentials are hardcoded - keep these files secure

## Database Connection

All scripts use the same MongoDB connection:
```javascript
const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';
```

## Security Best Practices

- ✅ Scripts are in .gitignore
- ✅ Never commit these files to git
- ✅ Keep database credentials secure
- ✅ Only run scripts when necessary
- ✅ Always verify results after running

## Execution History

### May 2, 2026
1. ✅ Removed 2 coin sellers (ADMIRE, Young Leah)
2. ✅ Reset coins for those 2 users to 0
3. ✅ Reset rCoin to 0 for all 1,138 users (Total: 6.87 billion rCoin)
4. ✅ Set diamond to 150 for all 1,138 users (Previous: 163.37 billion diamonds)

## Contact

For questions or issues with these scripts, contact the database administrator.
