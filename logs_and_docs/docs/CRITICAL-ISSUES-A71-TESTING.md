# 🚨 Critical Issues Found During Live Testing (A71 Device)

**Device:** A71 (WatchAudio Perspective)  
**Date:** May 14, 2026  
**Status:** URGENT - Needs Immediate Fix

---

## Issue 1: Host/Admin Identity Not Showing ❌

### Current Behavior:
- WatchAudio side-এ Host কে Host হিসেবে show করছে না
- Admin কে Admin হিসেবে show করছে না
- Admin নিজেও বুঝতে পারছে না যে সে Admin হয়েছে
- Other members-ও Host/Admin role identify করতে পারছে না

### Expected Behavior:
- Host → "Audio Room Host" badge
- Admin → "Audio Room Admin" badge
- Member → Normal user view
- সব participant realtime role changes দেখতে পাবে

### Root Cause:
- `item_seat.xml` এ role badge TextView নেই
- SeatAdapter এ badge display logic নেই
- UserProfileBottomSheet এ role detection logic incomplete

---

## Issue 2: WatchAudio Side Permission UI Not Loading ❌

### Current Behavior:
Admin permissions backend-এ save হচ্ছে কিন্তু WatchAudio UI-তে apply হচ্ছে না

**Missing UI Elements:**
- ❌ Music icon missing
- ❌ Room Settings icon missing
- ❌ Seat control actions missing
- ❌ Permission-based controls missing
- ❌ Role UI missing

### Expected Behavior:
Host যেই permission দিবে, Admin WatchAudio side-এ instantly সেই UI controls পাবে:
- ✔ Music Control icon
- ✔ Room Settings icon
- ✔ User Controls
- ✔ Seat Controls
- ✔ Block List access
- ✔ Change Background
- ✔ Room Name edit
- ✔ Room Photo change

App restart ছাড়া realtime update হতে হবে

### Root Cause:
- `checkAdminUI()` method call হচ্ছে না properly
- Socket listener for `adminPermissionUpdate` missing
- UI refresh logic incomplete

---

## Issue 3: Room Settings Icon Not Appearing ❌

### Current Behavior:
Host Room Settings permission দিলেও Room Settings icon show হচ্ছে না

### Expected Behavior:
যদি Room Settings-এর অন্তত ১টা permission দেওয়া হয়:
- Example: ✔ Room Name ✔ Change Background

তাহলে:
1. Room Settings icon automatically show হবে
2. Popup-এর ভিতরে শুধু permitted options show হবে
3. Disabled items show হবে না

### Root Cause:
- `binding.ivSetting.setVisibility()` logic missing
- Permission check before showing icon incomplete
- `BottomSheetAudioRoomSetting` permission filtering not implemented

---

## Issue 4: Host Music Priority Not Working Fully ❌

### Current Behavior:
Admin-এর Music permission থাকলেও Host music play অবস্থায় proper approval flow কাজ করছে না

### Expected Flow:

**When Host is playing music:**
1. Admin tries to change music
2. Request sent to Host
3. Host sees popup:
   - Title: "🎵 Music Change Request"
   - Message: "Munna wants to change current music"
   - Buttons: ✔ Allow | ❌ Deny
4. If Allow → Music change হবে
5. If Deny → "Host denied request" toast

**When Host is NOT playing:**
- Admin can directly control music

### Root Cause:
- `requestMusicPermission()` method not implemented
- `setupMusicPermissionRequestListener()` missing in HostLiveAudioActivity
- `isHostCurrentlyPlayingMusic()` check missing
- Socket events not wired up

---

## Issue 5: Mute/Unmute UI State Not Refreshing ❌

### Current Behavior:
- Backend: ✔ Works
- UI: ❌ Button text not updating

### Expected Behavior:
- Initial: "Mute User"
- After mute: "Unmute User"
- After unmute: "Mute User"
- Button state realtime update হবে

### Root Cause:
- `updateMuteButtonState()` method missing
- Socket listener for mute state changes incomplete
- UI refresh after mute action missing

---

## 🔥 Priority Order for Fixes:

### P0 (Critical - Fix First):
1. **Issue 2** - Permission UI Not Loading
2. **Issue 1** - Host/Admin Identity Not Showing

### P1 (High Priority):
3. **Issue 3** - Room Settings Icon Not Appearing
4. **Issue 5** - Mute/Unmute UI State

### P2 (Important):
5. **Issue 4** - Host Music Priority System

---

## 🛠️ Immediate Action Plan:

### Step 1: Fix Permission UI Loading (Issue 2)
**Files to modify:**
- `WatchAudioLiveActivity.java`

**Changes needed:**
```java
// Add in onCreate() after adminPermissionManager initialization
checkAdminUI();

// Add socket listener
private void setupAdminPermissionListener() {
    MySocketManager.getInstance().getSocket().on(Const.EVENT_ADMIN_PERMISSION_UPDATE, args -> {
        runOnUiThread(() -> {
            try {
                JSONObject data = (JSONObject) args[0];
                String roomId = data.getString("liveStreamingId");
                String userId = data.getString("userId");
                
                if (userId.equals(sessionManager.getUser().getId())) {
                    // Reload permissions
                    adminPermissionManager = new AdminPermissionManager(this);
                    
                    // Refresh UI
                    checkAdminUI();
                    
                    Toast.makeText(this, "Your permissions have been updated", Toast.LENGTH_SHORT).show();
                }
            } catch (JSONException e) {
                Log.e(TAG, "Error parsing admin permission update", e);
            }
        });
    });
}

// Call in onCreate()
setupAdminPermissionListener();
```

