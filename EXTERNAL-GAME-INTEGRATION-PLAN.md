# 🎮 External Game Integration - Complete Analysis & Plan

## 📊 Current System Analysis

### **1. Existing Game System**

#### **Setting Model** (`admin/backend/server/setting/setting.model.js`)
```javascript
game: [
  {
    name: String,        // "Teen Patti", "Roulette"
    image: String,       // Game icon URL
    link: String,        // Game URL
    isActive: Boolean,
    minWinPercent: Number,
    maxWinPercent: Number
  }
]
```

**Current Games:**
- Teen Patti: `https://teenpatti.luplive.com`
- Roulette: `https://roulettecasino.luplive.com`
- Ferry Wheel: `https://ferrywheel.luplive.com`

**How it works:**
- Games stored in Setting collection
- Fetched via `/api/setting/getGameSetting`
- Android app loads from SessionManager

---

### **2. Balance Update API** ✅ **Already Exists!**

#### **Endpoint:** `POST /api/user/coinAdjust`
**Location:** `admin/backend/server/user/user.controller.js` (line 1862)

**Request:**
```json
{
  "uniqueId": "12345678",
  "diamondDelta": 100,
  "detail": "Won in Lucky Fruit game"
}
```

**Response:**
```json
{
  "status": true,
  "message": "Success",
  "user": {
    "_id": "...",
    "diamond": 600,
    "username": "Alex"
  }
}
```

**Features:**
- ✅ Accepts positive (win) or negative (bet) amounts
- ✅ Never goes below zero
- ✅ Creates wallet transaction history
- ✅ Updates user balance immediately

---

### **3. Android App Game Loading**

#### **Current Flow:**

```
User clicks Game Icon
    ↓
BottomSheetGameList opens
    ↓
Fetches games from SessionManager.getSetting().getGame()
    ↓
User selects game
    ↓
DialogGame opens WebView
    ↓
Loads: gameUrl + "?id=" + userId
    ↓
Game plays
    ↓
On close: USER_COIN_UPDATE socket event
```

**Files Involved:**
1. `BottomSheetGameList.java` - Shows game list
2. `DialogGame.java` - WebView for game
3. `SettingRoot.java` - Game model
4. `SessionManager.java` - Stores settings

---

## 🎯 External Game Requirements

### **From Your Specification:**

#### **1. GET /api/games**
```json
{
  "status": true,
  "data": [
    {
      "id": 5,
      "name": "Lucky Fruit",
      "curl": "https://lucky-fruit.vercel.app",
      "image": "...",
      "description": "..."
    }
  ]
}
```

#### **2. POST /api/user-integration**
```json
Request: {
  "token": "187871878",
  "userid": "2",
  "username": "Alex",
  "avatar": "https://company.com/path",
  "balance": 500
}

Response: {
  "status": true,
  "data": "successful"
}
```

#### **3. Game URL Format**
```
https://lucky-fruit.vercel.app?userid=2&token=187871878
```

#### **4. Balance Update API**
**Already exists:** `POST /api/user/coinAdjust`

---

## 🔧 Implementation Plan

### **Phase 1: Backend API Setup**

#### **Step 1.1: Create Game Module**

**Files to create:**
1. `admin/backend/server/game/game.model.js` ✅ Created
2. `admin/backend/server/game/game.controller.js` ✅ Created
3. `admin/backend/server/game/game.route.js` ⏳ Need to create

**Step 1.2: Register Routes**

Update `admin/backend/route.js`:
```javascript
const GameRoute = require('./server/game/game.route');
route.use('/game', GameRoute);
```

**Step 1.3: API Endpoints**

```javascript
// Public endpoints (no auth required)
GET  /api/game/games              // Get all active games
POST /api/game/user-integration   // Validate user before game

// Admin endpoints (auth required)
POST   /api/game/create           // Create new game
PUT    /api/game/update/:id       // Update game
DELETE /api/game/delete/:id       // Delete game
```

---

### **Phase 2: Android App Integration**

#### **Step 2.1: Update RetrofitService**

Add new API methods:
```java
@GET("game/games")
Call<GameListResponse> getExternalGames();

@POST("game/user-integration")
Call<UserIntegrationResponse> validateUserForGame(
    @Body UserIntegrationRequest request
);
```

#### **Step 2.2: Create Response Models**

```java
// GameListResponse.java
public class GameListResponse {
    private boolean status;
    private List<ExternalGame> data;
}

// ExternalGame.java
public class ExternalGame {
    private String id;
    private String name;
    private String curl;
    private String image;
    private String description;
}

// UserIntegrationRequest.java
public class UserIntegrationRequest {
    private String token;
    private String userid;
    private String username;
    private String avatar;
    private int balance;
}
```

#### **Step 2.3: Update BottomSheetGameList**

**Current:** Loads games from Setting
**New:** Merge Setting games + External games

```java
// Fetch both sources
List<SettingRoot.Game> settingGames = sessionManager.getSetting().getGame();
List<ExternalGame> externalGames = fetchExternalGames();

// Merge and display
List<GameItem> allGames = new ArrayList<>();
allGames.addAll(settingGames);
allGames.addAll(externalGames);
```

#### **Step 2.4: Update DialogGame**

