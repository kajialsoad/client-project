# Audio Room Navigation Flow Analysis

## Overview
This document provides a comprehensive analysis of the audio room functionality in the Lup Live application, specifically focusing on how users enter, exit, and navigate between audio rooms and the home feed.

**Last Updated:** June 25, 2026  
**Analysis Focus:** User flow when exiting audio rooms and returning to home feed

---

## Key Components

### 1. Core Activities

#### **WatchAudioLiveActivity** (Viewer Mode)
- **Path:** `LupLiveas/app/src/main/java/com/live/luplive/live/activity/WatchAudioLiveActivity.java`
- **Purpose:** Handles viewers joining an audio room
- **Key Methods:**
  - `onBackPressed()` → calls `endLive()`
  - `endLive()` → Shows popup with "Exit" or "Keep in Background" options
  - `confirmEndLive()` → Fully exits the room (leaves Agora channel, clears state)

#### **HostLiveAudioActivity** (Host Mode)
- **Path:** `LupLiveas/app/src/main/java/com/live/luplive/live/activity/HostLiveAudioActivity.java`
- **Purpose:** Handles hosts creating and managing audio rooms
- **Key Methods:**
  - `onBackPressed()` → calls `endLive()`
  - `endLive()` → Shows popup with "Exit" or "Keep in Background" options
  - `confirmedEndLive()` → Fully exits the room
  - `deleteAudioRoom()` → Permanently deletes the audio room

### 2. State Management (SessionManager)

**Path:** `LupLiveas/app/src/main/java/com/live/luplive/SessionManager.java`

#### Key State Variables:

| Variable | Type | Purpose |
|----------|------|---------|
| `isAudioRoomBackground` | boolean | Tracks if audio room is in background mode |
| `isAudioRoomExit` | boolean | Tracks if user has exited the audio room (default: true) |
| `isUserBackgroundLive` | boolean | Tracks if user is actively in background live |
| `liveUserForBackground` | Object | Stores the audio room data for background/resume |
| `isHostKeep` / `isUserKeep` | boolean | Tracks if host/viewer wants to keep room in background |

### 3. Home Feed Integration (LiveFragmentMain)

**Path:** `LupLiveas/app/src/main/java/com/live/luplive/fragments/LiveFragmentMain.java`

#### Key Features:
- **Background Audio Icon:** Shows video/audio icon when `liveUserForBackground != null`
- **Resume Room:** `openSavedAudioRoom()` method allows users to rejoin their background room
- **Click Handler:** Handles click on the background audio icon

### 4. Feed List Navigation (LiveListFragment)

**Path:** `LupLiveas/app/src/main/java/com/live/luplive/fragments/LiveListFragment.java`

#### Logic Flow:
1. Checks if user is in background audio room (`isAudioRoomExit == false`)
2. If in background room and clicking different room → Shows error popup
3. If clicking their own saved room → Allows rejoining
4. If exited (`isAudioRoomExit == true`) → Can join any room

---

## Navigation Flow Diagrams

### User Exit Flow (Viewer)

```
[WatchAudioLiveActivity]
         ↓
    onBackPressed()
         ↓
     endLive()
         ↓
  [Popup: Exit or Keep?]
         ↓
    ┌────────┴────────┐
    ↓                 ↓
[Exit]          [Keep Background]
    ↓                 ↓
confirmEndLive()    FloatingButtonService starts
    ↓                 ↓
- leaveChannel()    - muteLocalAudioStream()
- setIsUserBackgroundLive(false)  - setIsUserBackgroundLive(true)
- saveBooleanValue("isUserKeep", false)  - saveBooleanValue("isUserKeep", true)
- STATUS_LIVE = false  - saveUserAudioBgModel(host)
- finish()          - finish()
    ↓                 ↓
[Home Feed]       [Home Feed + Floating Button]
- No audio icon   - Audio icon visible
                  - Can click to resume
```

### Host Exit Flow

```
[HostLiveAudioActivity]
         ↓
    onBackPressed()
         ↓
     endLive()
         ↓
  [Popup: Exit or Keep?]
         ↓
    ┌────────┴────────┐
    ↓                 ↓
[Exit]          [Keep Background]
    ↓                 ↓
confirmedEndLive()    setRoomActiveStatus(true, true)
    ↓                 ↓
- emit("audioLiveHostRemove")  - saveBooleanValue("isHostKeep", true)
- leaveChannel()      - setIsAudioRoomBackground(true)
- setIsAudioRoomBackground(false)  - setIsAudioRoomExit(false)
- setIsAudioRoomExit(true)  - saveLiveUserForBackground(liveUser)
- saveLiveUserForBackground(liveUser)  - FloatingButtonService starts
- STATUS_LIVE = false  - finish()
- finish()              ↓
    ↓              [Home Feed + Floating Button]
[Home Feed]       - Audio icon visible
- No audio icon   - Can click to resume
```

### Resume Flow (From Home Feed)

