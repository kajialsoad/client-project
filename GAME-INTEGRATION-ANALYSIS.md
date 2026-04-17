# Game Integration & Audio Room Analysis

## 📋 Overview
This document provides a complete analysis of:
1. How to integrate external games into your platform
2. How the audio room system works
3. Implementation guide for the game API endpoints

---

## 🎮 PART 1: GAME INTEGRATION SYSTEM

### Current Status
- **Game folder exists**: `admin/backend/server/game/` (currently empty)
- **No game routes registered** in `admin/backend/route.js`
- **Existing games**: TeenPatti and Roulette Casino (separate services)

### Required API Endpoints

#### 1. GET /games - List All Available Games
**Purpose**: Return list of all games available on the platform

**Implementation Location**: `admin/backend/server/game/game.controller.js`

```javascript
// admin/backend/server/game/game.controller.js
const Game = require('./game.model');

exports.getGames = async (req, res) => {
  try {
    const games = await Game.find({ isActive: true, isDelete: false })
      .select('id name curl image description')
      .lean();
    
    return res.status(200).json({
      status: true,
      data: games
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      error: error.message || 'Server Error'
    });
  }
};
```

**Sample Response**:
```json
{
  "status": true,
  "data": [
    {
      "id": 5,
      "name": "Lucky Fruit",
      "curl": "https://lucky-fruit.vercel.app",
      "image": "https://funint.site/storage/games/lucky-fruit.png",
      "description": "Spin and win big prizes!"
    }
  ]
}
```

---

#### 2. POST /user-integration - Validate User Before Game Entry
**Purpose**: Verify user authentication and sync user data before entering game

**Implementation Location**: `admin/backend/server/game/game.controller.js`

```javascript
exports.userIntegration = async (req, res) => {
  try {
    const { token, userid, username, avatar, balance } = req.body;
    
    // Validate required fields
    if (!token || !userid) {
      return res.status(200).json({
        status: false,
        message: 'Token and userid are required'
      });
    }
    
    // Verify user exists
    const User = require('../user/user.model');
    const user = await User.findById(userid);
    
    if (!user) {
      return res.status(200).json({
        status: false,
        message: 'User not found'
      });
    }
    
    // Verify token (you should implement proper JWT verification)
    // For now, using simple token check
    if (token !== user._id.toString()) {
      return res.status(200).json({
        status: false,
        message: 'Invalid token'
      });
    }
    
    // Check if user is blocked from games
    if (user.gameBlock) {
      return res.status(200).json({
        status: false,
        message: 'User is blocked from games'
      });
    }
    
    // Return success with updated user data
    return res.status(200).json({
      status: true,
      data: 'successful',
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        avatar: user.image,
        balance: user.diamond,
        isVIP: user.isVIP
      }
    });
    
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      error: error.message || 'Server Error'
    });
  }
};
```

**Sample Request**:
```json
{
  "token": "187871878",
  "userid": "2",
  "username": "Alex",
  "avatar": "https://company.com/path",
  "balance": 500
}
```

**Sample Response**:
```json
{
  "status": true,
  "data": "successful"
}
```

---

#### 3. Balance Update API (Already Exists!)
**Endpoint**: `POST /user/coinAdjust`
**Location**: `admin/backend/server/user/user.controller.js` (line 1862)

**Purpose**: Update user balance after game wins/losses

**Request Format**:
```json
{
  "uniqueId": "12345678",
  "diamondDelta": 100,
  "detail": "Won in Lucky Fruit game"
}
```

**Parameters**:
- `uniqueId`: User's unique ID (not MongoDB _id)
- `diamondDelta`: Amount to add (positive) or subtract (negative)
- `detail`: Description of the transaction

**Response**:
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

**How Games Should Use This**:
```javascript
// When user wins
await fetch('https://funint.site/api/user/coinAdjust', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    uniqueId: userUniqueId,
    diamondDelta: 150, // Won 150 coins
    detail: 'Won in Lucky Fruit - Level 5'
  })
});

// When user loses/bets
await fetch('https://funint.site/api/user/coinAdjust', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    uniqueId: userUniqueId,
    diamondDelta: -50, // Lost 50 coins
    detail: 'Bet in Lucky Fruit - Round 123'
  })
});
```

---

### Game Model Schema