**Before opening game:**
```java
// 1. Call user-integration API
UserIntegrationRequest request = new UserIntegrationRequest(
    sessionManager.getUser().getId(),
    sessionManager.getUser().getId(),
    sessionManager.getUser().getUsername(),
    sessionManager.getUser().getImage(),
    sessionManager.getUser().getDiamond()
);

RetrofitBuilder.create().validateUserForGame(request)
    .enqueue(new Callback<UserIntegrationResponse>() {
        @Override
        public void onResponse(Call<UserIntegrationResponse> call, 
                             Response<UserIntegrationResponse> response) {
            if (response.isSuccessful() && response.body().isStatus()) {
                // 2. Load game in WebView
                String gameUrl = game.getCurl() + 
                    "?userid=" + userId + 
                    "&token=" + userId;
                webView.loadUrl(gameUrl);
            } else {
                Toast.makeText(context, "Failed to validate user", 
                    Toast.LENGTH_SHORT).show();
            }
        }
        
        @Override
        public void onFailure(Call<UserIntegrationResponse> call, Throwable t) {
            Toast.makeText(context, "Network error", 
                Toast.LENGTH_SHORT).show();
        }
    });
```

---

### **Phase 3: Game Communication**

#### **How External Game Updates Balance:**

**From External Game:**
```javascript
// When user bets
fetch('https://admin.luplive.com/api/user/coinAdjust', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    uniqueId: userUniqueId,
    diamondDelta: -50,  // Deduct 50 coins
    detail: 'Bet in Lucky Fruit - Round 123'
  })
});

// When user wins
fetch('https://admin.luplive.com/api/user/coinAdjust', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    uniqueId: userUniqueId,
    diamondDelta: 150,  // Add 150 coins
    detail: 'Won in Lucky Fruit - Level 5'
  })
});
```

**Android App Receives Update:**
```java
// On game close, refresh balance
MySocketManager.getInstance().getSocket()
    .emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId());
```

---

## 📋 Complete Implementation Checklist

### **Backend:**
- [x] Create Game model
- [x] Create Game controller
- [ ] Create Game routes
- [ ] Register routes in main route file
- [ ] Test GET /api/game/games
- [ ] Test POST /api/game/user-integration
- [ ] Add game to database via admin panel

### **Android App:**
- [ ] Add Retrofit API methods
- [ ] Create response models
- [ ] Update BottomSheetGameList to fetch external games
- [ ] Update DialogGame to call user-integration
- [ ] Test game loading
- [ ] Test balance update
- [ ] Handle errors gracefully

### **Testing:**
- [ ] Add Lucky Fruit game to database
- [ ] Test game list API
- [ ] Test user validation API
- [ ] Test game loading in app
- [ ] Test balance deduction (bet)
- [ ] Test balance addition (win)
- [ ] Test error scenarios

---

## 🔄 Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    USER OPENS AUDIO ROOM                     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    USER CLICKS GAME ICON                     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│              BottomSheetGameList Opens                       │
│  1. Fetch Setting games (TeenPatti, Roulette, FerryWheel)  │
│  2. Fetch External games (GET /api/game/games)              │
│  3. Merge and display all games                             │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                  USER SELECTS "Lucky Fruit"                  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│              DialogGame Prepares to Load                     │
│  1. Call POST /api/game/user-integration                    │
│     - Send: token, userid, username, avatar, balance        │
│     - Receive: validation result                            │
└─────────────────────────────────────────────────────────────┘
                              ↓
                    ┌─────────────────┐
                    │  Validation OK? │
                    └─────────────────┘
                       ↓           ↓
                     YES          NO
                       ↓           ↓
        ┌──────────────────┐   ┌──────────────┐
        │  Load Game URL   │   │ Show Error   │
        │  with userid &   │   │   Message    │
        │     token        │   └──────────────┘
        └──────────────────┘
                ↓
┌─────────────────────────────────────────────────────────────┐
│           Game Loads in WebView                              │
│  URL: https://lucky-fruit.vercel.app?userid=X&token=Y       │
└─────────────────────────────────────────────────────────────┘
                ↓
┌─────────────────────────────────────────────────────────────┐
│                    USER PLAYS GAME                           │
│                                                              │
│  Game calls balance API:                                    │
│  - Bet: POST /api/user/coinAdjust (diamondDelta: -50)      │
│  - Win: POST /api/user/coinAdjust (diamondDelta: +150)     │
└─────────────────────────────────────────────────────────────┘
                ↓
┌─────────────────────────────────────────────────────────────┐
│                    USER CLOSES GAME                          │
│  1. DialogGame.dismiss() called                             │
│  2. Emit USER_COIN_UPDATE socket event                      │
│  3. App refreshes user balance                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Key Differences: Internal vs External Games

### **Internal Games (TeenPatti, Roulette, FerryWheel):**
- Stored in Setting collection
- Hosted on your servers
- Direct socket communication
- Full control over game logic

### **External Games (Lucky Fruit):**
- Stored in separate Game collection
- Hosted on external servers (Vercel)
- HTTP API communication
- Limited control (only balance updates)

### **Unified Experience:**
- Both types shown in same game list
- Same WebView loading mechanism
- Same balance update API
- Seamless user experience

---

## 📝 Next Steps

1. **Create game routes file**
2. **Register routes in main route**
3. **Add Retrofit methods in Android**
4. **Update BottomSheetGameList**
5. **Update DialogGame with validation**
6. **Test complete flow**

---

## 🚀 Benefits of This Approach

✅ **Scalable:** Easy to add more external games
✅ **Secure:** User validation before game entry
✅ **Unified:** Same experience for all games
✅ **Flexible:** External games can be added without app update
✅ **Controlled:** Balance updates go through your API

---

## ⚠️ Important Notes

1. **uniqueId vs _id:**
   - External game uses `userid` (MongoDB _id)
   - Balance API uses `uniqueId` (user's unique identifier)
   - Need to handle conversion

2. **Token:**
   - Currently using user _id as token
   - Consider implementing JWT for better security

3. **Error Handling:**
   - Network failures
   - Invalid user
   - Blocked users
   - Insufficient balance

4. **Testing:**
   - Test with real external game
   - Test balance updates
   - Test error scenarios

---

Ready to implement? Let me know and I'll create all the necessary files! 🎮
