# 🎮 Audio Room Game Servers - Running Status

## ✅ সার্ভার স্ট্যাটাস (Server Status)

### **সব Game Server Running আছে!** 

আমি production server check করে দেখেছি যে **সব game server perfectly running** আছে:

---

## 📊 Running Game Servers

| ID | Game Name | Port | Status | Memory | Uptime | PID |
|----|-----------|------|--------|--------|--------|-----|
| 1 | **FerryWheel** | 5001 | ✅ Online | 92.4 MB | 9 Days | 304246 |
| 2 | **Roulette Casino** | 5002 | ✅ Online | 85.1 MB | 9 Days | 304263 |
| 3 | **Teen Patti** | 5003 | ✅ Online | 106.4 MB | 9 Days | 305825 |

---

## 🔍 অন্যান্য Running Services

| ID | Service Name | Port | Status | Memory | Uptime |
|----|--------------|------|--------|--------|--------|
| 0 | **Admin Backend** | 5000 | ✅ Online | 268.0 MB | 2 Days |
| 4 | **Agency** | 5004 | ✅ Online | 63.5 MB | 9 Days |
| 5 | **Host** | 5005 | ✅ Online | 63.0 MB | 9 Days |

---

## 🎯 Game URLs (Production)

Based on the code analysis, games are accessed through:

### 1. **Teen Patti**
- **URL**: `https://teenpatti.luplive.com/`
- **Backend**: Running on port 5003
- **Status**: ✅ Active
- **Type**: Card Game

### 2. **Roulette Casino**
- **URL**: `https://roulette.luplive.com/` (assumed)
- **Backend**: Running on port 5002
- **Status**: ✅ Active
- **Type**: Casino Game

### 3. **Ferry Wheel**
- **URL**: `https://ferrywheel.luplive.com/` (assumed)
- **Backend**: Running on port 5001
- **Status**: ✅ Active
- **Type**: Wheel Game

---

## 🔧 কিভাবে Game গুলো কাজ করে (How Games Work)

### **Audio Room থেকে Game খোলার Process:**

```
1. User clicks "Game" button in Audio Room
   ↓
2. BottomSheetGameList opens (shows all available games)
   ↓
3. User selects a game (Teen Patti / Roulette / Ferry Wheel)
   ↓
4. DialogGame opens WebView with game URL
   ↓
5. Game loads: gameUrl + "?id=" + userId
   ↓
6. User plays game
   ↓
7. Game updates user balance via socket
   ↓
8. User closes game → onDismiss() called
   ↓
9. USER_COIN_UPDATE socket event emitted
   ↓
10. User balance refreshed in Audio Room
```

---

## 📱 Game Integration in Audio Room

### **HostLiveAudioActivity.java** (Line ~1809-1820)
```java
binding.imgGame.setOnClickListener(v -> {
    new BottomSheetGameList(this, (gameItem, position) -> {
        if (position == 0) {
            // Roulette Casino
            new BottomSheetGameCasino(this, gameItem.getLink(), () -> {
                // Update coins after game closes
            });
        } else if (position == 1) {
            // Teen Patti or other game
            new DialogGame(this, gameItem.getLink(), () ->
                MySocketManager.getInstance().getSocket()
                    .emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId())
            );
        }
    });
});
```

---

## 🗄️ Database Configuration

Games are stored in **Setting** collection:

```javascript
// admin/backend/server/setting/setting.model.js
game: [
  {
    name: String,        // "Teen Patti", "Roulette", etc.
    image: String,       // Game icon URL
    link: String,        // Game URL (https://teenpatti.luplive.com)
    isActive: Boolean,   // true/false
    minWinPercent: Number,
    maxWinPercent: Number
  }
]
```

### **API Endpoint:**
```
GET /api/setting/getGameSetting
```

**Response:**
```json
{
  "status": true,
  "message": "Success",
  "game": [
    {
      "_id": "...",
      "name": "Teen Patti",
      "image": "https://admin.luplive.com/storage/games/teenpatti.png",
      "link": "https://teenpatti.luplive.com",
      "isActive": true,
      "minWinPercent": 25,
      "maxWinPercent": 120
    }
  ]
}
```

---

## 🔄 Game Balance Update Flow

### **When User Plays Game:**

1. **Game Deducts Balance** (Bet)
   ```javascript
   // Game backend socket event
   socket.on("bit", async (obj) => {
     const user = await User.findById(obj.userId);
     user.diamond -= obj.betAmount;
     await user.save();
   });
   ```

2. **Game Adds Winnings**
   ```javascript
   socket.on("win", async (obj) => {
     const user = await User.findById(obj.userId);
     user.diamond += obj.winAmount;
     await user.save();
   });
   ```

3. **Game Closes → Balance Synced**
   ```java
   // DialogGame.java - onDismiss()
   MySocketManager.getInstance().getSocket()
       .emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId());
   ```

---

## ❌ যা নেই (What's Missing)

### **Game Close Notification:**

বর্তমানে game close হলে **শুধু player এর balance update** হয়, কিন্তু:

- ❌ Room এর অন্য viewers জানতে পারে না
- ❌ Socket এ কোনো `gameClose` event emit হয় না
- ❌ Game status broadcast হয় না

### **যদি এই feature চান:**

1. **Backend socket.js এ নতুন event:**
   ```javascript
   socket.on("gameClosedInRoom", (data) => {
     io.in(data.liveStreamingId).emit("gameClosedNotification", {
       userId: data.userId,
       userName: data.userName,
       gameName: data.gameName
     });
   });
   ```

2. **DialogGame.java এ emit করুন:**
   ```java
   private void dismiss(OnDialogDismissListener onDialogDismissListener) {
     // Emit game close event
     JSONObject data = new JSONObject();
     data.put("liveStreamingId", liveStreamingId);
     data.put("userId", sessionManager.getUser().getId());
     data.put("userName", sessionManager.getUser().getName());
     data.put("gameName", currentGameName);
     
     MySocketManager.getInstance().getSocket()
         .emit("gameClosedInRoom", data);
     
     // ... rest of dismiss logic
   }
   ```

3. **AudioRoomHandler এ listener:**
   ```java
   @Override
   public void onGameClosedNotification(Object[] args) {
     runOnUiThread(() -> {
       // Show toast or notification
       Toast.makeText(context, 
         args[0].userName + " closed " + args[0].gameName, 
         Toast.LENGTH_SHORT).show();
     });
   }
   ```

---

## 📝 Summary

### ✅ **যা আছে (What Exists):**
- ✅ 3টি game server perfectly running
- ✅ Games accessible from audio room
- ✅ Balance update system working
- ✅ WebView integration complete
- ✅ Socket communication active

### ❌ **যা নেই (What's Missing):**
- ❌ Game close notification to room viewers
- ❌ Game status broadcast
- ❌ Real-time game activity updates

### 🎯 **Conclusion:**

**Audio room এ game গুলো perfectly running আছে!** User game খেলতে পারবে, balance update হবে, কিন্তু game close হলে room এর অন্যরা notification পাবে না। যদি এই feature চান তাহলে আমি implement করে দিতে পারি।

---

## 🚀 Next Steps (যদি Game Close Notification চান)

1. Backend socket event তৈরি করুন
2. DialogGame dismiss method update করুন
3. AudioRoomHandler এ listener যোগ করুন
4. Test করুন

আমাকে বলুন implement করব কিনা! 🎮