```javascript
// admin/backend/server/game/game.model.js
const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  curl: {
    type: String,
    required: true,
    unique: true
  },
  image: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isDelete: {
    type: Boolean,
    default: false
  },
  minBet: {
    type: Number,
    default: 10
  },
  maxBet: {
    type: Number,
    default: 10000
  },
  category: {
    type: String,
    enum: ['casino', 'slots', 'card', 'puzzle', 'arcade'],
    default: 'casino'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Game', gameSchema);
```

---

### Game Routes

```javascript
// admin/backend/server/game/game.route.js
const express = require('express');
const router = express.Router();
const GameController = require('./game.controller');

// Public routes
router.get('/games', GameController.getGames);
router.post('/user-integration', GameController.userIntegration);

// Admin routes (add authentication middleware)
router.post('/create', GameController.createGame);
router.put('/update/:id', GameController.updateGame);
router.delete('/delete/:id', GameController.deleteGame);

module.exports = router;
```

**Register in route.js**:
```javascript
// admin/backend/route.js (add this line)
const GameRoute = require('./server/game/game.route');
route.use('/game', GameRoute);
```

---

### Game Entry Flow

```
┌─────────────┐
│   User      │
│  Clicks     │
│   Game      │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│ 1. Call GET /games              │
│    Get list of available games  │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│ 2. Call POST /user-integration  │
│    Validate user & token        │
│    Check if user is blocked     │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│ 3. Redirect to Game URL         │
│    {game_curl}?userid=X&token=Y │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│ 4. Game validates on load       │
│    Checks userid & token        │
│    Loads user balance           │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│ 5. User plays game              │
│    Game calls /user/coinAdjust  │
│    Updates balance in real-time │
└─────────────────────────────────┘
```

---

## 🎙️ PART 2: AUDIO ROOM SYSTEM ANALYSIS

### Architecture Overview

The audio room system is a **real-time voice chat room** with the following components:

1. **Agora RTC Engine** - Real-time voice communication
2. **Socket.IO** - Real-time events and messaging
3. **Seat Management** - Up to 8 seats for speakers
4. **Gift System** - Users can send gifts to hosts/speakers
5. **Music Player** - Background music support

---

### Key Components

#### 1. **Host Live Audio Activity** (`HostLiveAudioActivity.java`)
**Location**: `LupLiveas/app/src/main/java/com/live/luplive/live/activity/HostLiveAudioActivity.java`

**Main Features**:
- Creates and manages audio room
- Handles seat management (8 seats)
- Processes gifts and reactions
- Manages viewer list
- Controls room settings (name, password, welcome message)
- Background music playback

**Key Variables**:
```java
private int viewerCount = 0;              // Number of viewers
private int hostSeatPosition = -1;        // Host seat (-1 = main seat)
private List<MusicModel> addedMusicList;  // Music playlist
private Queue<JSONObject> giftQueue;      // Gift processing queue
private boolean isGiftDisplaying = false; // Gift animation state
```

---

#### 2. **Socket Events** (Audio Room Handler)

**Connection Events**:
- `onConnect()` - Socket connected
- `onDisconnect()` - Socket disconnected
- `onReconnected()` - Reconnect after network issue

**Room Events**:
- `onTotalRoomCoins()` - Updates room total earnings
- `onRoomDeleted()` - Room deleted by admin
- `onRoomForceClose()` - Room closed by host
- `onLiveEndByEnd()` - Live ended by admin

**User Events**:
- `onView()` - Viewer list updated
- `onComment()` - New comment received
- `onGift()` - Gift received
- `onUserCoinUpdate()` - User balance updated

**Seat Events**:
- `onSeatUpdate()` - Seat occupied/freed
- `onMicMute()` - Microphone muted/unmuted
- `onUserKicked()` - User kicked from seat

---

#### 3. **Seat Management System**

**Seat Structure**:
```json
{
  "seatNumber": 1,
  "userId": "user123",
  "userName": "Alex",
  "userImage": "https://...",
  "isMuted": false,
  "isOccupied": true
}
```

**Seat Operations**:
1. **Join Seat**: User requests to sit → Host approves → Agora channel joined
2. **Leave Seat**: User leaves → Seat freed → Agora channel left
3. **Kick User**: Host kicks → User removed → Seat freed
4. **Mute/Unmute**: Host or user can mute microphone

