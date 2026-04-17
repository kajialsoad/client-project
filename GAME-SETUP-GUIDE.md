# 🎮 Game Integration Setup Guide

## ✅ What Has Been Created

### 1. Game Module Files
- ✅ `admin/backend/server/game/game.model.js` - Database schema
- ✅ `admin/backend/server/game/game.controller.js` - API logic
- ✅ `admin/backend/server/game/game.route.js` - Route definitions
- ✅ Routes registered in `admin/backend/route.js`

### 2. API Endpoints Created

#### Public Endpoints (No Auth Required)
```
GET  /api/game/games              - List all active games
POST /api/game/user-integration   - Validate user before game entry
POST /api/game/play-count         - Increment game play count
```

#### Admin Endpoints (Add Auth Later)
```
GET    /api/game/list             - Get all games (admin panel)
POST   /api/game/create           - Create new game
PUT    /api/game/update/:id       - Update game
DELETE /api/game/delete/:id       - Delete game (soft delete)
PUT    /api/game/toggle-active/:id - Toggle active status
```

#### Existing Balance Update Endpoint
```
POST /api/user/coinAdjust         - Update user balance (already exists!)
```

---

## 🚀 Quick Start

### Step 1: Start Your Server
```bash
cd admin/backend
npm start
```

### Step 2: Add Your First Game

**Option A: Using cURL**
```bash
curl -X POST http://localhost:5000/api/game/create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Lucky Fruit",
    "curl": "https://lucky-fruit.vercel.app",
    "image": "https://funint.site/storage/games/lucky-fruit.png",
    "description": "Spin the wheel and win big prizes!",
    "category": "slots",
    "minBet": 10,
    "maxBet": 5000,
    "order": 1
  }'
```

**Option B: Using Postman**
- Method: POST
- URL: `http://localhost:5000/api/game/create`
- Body (JSON):
```json
{
  "name": "Lucky Fruit",
  "curl": "https://lucky-fruit.vercel.app",
  "image": "https://funint.site/storage/games/lucky-fruit.png",
  "description": "Spin the wheel and win big prizes!",
  "category": "slots",
  "minBet": 10,
  "maxBet": 5000,
  "order": 1
}
```

### Step 3: Test the Integration

#### Test 1: Get Games List
```bash
curl http://localhost:5000/api/game/games
```

**Expected Response:**
```json
{
  "status": true,
  "data": [
    {
      "id": "...",
      "name": "Lucky Fruit",
      "curl": "https://lucky-fruit.vercel.app",
      "image": "https://funint.site/storage/games/lucky-fruit.png",
      "description": "Spin the wheel and win big prizes!",
      "category": "slots",
      "minBet": 10,
      "maxBet": 5000
    }
  ]
}
```

#### Test 2: User Integration (Before Game Entry)
```bash
curl -X POST http://localhost:5000/api/game/user-integration \
  -H "Content-Type: application/json" \
  -d '{
    "token": "YOUR_USER_ID",
    "userid": "YOUR_USER_ID",
    "username": "TestUser",
    "balance": 500
  }'
```

**Expected Response (Success):**
```json
{
  "status": true,
  "data": "successful",
  "user": {
    "id": "...",
    "username": "TestUser",
    "name": "Test User",
    "avatar": "https://...",
    "balance": 1500
  }
}
```

**Expected Response (User Blocked):**
```json
{
  "status": false,
  "message": "User is blocked from games"
}
```

#### Test 3: Update Balance (After Game Win/Loss)
```bash
# User wins 100 coins
curl -X POST http://localhost:5000/api/user/coinAdjust \
  -H "Content-Type: application/json" \
  -d '{
    "uniqueId": "12345678",
    "diamondDelta": 100,
    "detail": "Won in Lucky Fruit - Level 5"
  }'

# User loses 50 coins
curl -X POST http://localhost:5000/api/user/coinAdjust \
  -H "Content-Type: application/json" \
  -d '{
    "uniqueId": "12345678",
    "diamondDelta": -50,
    "detail": "Bet in Lucky Fruit - Round 123"
  }'
```

---

## 🎯 Game Integration Flow

### For External Games (Like Lucky Fruit)

Your external game should follow this flow:

```javascript
// 1. When user clicks "Play Game" in your app
const gameUrl = `https://lucky-fruit.vercel.app?userid=${userId}&token=${token}`;
window.location.href = gameUrl;

// 2. In your game (Lucky Fruit), on page load:
const urlParams = new URLSearchParams(window.location.search);
const userid = urlParams.get('userid');
const token = urlParams.get('token');

// Validate user
const response = await fetch('https://funint.site/api/game/user-integration', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ token, userid })
});

const data = await response.json();

if (!data.status) {
  alert('Access denied: ' + data.message);
  window.location.href = 'https://funint.site'; // Redirect back
  return;
}

// User validated! Store user data
const user = data.user;
console.log('User balance:', user.balance);

// 3. When user places a bet
async function placeBet(amount) {
  const response = await fetch('https://funint.site/api/user/coinAdjust', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      uniqueId: user.uniqueId, // You need to get this from user data
      diamondDelta: -amount,
      detail: `Bet in Lucky Fruit - Round ${roundNumber}`
    })
  });
  
  const result = await response.json();
  if (result.status) {
    user.balance = result.user.diamond;
    updateBalanceUI(user.balance);
  }
}