```
[LiveFragmentMain]
    ↓
User sees audio icon (layBackgroundAudio)
    ↓
Clicks icon → openSavedAudioRoom()
    ↓
Checks:
- isAdded() && getActivity() != null?
- isUserBackgroundLive? → Show error popup
- liveUserForBackground != null?
- !isOpeningSavedAudioRoom?
    ↓
Creates Intent → HostLiveAudioActivity
    ↓
Passes: liveUserForBackground data
    ↓
Resumes audio room
```

### Join Different Room Flow (From Feed List)

```
[LiveListFragment] - User clicks a room card
         ↓
Checks: isAudioRoomExit?
         ↓
    ┌────────┴────────┐
    ↓                 ↓
[Exit = true]    [Exit = false]
Can join any      In background room
    ↓                 ↓
Join new room    Checks: Same room as background?
                      ↓
                 ┌────────┴────────┐
                 ↓                 ↓
            [Same room]       [Different room]
         Resume own room    Show error popup
                            "Please exit current room"
```

---

## Critical State Transitions

### When User Exits Audio Room (Full Exit):
```java
// WatchAudioLiveActivity.confirmEndLive()
rtcEngine().leaveChannel();
sessionManager.saveBooleanValue("isUserKeep", false);
BaseActivity.STATUS_LIVE = false;
finish();
// Note: liveUserForBackground is NOT cleared here
```

### When User Keeps Audio Room in Background:
```java
// WatchAudioLiveActivity.endLive() → onClickCancel()
sessionManager.setIsUserBackgroundLive(true);
sessionManager.saveUserAudioBgModel(host);
sessionManager.saveBooleanValue("isUserKeep", true);
startService(FloatingButtonService);
finish();
// Room stays active, Agora channel stays connected
```

### When Host Exits Audio Room (Full Exit):
```java
// HostLiveAudioActivity.confirmedEndLive()
socket.emit("audioLiveHostRemove", jsonObject);
if (!isHostKeep) {
    rtcEngine().leaveChannel();
}
sessionManager.setIsAudioRoomBackground(false);
sessionManager.setIsAudioRoomExit(true);
sessionManager.saveLiveUserForBackground(liveUser);
BaseActivity.STATUS_LIVE = false;
finish();
```

### When Host Keeps Audio Room in Background:
```java
// HostLiveAudioActivity.endLive() → onClickCancel()
sessionManager.saveBooleanValue("isHostKeep", true);
setRoomActiveStatus(true, true);
sessionManager.setIsAudioRoomBackground(true);
sessionManager.setIsAudioRoomExit(false);
liveUser.setAudioRoomConfig(audioRoomConfig);
sessionManager.saveLiveUserForBackground(liveUser);
startService(FloatingButtonService);
finish();
```

---

## Socket Events

### Audio Room Socket Events:
| Event Name | Direction | Purpose |
|------------|-----------|---------|
| `audioLiveHostRemove` | Emit | Host ends audio room |
| `EVENT_LESS_PARTICIPATED` | Emit | User leaves a seat/room |
| `EVENT_AUDIO_LIVE_HOST_REMOVE` | Listen | Host removed notification |
| `EVENT_HOST_JOIN_AUDIO_ROOM` | Listen | Host joins audio room |
| `EVENT_ADD_REQUESTED` | Listen/Emit | Seat invitation request |
| `EVENT_MUTE_SEAT` | Listen | Seat muted by host |
| `EVENT_CHANGE_THEME` | Listen | Room theme changed |
| `EVENT_SEND_REACTION` | Listen | Reaction sent in room |
| `USER_COIN_UPDATE` | Listen | User coin balance updated |
| `EVENT_GET_USER` | Listen | Get user info |
| `totalRoomCoins` | Listen | Total room coins update |
| `view` | Listen | View count update |
| `gift` | Listen | Gift received in room |

---

## Handler Interface: AudioRoomHandler

**Path:** `LupLiveas/app/src/main/java/com/live/luplive/socket/AudioRoomHandler.java`

### Methods:
- `onLiveEndByEnd(Object[] args)`
- `onTotalRoomCoins(Object[] args)`
- `onAudioLiveHostRemove(Object[] args)`
- `onView(Object[] args)`
- `onGift(Object[] args)`
- `onChangeTheme(Object[] args)`
- `onMuteSeat(Object[] args)`
- `onLessParticipants(Object[] args)`
- `onAddRequested(Object[] args)`
- `onHostEnter(Object[] args)`
- `onReactionReceived(Object[] args)`
- `onUserCoinUpdate(Object[] args)`

All audio room activities implement this interface and register with `MySocketManager`.

---

## Background Service: FloatingButtonService

**Path:** `LupLiveas/app/src/main/java/com/live/luplive/live/utils/FloatingButtonService.java`

### Purpose:
- Displays floating bubble when audio room is in background
- Allows quick return to audio room
- Maintains Agora connection
- Handles host API calls in background (if host)

### Key Logic:
```java
// Close floating bubble (hide UI only)
if (sessionManager.getIsAudioRoomBackground()) {
    removeFloatingView();
    // Room stays active
}

// Host API call loop
if (sessionManager.getUser().isHost() && sessionManager.getIsAudioRoomBackground()) {
    hostAPICall.startApiCallLoop();
}
```

---

## Related Files