**Seat Adapter** (`SeatAdapter.java`):
- Displays 8 seats in grid layout
- Shows user avatar when occupied
- Shows empty seat icon when free
- Handles click events (join/leave/kick)

---

#### 4. **Gift System**

**Gift Flow**:
```
User selects gift → Socket emits "gift" event → Server processes
→ Updates host balance → Broadcasts to all viewers
→ Gift animation plays → Queue next gift
```

**Gift Processing** (from code):
```java
private void processNextGift() {
    if (!giftQueue.isEmpty()) {
        isGiftDisplaying = true;
        JSONObject giftJson = giftQueue.poll();
        
        // Extract gift data
        GiftRoot.GiftItem giftData = new Gson().fromJson(
            giftJson.get("gift").toString(), 
            GiftRoot.GiftItem.class
        );
        
        // Display gift animation (SVGA or Image)
        if (giftData.getType() == 2) {
            handleSVGAGift(giftLink, giftJson, giftData);
        } else {
            handleImageGift(giftLink, giftData);
        }
        
        // Update host coins
        if (liveUser.getId().equals(sessionManager.getUser().getId())) {
            double currentCoins = Double.parseDouble(binding.tvRcoins.getText().toString());
            double newGiftCoins = giftData.getCoin() * giftData.getCount();
            double updatedCoins = currentCoins + newGiftCoins;
            binding.tvRcoins.setText(RayziUtils.formatCoin(updatedCoins));
        }
        
        // Process next gift after animation
        isGiftDisplaying = false;
        if (!giftQueue.isEmpty()) {
            processNextGift();
        }
    }
}
```

**Gift Types**:
- **Type 1**: Static image gifts (PNG/WEBP)
- **Type 2**: Animated SVGA gifts (full-screen animations)

---

#### 5. **Music Player System**

**Music Features**:
- Add music from device storage
- Play/pause/skip controls
- Music list management
- Background playback during live

**Music Model**:
```java
public class MusicModel {
    private String id;
    private String name;
    private String path;
    private long duration;
    private boolean isPlaying;
}
```

**Music Operations**:
1. **Add Music**: User selects from device → Added to playlist
2. **Play Music**: Agora audio mixing API plays music
3. **Remove Music**: Remove from playlist
4. **Skip**: Play next song in queue

---

### Audio Room Lifecycle

```
┌─────────────────────────────────────────────────────────────┐
│                    AUDIO ROOM LIFECYCLE                      │
└─────────────────────────────────────────────────────────────┘

1. CREATE ROOM
   ├─ Host clicks "Start Audio Live"
   ├─ Server creates LiveUser record
   ├─ Agora channel created
   ├─ Socket room joined
   └─ Room visible in live list

2. VIEWERS JOIN
   ├─ Viewer clicks room
   ├─ Socket emits "join" event
   ├─ Viewer added to viewer list
   ├─ Viewer count updated
   └─ Entry animation plays (if VIP)

3. SEAT MANAGEMENT
   ├─ Viewer requests seat
   ├─ Host approves/rejects
   ├─ If approved: Join Agora channel
   ├─ Seat marked as occupied
   └─ User can speak

4. GIFT SENDING
   ├─ User selects gift
   ├─ Balance deducted
   ├─ Socket emits "gift" event
   ├─ Host balance increased
   ├─ Gift animation plays
   └─ All viewers see animation

5. ROOM END
   ├─ Host clicks "End Live"
   ├─ Socket emits "liveEnd" event
   ├─ All users disconnected
   ├─ Agora channel destroyed
   ├─ Summary page shown
   └─ Room removed from list
```

---

### Socket Event Details

#### Emit Events (Client → Server)
```javascript
// Join room
socket.emit('liveJoin', {
  liveStreamingId: roomId,
  userId: userId
});

// Send gift
socket.emit('gift', {
  giftId: giftId,
  receiverId: hostId,
  count: 1,
  coin: giftCoin
});

// Send comment
socket.emit('comment', {
  liveStreamingId: roomId,
  userId: userId,
  comment: message
});

// Request seat
socket.emit('seatRequest', {
  liveStreamingId: roomId,
  userId: userId,
  seatNumber: seatNum
});
```