// 4. When user wins
async function addWinnings(amount) {
  const response = await fetch('https://funint.site/api/user/coinAdjust', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      uniqueId: user.uniqueId,
      diamondDelta: amount,
      detail: `Won in Lucky Fruit - Level ${level}`
    })
  });
  
  const result = await response.json();
  if (result.status) {
    user.balance = result.user.diamond;
    updateBalanceUI(user.balance);
  }
}
```

---

## 📱 Mobile App Integration (Android)

### In Your Android App

```java
// 1. When user clicks game
String gameUrl = game.getCurl() + "?userid=" + userId + "&token=" + token;
Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(gameUrl));
startActivity(intent);

// OR use WebView for in-app experience
WebView webView = findViewById(R.id.webView);
webView.loadUrl(gameUrl);
```

### Add Game List to Your App

```java
// Retrofit API interface
@GET("game/games")
Call<GameListResponse> getGames();

// In your Activity/Fragment
RetrofitBuilder.create().getGames().enqueue(new Callback<GameListResponse>() {
    @Override
    public void onResponse(Call<GameListResponse> call, Response<GameListResponse> response) {
        if (response.isSuccessful() && response.body() != null) {
            List<Game> games = response.body().getData();
            // Display games in RecyclerView
            gameAdapter.setGames(games);
        }
    }
    
    @Override
    public void onFailure(Call<GameListResponse> call, Throwable t) {
        Log.e(TAG, "Failed to load games", t);
    }
});
```

---

## 🔐 Security Considerations

### Current Implementation
- ✅ User validation before game entry
- ✅ Block status checking
- ✅ Balance updates with transaction history
- ⚠️ Simple token validation (token = userId)

### Recommended Improvements

1. **JWT Token Authentication**
```javascript
// Generate JWT when user logs in
const jwt = require('jsonwebtoken');
const token = jwt.sign(
  { userId: user._id, username: user.username },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);

// Verify JWT in user-integration
const decoded = jwt.verify(token, process.env.JWT_SECRET);
if (decoded.userId !== userid) {
  return res.status(200).json({ status: false, message: 'Invalid token' });
}
```

2. **Rate Limiting**
```javascript
const rateLimit = require('express-rate-limit');

const gameLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

router.post('/user-integration', gameLimiter, GameController.userIntegration);
```

3. **CORS Configuration**
```javascript
// In admin/backend/index.js
const cors = require('cors');

app.use(cors({
  origin: [
    'https://lucky-fruit.vercel.app',
    'https://your-other-game.com'
  ],
  credentials: true
}));
```

---

## 📊 Database Schema

### Games Collection
```javascript
{
  _id: ObjectId("..."),
  name: "Lucky Fruit",
  curl: "https://lucky-fruit.vercel.app",
  image: "https://funint.site/storage/games/lucky-fruit.png",
  description: "Spin the wheel and win big prizes!",
  isActive: true,
  isDelete: false,
  minBet: 10,
  maxBet: 5000,
  category: "slots",
  order: 1,
  playCount: 0,
  createdAt: ISODate("2026-04-17T..."),
  updatedAt: ISODate("2026-04-17T...")
}
```

### Wallet Collection (Transaction History)
```javascript
{
  _id: ObjectId("..."),
  userId: ObjectId("..."),
  diamond: 150,
  isIncome: true,
  type: 10, // 10 = game transaction
  note: "Won in Lucky Fruit - Level 5",
  date: "4/17/2026, 10:30:00 AM"
}
```

---

## 🐛 Troubleshooting

### Issue: "Cannot find module './server/game/game.route'"
**Solution**: Make sure you created all three files:
- `admin/backend/server/game/game.model.js`
- `admin/backend/server/game/game.controller.js`
- `admin/backend/server/game/game.route.js`

### Issue: "User not found" when testing user-integration
**Solution**: Use a real user ID from your database. Get one by:
```bash
# In MongoDB shell
db.users.findOne({}, {_id: 1})
```

### Issue: "uniqueId is required" when calling coinAdjust
**Solution**: The coinAdjust endpoint uses `uniqueId` (the 8-digit number), not `_id`. Get it from:
```bash
# In MongoDB shell
db.users.findOne({}, {uniqueId: 1})
```

### Issue: CORS error when calling from external game
**Solution**: Add CORS middleware in `admin/backend/index.js`:
```javascript
const cors = require('cors');
app.use(cors());
```

---

## 📝 Next Steps

### 1. Add Admin Panel UI
Create admin pages to:
- View all games
- Add new games
- Edit game details
- Toggle active status
- View play statistics

### 2. Add Game Statistics
Track:
- Total plays per game
- Total bets placed
- Total winnings paid
- Most popular games
- Revenue per game

### 3. Add Game Categories
Create category pages:
- Casino games
- Slot games
- Card games
- Puzzle games
- Arcade games

### 4. Add User Game History
Track per user:
- Games played
- Total bets
- Total winnings
- Favorite games

---

## 🎉 Summary

You now have:
✅ Complete game integration system
✅ Two required API endpoints (`/games` and `/user-integration`)
✅ Balance update API (already existed)
✅ Admin endpoints for game management
✅ Database schema for games
✅ Transaction history tracking

**Your games can now**:
- Be listed in your app
- Validate users before entry
- Update user balances in real-time
- Track all transactions with history

**Ready to integrate your first game!** 🚀
