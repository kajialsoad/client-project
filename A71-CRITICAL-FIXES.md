# 🚨 A71 Device - Critical Issues & Fixes

## Live Testing Device: Samsung A71 (WatchAudio Perspective)

---

## Issue 1: Host/Admin Identity Not Showing ❌

### Current Problem:
- WatchAudio side Host কে Host হিসেবে show করছে না
- Admin কে Admin হিসেবে show করছে না  
- Admin নিজেও বুঝতে পারছে না যে সে Admin
- Other members Host/Admin role identify করতে পারছে না

### Root Cause:
- `item_seat.xml` layout এ role badge TextView নেই
- SeatAdapter এ badge display logic নেই
- UserProfileBottomSheet এ role detection logic incomplete

### Fix Required:
1. Add role badge TextView to `item_seat.xml`
2. Implement badge display in SeatAdapter
3. Fix role detection in UserProfileBottomSheet

---

## Issue 2: WatchAudio Side Permission UI Not Loading ❌

### Current Problem:
- Admin permissions backend এ save হচ্ছে কিন্তু UI তে apply হচ্ছে না
- Music icon missing
- Room Settings icon missing
- Seat control actions missing
- Permission-based controls missing

### Root Cause:
- `checkAdminUI()` method call হচ্ছে না properly
- Socket listener for permission updates missing
- UI refresh logic incomplete

### Fix Required:
1. Call `checkAdminUI()` in onCreate and onResume
2. Add socket listener for `adminPermissionUpdate`
3. Refresh UI when permissions change

---

## Issue 3: Room Settings Icon Not Appearing ❌

### Current Problem:
- Host Room Settings permission দিলেও icon show হচ্ছে না

### Root Cause:
- `checkAdminUI()` method এ Room Settings icon visibility logic missing
- Permission check করছে না

### Fix Required:
```java
// In checkAdminUI() method
if (isCurrentUserHost) {
    binding.ivSetting.setVisibility(VISIBLE);
} else if (isAdmin && hasAnyRoomSettingPermission()) {
    binding.ivSetting.setVisibility(VISIBLE);
} else {
    binding.ivSetting.setVisibility(GONE);
}

private boolean hasAnyRoomSettingPermission() {
    String roomId = host.getLiveStreamingId();
    String userId = sessionManager.getUser().getId();
    return adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_ROOM_NAME) ||
           adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_ROOM_PHOTO) ||
           adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_CHANGE_BG) ||
           adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_BLOCK_LIST) ||
           adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_SEAT_MODE);
}
```

---

## Issue 4: Host Music Priority Not Working Fully ❌

### Current Problem:
- Admin এর Music permission থাকলেও Host music play অবস্থায় proper approval flow কাজ করছে না

### Root Cause:
- Music permission request logic not implemented
- Socket events for music permission missing
- Host approval dialog not implemented

### Fix Required:
1. Implement `requestMusicPermission()` in WatchAudioLiveActivity
2. Implement permission request listener in HostLiveAudioActivity
3. Create permission dialog UI
4. Handle approve/deny responses

---

## Issue 5: Mute/Unmute UI State Not Refreshing ❌

### Current Problem:
- Backend mute কাজ করছে কিন্তু UI button text update হচ্ছে না

### Root Cause:
- Mute socket event listener এ UI update logic নেই
- Button state refresh করছে না

### Fix Required:
```java
// In mute socket listener
MySocketManager.getInstance().getSocket().on(Const.EVENT_MUTE_SEAT, args -> {
    runOnUiThread(() -> {
        try {
            JSONObject data = (JSONObject) args[0];
            String userId = data.getString("userId");
            int muteState = data.getInt("isMute");
            
            // Update seat adapter
            if (seatAdapter != null) {
                for (int i = 0; i < seatAdapter.getList().size(); i++) {
                    if (seatAdapter.getList().get(i).getUserId().equals(userId)) {
                        seatAdapter.getList().get(i).setMute(muteState);
                        seatAdapter.notifyItemChanged(i);
                        break;
                    }
                }
            }
            
            // If profile sheet is open for this user, update button
            if (currentOpenProfileUserId != null && currentOpenProfileUserId.equals(userId)) {
                updateMuteButtonInOpenProfile(muteState);
            }
            
        } catch (JSONException e) {
            Log.e(TAG, "Error parsing mute event", e);
        }
    });
});
```

---

## 🔧 Priority Fix Order:

### Priority 1 (Critical - Must Fix First):
1. ✅ Issue 2: Permission UI Loading
2. ✅ Issue 3: Room Settings Icon

### Priority 2 (High - Fix Next):
3. ✅ Issue 1: Host/Admin Badge Display
4. ✅ Issue 5: Mute UI State

### Priority 3 (Medium - Can Fix Later):
5. ✅ Issue 4: Music Priority System

---

## Implementation Plan:

### Step 1: Fix Permission UI Loading (30 mins)
- Add `checkAdminUI()` call in proper lifecycle methods
- Implement socket listener for permission updates
- Test permission icon visibility

### Step 2: Fix Room Settings Icon (15 mins)
- Add `hasAnyRoomSettingPermission()` helper method
- Update `checkAdminUI()` logic
- Test icon visibility with different permissions

### Step 3: Fix Host/Admin Badges (45 mins)
- Create `item_seat.xml` badge layout
- Implement badge display in SeatAdapter
- Update UserProfileBottomSheet role detection
- Test badge visibility

### Step 4: Fix Mute UI State (20 mins)
- Add UI update logic in mute socket listener
- Implement button state refresh
- Test mute/unmute flow

### Step 5: Implement Music Priority (60 mins)
- Add music permission request logic
- Create Host approval dialog
- Implement response handling
- Test full flow

**Total Estimated Time:** ~2.5 hours

---

## Testing Checklist After Fixes:

### Test on A71 Device:
- [ ] Admin sees "Audio Room Admin" badge
- [ ] Host sees "Audio Room Host" badge
- [ ] Music icon appears when permission granted
- [ ] Room Settings icon appears when any setting permission granted
- [ ] Room Settings popup shows only permitted options
- [ ] Mute button text updates correctly
- [ ] Music priority system works (if Host playing)
- [ ] All changes work without app restart

---

**Status:** Ready to implement  
**Device:** Samsung A71  
**Perspective:** WatchAudio (Admin/Member view)  
**Priority:** CRITICAL - Production blocking issues