#### Listen Events (Server → Client)
```javascript
// Viewer list updated
socket.on('view', (viewers) => {
  updateViewerList(viewers);
});

// Gift received
socket.on('gift', (giftData, sender, receiver) => {
  displayGiftAnimation(giftData);
  updateBalance(receiver);
});

// Comment received
socket.on('comment', (commentData) => {
  addCommentToChat(commentData);
});

// Seat updated
socket.on('seatUpdate', (seatData) => {
  updateSeatUI(seatData);
});
```

---

### Balance Update in Audio Rooms

**When gifts are sent**:
1. Sender's balance deducted immediately
2. Socket emits gift event
3. Server updates both users in database
4. Host's balance increased
5. Both users receive updated balance via socket

**Code from existing games** (TeenPatti/Roulette):
```javascript
// Deduct bet amount
socket.on("bit", async (obj) => {
  const userDb = await updateUser(obj); // Decrements balance
  
  if (userDb && userDb.diamond < 0) {
    userDb.diamond = 0;
    await userDb.save();
    io.emit("start", userDb); // Send updated balance to client
  }
  
  // Update game admin coin pool
  await GameAdminCoin.updateOne(
    {},
    { $inc: { coin: obj.Bit } },
    { upsert: true }
  );
});

// Add winnings
const finalUpdateUser = async (obj) => {
  const userDb = await User.findById(obj.User._id);
  // Balance already updated by game logic
  return userDb;
};
```

---

## 🔧 IMPLEMENTATION STEPS

### Step 1: Create Game Module Files

```bash
# Create necessary files
touch admin/backend/server/game/game.model.js
touch admin/backend/server/game/game.controller.js
touch admin/backend/server/game/game.route.js
```

### Step 2: Implement Game Model
Copy the Game Model Schema from above into `game.model.js`

### Step 3: Implement Game Controller
Copy the controller code from above into `game.controller.js`

### Step 4: Implement Game Routes
Copy the routes code from above into `game.route.js`

### Step 5: Register Routes
Add game routes to `admin/backend/route.js`:
```javascript
const GameRoute = require('./server/game/game.route');
route.use('/game', GameRoute);
```

### Step 6: Test Endpoints

```bash
# Test GET /games
curl http://localhost:5000/api/game/games

# Test POST /user-integration
curl -X POST http://localhost:5000/api/game/user-integration \
  -H "Content-Type: application/json" \
  -d '{"token":"123","userid":"user123","username":"Alex","balance":500}'

# Test POST /user/coinAdjust (already exists)
curl -X POST http://localhost:5000/api/user/coinAdjust \
  -H "Content-Type: application/json" \
  -d '{"uniqueId":"12345678","diamondDelta":100,"detail":"Game win"}'
```

---

## 📊 Database Collections

### Games Collection
```javascript
{
  _id: ObjectId("..."),
  name: "Lucky Fruit",
  curl: "https://lucky-fruit.vercel.app",
  image: "https://funint.site/storage/games/lucky-fruit.png",
  description: "Spin and win!",
  isActive: true,
  isDelete: false,
  minBet: 10,
  maxBet: 10000,
  category: "slots",
  createdAt: ISODate("2026-04-17T...")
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

## 🎯 Summary

### Game Integration
✅ **Balance Update API exists**: `/user/coinAdjust`
✅ **User model has**: `diamond` (balance), `gameBlock` (block status)
✅ **Wallet system**: Tracks all transactions with history
❌ **Game module**: Needs to be created (model, controller, routes)
❌ **Game routes**: Need to be registered in main route file

### Audio Room System
✅ **Fully functional** with Agora RTC
✅ **Socket.IO** for real-time events
✅ **Seat management** (8 seats)
✅ **Gift system** with animations
✅ **Music player** support
✅ **Balance updates** in real-time
✅ **Viewer management** and counting

### Next Steps
1. Create game module files (model, controller, routes)
2. Implement the two required endpoints
3. Register routes in main route file
4. Test with external game
5. Add game admin panel for managing games

---

## 📝 Notes

- All balance updates use the `diamond` field in User model
- Transactions are logged in Wallet collection
- Games should call `/user/coinAdjust` for every bet/win
- Audio rooms use Socket.IO for real-time communication
- Agora handles actual voice transmission
- Gift animations use SVGA format for smooth playback