### User Profile Bottom Sheets:
1. **UserProfileBottomSheet.java**
   - Path: `LupLiveas/app/src/main/java/com/live/luplive/live/bottomsheet/UserProfileBottomSheet.java`
   - Method: `show(boolean isHost, User user, String liveStreamingId, boolean isWatchAudioActivity, ...)`
   - Shows user profile with different actions based on context

2. **FakeUserProfileBottomSheet.java**
   - Path: `LupLiveas/app/src/main/java/com/live/luplive/fake/utils/FakeUserProfileBottomSheet.java`
   - Similar functionality for fake/demo mode

### Lucky Bag Helper:
- **LuckyBagUiHelper.java**
  - Path: `LupLiveas/app/src/main/java/com/live/luplive/utils/LuckyBagUiHelper.java`
  - Line 566-568: Clears audio room state on certain events
  ```java
  sessionManager.saveBooleanValue("isUserKeep", false);
  sessionManager.setIsAudioRoomExit(true);
  sessionManager.setIsAudioRoomBackground(false);
  sessionManager.setIsUserBackgroundLive(false);
  sessionManager.saveLiveUserForBackground(null);
  ```

---

## Common Issues & Edge Cases

### Issue 1: User in Background Room Trying to Join Different Room
**Symptom:** Error popup: "You are currently in audioroom, please exit room and watch live"

**Root Cause:** `isAudioRoomExit == false` (user has background room active)

**Solution:**
- User must either fully exit their background room OR
- Click their own background room to resume it

**Code Location:** `LiveListFragment.java` line 259, 276, 311, 326, 336, 394

### Issue 2: Audio Icon Persists After Room Exit
**Symptom:** Audio icon visible on home feed even after exiting

**Root Cause:** `liveUserForBackground` not cleared on full exit

**Current Behavior:** Icon shows if `liveUserForBackground != null`

**Code Location:** `LiveFragmentMain.java` line 140, 289-292

### Issue 3: Resume Room After Full Exit
**Symptom:** User can still see and click audio icon after "Exit"

**Expected:** After "Exit", icon should disappear OR not allow resume

**Actual:** Icon visible and clickable because `liveUserForBackground` is saved even on exit

**Code Location:** 
- `WatchAudioLiveActivity.confirmEndLive()` - doesn't clear `liveUserForBackground`
- `HostLiveAudioActivity.confirmedEndLive()` - saves `liveUserForBackground` even on exit

---

## Recommended Improvements

### 1. Clear Background Data on Full Exit
```java
// In confirmEndLive() - Both Host and Watch activities
if (!sessionManager.getBooleanValue("isUserKeep") && 
    !sessionManager.getBooleanValue("isHostKeep")) {
    sessionManager.saveLiveUserForBackground(null);  // Clear data
}
```

### 2. Hide Icon Based on Exit Status
```java
// In LiveFragmentMain.java
boolean hasAudioRoomData = sessionManager.getLiveUserForBackground() != null 
                          && !sessionManager.getIsAudioRoomExit();
```

### 3. Add Explicit Room Cleanup Method
```java
// In SessionManager.java
public void clearAudioRoomBackground() {
    setIsAudioRoomBackground(false);
    setIsAudioRoomExit(true);
    setIsUserBackgroundLive(false);
    saveLiveUserForBackground(null);
    saveBooleanValue("isUserKeep", false);
    saveBooleanValue("isHostKeep", false);
}
```

---

## Testing Checklist

- [ ] Viewer exits audio room → Icon disappears
- [ ] Viewer keeps audio room → Icon visible, can resume
- [ ] Host exits audio room → Room deleted, icon disappears
- [ ] Host keeps audio room → Room active, icon visible, can resume
- [ ] User with background room tries to join different room → Shows error
- [ ] User with background room clicks same room in feed → Resumes successfully
- [ ] Floating button click → Returns to audio room
- [ ] App killed while room in background → Room state preserved on restart
- [ ] Network disconnection → Reconnection handling
- [ ] Multiple rapid back press → No crashes or duplicate exits

---

## Architecture Notes

### Dependency Graph:
```
Activities (Host/Watch)
    ↓
SessionManager (State)
    ↓
FloatingButtonService (Background)
    ↓
Fragments (Home/Feed)
    ↓
Socket Events (Real-time)
    ↓
Agora RTC Engine (Audio)
```

### Key Design Patterns:
1. **State Management:** Centralized in SessionManager
2. **Event Handling:** Observer pattern via AudioRoomHandler interface
3. **Background Service:** Android Service for floating UI and background operation
4. **Navigation:** Intent-based with data passing via Gson serialization

---

## Conclusion

The audio room system is well-structured with clear separation between host and viewer modes. The main complexity lies in managing the background state and ensuring proper cleanup on exit vs. background mode. The current implementation saves room data even on full exit, which can cause confusion. Implementing the recommended improvements would make the user experience clearer and more intuitive.

**Key Takeaway:** The difference between "Exit" and "Keep in Background" should be reflected in both the state variables AND the data persistence. Currently, `liveUserForBackground` is preserved in both cases, leading to ambiguous states.
