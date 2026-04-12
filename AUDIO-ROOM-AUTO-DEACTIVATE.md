# Audio Room Auto-Deactivate Feature

## Overview
Audio rooms with 0 viewers automatically hide from home feed. Only rooms with active viewers (view count > 0) are shown. Room creator can reactivate by clicking video icon in navbar.

## Backend Changes ✅ DEPLOYED

### 1. Database Model (`liveUser.model.js`)
Added new field:
```javascript
isActive: { type: Boolean, default: true }
```

### 2. API Endpoints (`liveUser.controller.js`)

#### Toggle Room Status
```
POST /api/liveUser/toggleRoomStatus
Body: { liveUserId, isActive }
```

#### Get Live Users (Modified)
Audio rooms now show only if:
1. `isActive: true` 
2. **AND** `view` array has at least one user with `isAdd: true` (view count > 0)
3. **AND** (host exists OR seat has users)

Applied to both "All" and "AudioLive" types.

**Filter Logic:**
```javascript
{
  audio: true,
  isActive: true,
  $and: [
    {
      $or: [
        { isHostExists: true },
        { seat: { $elemMatch: { userId: { $ne: null } } } }
      ]
    },
    { view: { $elemMatch: { isAdd: true } } } // At least 1 viewer
  ]
}
```

### 3. Routes (`liveUser.route.js`)
```javascript
router.post("/toggleRoomStatus", checkAccessWithKey(), LiveUserController.toggleRoomStatus);
```

### 4. Deployment Status
- ✅ Code pushed to GitHub (commit: 5cdbed2)
- ✅ Server deployed successfully
- ✅ PM2 restarted (admin-backend process ID: 0, status: online)
- ✅ All services running: admin-backend, agency, ferrywheel, host, roulette, teenpatti
- ✅ Frontend built and copied to backend/public

## Android Implementation (TODO)

### 1. Socket Event - View Count Monitoring
In `HostLiveAudioActivity.java`:
- Listen to `viewListener` socket event
- When view count reaches 0, call deactivate API
- Show toast: "Room deactivated - no viewers"

### 2. Navbar Video Icon Click
In MainActivity or Home:
- When room creator clicks video icon
- Check if user has inactive audio room
- If yes, call activate API
- Navigate to audio room

### 3. API Calls
```java
// Deactivate room
POST /api/liveUser/toggleRoomStatus
{ "liveUserId": "xxx", "isActive": false }

// Activate room  
POST /api/liveUser/toggleRoomStatus
{ "liveUserId": "xxx", "isActive": true }
```

## Flow

### Auto-Deactivate Flow:
1. User joins audio room → view count increases
2. User leaves → view count decreases
3. Last user leaves → view count = 0
4. Socket emits view count update
5. Host receives update → calls deactivate API
6. Room `isActive` = false
7. Room disappears from home feed

### Manual Activate Flow:
1. Room creator opens app
2. Clicks video icon in navbar
3. App checks for inactive audio room
4. If found, calls activate API
5. Room `isActive` = true
6. Room appears in home feed again
7. Navigate to audio room

## Testing

### Backend:
```bash
# Test toggle API
curl -X POST http://localhost:5000/api/liveUser/toggleRoomStatus \
  -H "Content-Type: application/json" \
  -d '{"liveUserId": "xxx", "isActive": false}'

# Verify room not in feed
curl http://localhost:5000/api/liveUser?userId=xxx&type=AudioLive
```

### Android:
1. Create audio room as host
2. Join with another user
3. Leave with all users
4. Verify room disappears from feed
5. Click video icon as creator
6. Verify room reappears and opens

## Notes
- Only audio rooms are affected (audio: true)
- Video live streams not affected
- Room data persists when deactivated
- Creator can reactivate anytime
- Automatic deactivation prevents empty rooms in feed