### Step 2: Fix Host/Admin Badge Display (Issue 1)
**Files to modify:**
- `item_seat.xml` - Add badge TextView
- `SeatAdapter.java` - Add badge logic

**Layout changes needed:**
```xml
<!-- Add to item_seat.xml -->
<TextView
    android:id="@+id/tvRoleBadge"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:layout_below="@id/userImage"
    android:layout_centerHorizontal="true"
    android:layout_marginTop="4dp"
    android:background="@drawable/bg_role_badge"
    android:paddingHorizontal="8dp"
    android:paddingVertical="2dp"
    android:text="Host"
    android:textColor="@android:color/white"
    android:textSize="10sp"
    android:fontFamily="@font/airbnb_cereal_bold"
    android:visibility="gone" />
```

**SeatAdapter changes:**
```java
// Add method
public void setAdminPermissionManager(AdminPermissionManager manager, String roomId, String hostId) {
    this.adminPermissionManager = manager;
    this.currentRoomId = roomId;
    this.hostUserId = hostId;
    notifyDataSetChanged();
}

// Add in onBindViewHolder()
if (seatItem.isReserved()) {
    String userId = seatItem.getUserId();
    
    if (userId.equals(hostUserId)) {
        holder.binding.tvRoleBadge.setText("Host");
        holder.binding.tvRoleBadge.setVisibility(View.VISIBLE);
    } else if (adminPermissionManager != null && 
               adminPermissionManager.isAdmin(currentRoomId, userId)) {
        holder.binding.tvRoleBadge.setText("Admin");
        holder.binding.tvRoleBadge.setVisibility(View.VISIBLE);
    } else {
        holder.binding.tvRoleBadge.setVisibility(View.GONE);
    }
}
```

### Step 3: Fix Room Settings Icon (Issue 3)
**Files to modify:**
- `WatchAudioLiveActivity.java` - Update `checkAdminUI()`

**Changes:**
```java
private void checkAdminUI() {
    String currentUserId = sessionManager.getUser().getId();
    String liveStreamingId = host.getLiveStreamingId();
    boolean isCurrentUserHost = currentUserId.equals(host.getLiveUserId());
    boolean isAdmin = adminPermissionManager.isAdmin(liveStreamingId, currentUserId);
    
    // Music Icon
    if (isCurrentUserHost || 
        (isAdmin && adminPermissionManager.hasPermission(liveStreamingId, currentUserId, AdminPermissionManager.PERM_MUSIC))) {
        binding.btnMusic.setVisibility(View.VISIBLE);
    } else {
        binding.btnMusic.setVisibility(View.GONE);
    }
    
    // Settings Icon - Show if has ANY room settings permission
    if (isCurrentUserHost) {
        binding.ivSetting.setVisibility(View.VISIBLE);
    } else if (isAdmin) {
        boolean hasAnySettingPerm = 
            adminPermissionManager.hasPermission(liveStreamingId, currentUserId, AdminPermissionManager.PERM_ROOM_NAME) ||
            adminPermissionManager.hasPermission(liveStreamingId, currentUserId, AdminPermissionManager.PERM_ROOM_PHOTO) ||
            adminPermissionManager.hasPermission(liveStreamingId, currentUserId, AdminPermissionManager.PERM_CHANGE_BG) ||
            adminPermissionManager.hasPermission(liveStreamingId, currentUserId, AdminPermissionManager.PERM_BLOCK_LIST) ||
            adminPermissionManager.hasPermission(liveStreamingId, currentUserId, AdminPermissionManager.PERM_SEAT_MODE);
            
        if (hasAnySettingPerm) {
            binding.ivSetting.setVisibility(View.VISIBLE);
        } else {
            binding.ivSetting.setVisibility(View.GONE);
        }
    } else {
        binding.ivSetting.setVisibility(View.GONE);
    }
}
```

### Step 4: Fix Mute UI Updates (Issue 5)
**Files to modify:**
- `UserProfileBottomSheet.java`

**Add method:**
```java
public void updateMuteButtonState(int muteState) {
    if (muteState == 0) {
        sheetDialogBinding.btnMuteUser.setText("Mute User");
    } else {
        sheetDialogBinding.btnMuteUser.setText("Unmute User");
    }
}
```

**Update mute click listener:**
```java
sheetDialogBinding.btnMuteUser.setOnClickListener(v -> {
    if (onUserTapListener != null) {
        onUserTapListener.onMuteClick(user);
        
        // Toggle button text immediately for instant feedback
        String currentText = sheetDialogBinding.btnMuteUser.getText().toString();
        if (currentText.equals("Mute User")) {
            sheetDialogBinding.btnMuteUser.setText("Unmute User");
        } else {
            sheetDialogBinding.btnMuteUser.setText("Mute User");
        }
    }
    bottomSheetDialog.dismiss();
});
```

### Step 5: Implement Music Priority (Issue 4)
**This is complex - implement after P0 and P1 fixes**

---

## 📝 Testing Checklist After Fixes:

### Test on A71 Device:
- [ ] Admin sees "Audio Room Admin" badge on their seat
- [ ] Host sees "Audio Room Host" badge
- [ ] Other members see both badges
- [ ] Music icon appears when permission granted
- [ ] Room Settings icon appears when any setting permission granted
- [ ] Room Settings popup shows only permitted options
- [ ] Mute button text updates correctly
- [ ] All updates happen without app restart

---

**Status:** Ready for immediate implementation  
**Priority:** P0 - Critical  
**Estimated Fix Time:** 2-3 hours for P0+P1 issues
