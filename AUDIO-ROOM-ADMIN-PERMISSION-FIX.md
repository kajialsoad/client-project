# Audio Room Admin Permission System - Complete Fix Specification

## 📋 Overview
This document outlines all issues and fixes needed for the Audio Room Admin Permission System to work properly with real-time updates.

## 🔴 Current Issues

### Issue 1: Host/Admin Tags Not Showing Realtime
**Problem:**
- When Host makes someone Admin, the "Audio Room Admin" badge doesn't show on their profile/seat
- Host badge "Audio Room Host" not showing properly
- Other members can't see who is Host/Admin
- No realtime role badge refresh

**Root Cause:**
- `SeatAdapter.setAdminPermissionManager()` method is called but **DOES NOT EXIST**
- No socket event for admin role updates
- No badge display logic in SeatAdapter

### Issue 2: Room Settings Permission Not Working
**Problem:**
- Admin doesn't see Room Settings icon even when given permission
- Room Settings popup doesn't filter options based on permissions
- All options show instead of only permitted ones

**Root Cause:**
- `BottomSheetAudioRoomSetting` has NO permission filtering logic
- Should check `adminPermissionManager.hasPermission()` before showing each option

### Issue 3: Dynamic Permissions Not Applying Realtime
**Problem:**
- Permission changes don't reflect without app restart
- UI doesn't refresh when permissions are updated
- Socket events for permission sync are MISSING

**Root Cause:**
- NO socket events for `adminPermissionUpdate`
- No listener to refresh UI when permissions change
- Permissions only stored locally in SharedPreferences

### Issue 4: Mute/Unmute UI Not Updating
**Problem:**
- Backend mute works but UI text doesn't change
- Button shows "Mute" even after muting
- No visual feedback for mute state changes

**Root Cause:**
- UI not refreshing after mute socket event
- Need to update button text based on current mute state

---

## ✅ Required Fixes

### Fix 1: Implement Socket Events for Admin Permissions

#### Backend Socket Events Needed:
```javascript
// Event names to add in Const.java
EVENT_ADMIN_PERMISSION_UPDATE = "adminPermissionUpdate"
EVENT_ADMIN_ROLE_ASSIGNED = "adminRoleAssigned"
EVENT_ADMIN_ROLE_REMOVED = "adminRoleRemoved"
```

#### Socket Event Structure:
```json
{
  "event": "adminPermissionUpdate",
  "data": {
    "liveStreamingId": "room123",
    "userId": "user456",
    "permissions": ["music_control", "room_settings_access", "change_background"],
    "isAdmin": true
  }
}
```

### Fix 2: Add Host/Admin Badge Display in SeatAdapter

#### Create `setAdminPermissionManager()` method:
```java
public class SeatAdapter {
    private AdminPermissionManager adminPermissionManager;
    private String currentRoomId;
    private String hostUserId;
    
    public void setAdminPermissionManager(AdminPermissionManager manager, String roomId, String hostId) {
        this.adminPermissionManager = manager;
        this.currentRoomId = roomId;
        this.hostUserId = hostId;
        notifyDataSetChanged(); // Refresh all seats
    }
}
```

#### Add Badge Display Logic in `onBindViewHolder()`:
```java
// Check if user is Host
if (seatItem.getUserId().equals(hostUserId)) {
    holder.binding.tvRoleBadge.setText("Host");
    holder.binding.tvRoleBadge.setVisibility(View.VISIBLE);
    holder.binding.tvRoleBadge.setBackgroundResource(R.drawable.bg_host_badge);
}
// Check if user is Admin
else if (adminPermissionManager != null && 
         adminPermissionManager.isAdmin(currentRoomId, seatItem.getUserId())) {
    holder.binding.tvRoleBadge.setText("Admin");
    holder.binding.tvRoleBadge.setVisibility(View.VISIBLE);
    holder.binding.tvRoleBadge.setBackgroundResource(R.drawable.bg_admin_badge);
}
else {
    holder.binding.tvRoleBadge.setVisibility(View.GONE);
}
```

### Fix 3: Add Permission-Based Filtering in BottomSheetAudioRoomSetting

#### Modify Constructor to Accept AdminPermissionManager:
```java
public BottomSheetAudioRoomSetting(
    Context context, 
    PkAudioLiveUserRoot.UsersItem liveUser, 
    RoomSettingListener roomSettingListener,
    AdminPermissionManager adminPermissionManager,
    boolean isHost,
    String currentUserId
)
```

#### Add Permission Filtering Logic:
```java
// Show/hide options based on permissions
if (isHost) {
    // Host sees everything
    audioRoomSettingsBinding.layRoomClose.setVisibility(View.VISIBLE);
    audioRoomSettingsBinding.layWheat.setVisibility(View.VISIBLE);
    audioRoomSettingsBinding.btnPencil.setVisibility(View.VISIBLE);
    // ... all options visible
} else {
    // Admin sees only permitted options
    String roomId = liveUser.getLiveStreamingId();
    
    // Room Name
    if (adminPermissionManager.hasPermission(roomId, currentUserId, AdminPermissionManager.PERM_ROOM_NAME)) {
        audioRoomSettingsBinding.tvName.setEnabled(true);
    } else {
        audioRoomSettingsBinding.tvName.setEnabled(false);
    }
    
    // Room Photo
    if (adminPermissionManager.hasPermission(roomId, currentUserId, AdminPermissionManager.PERM_ROOM_PHOTO)) {
        audioRoomSettingsBinding.btnPencil.setVisibility(View.VISIBLE);
    } else {
        audioRoomSettingsBinding.btnPencil.setVisibility(View.GONE);
    }
    
    // Change Background
    if (adminPermissionManager.hasPermission(roomId, currentUserId, AdminPermissionManager.PERM_CHANGE_BG)) {
        audioRoomSettingsBinding.layChangeBg.setVisibility(View.VISIBLE);
    } else {
        audioRoomSettingsBinding.layChangeBg.setVisibility(View.GONE);
    }
    
    // Block List
    if (adminPermissionManager.hasPermission(roomId, currentUserId, AdminPermissionManager.PERM_BLOCK_LIST)) {
        audioRoomSettingsBinding.layBannedList.setVisibility(View.VISIBLE);
    } else {
        audioRoomSettingsBinding.layBannedList.setVisibility(View.GONE);
    }
    
    // Seat Mode
    if (adminPermissionManager.hasPermission(roomId, currentUserId, AdminPermissionManager.PERM_SEAT_MODE)) {
        audioRoomSettingsBinding.layWheat.setVisibility(View.VISIBLE);
    } else {
        audioRoomSettingsBinding.layWheat.setVisibility(View.GONE);
    }
    
    // Room Close - Admin should NEVER see this
    audioRoomSettingsBinding.layRoomClose.setVisibility(View.GONE);
}
```

### Fix 4: Implement Real-time Permission Updates

#### Add Socket Listener in WatchAudioLiveActivity:
```java
private void setupAdminPermissionListener() {
    MySocketManager.getInstance().getSocket().on("adminPermissionUpdate", args -> {
        runOnUiThread(() -> {
            try {
                JSONObject data = (JSONObject) args[0];
                String roomId = data.getString("liveStreamingId");
                String userId = data.getString("userId");
                boolean isAdmin = data.getBoolean("isAdmin");
                
                if (userId.equals(sessionManager.getUser().getId())) {
                    // This is for current user
                    if (isAdmin) {
                        JSONArray permsArray = data.getJSONArray("permissions");
                        Set<String> permissions = new HashSet<>();
                        for (int i = 0; i < permsArray.length(); i++) {
                            permissions.add(permsArray.getString(i));
                        }
                        adminPermissionManager.setAdmin(roomId, userId, permissions);
                        Toast.makeText(this, "Your admin permissions have been updated", Toast.LENGTH_SHORT).show();
                    } else {
                        adminPermissionManager.removeAdmin(roomId, userId);
                        Toast.makeText(this, "You are no longer an admin", Toast.LENGTH_SHORT).show();
                    }
                    
                    // Refresh UI
                    checkAdminUI();
                    if (seatAdapter != null) {
                        seatAdapter.notifyDataSetChanged();
                    }
                }
            } catch (JSONException e) {
                Log.e(TAG, "Error parsing admin permission update", e);
            }
        });
    });
}
```

#### Add Socket Emit in HostLiveAudioActivity:
```java
private void emitAdminPermissionUpdate(String userId, List<String> permissions) {
    try {
        JSONObject data = new JSONObject();
        data.put("liveStreamingId", liveUser.getLiveStreamingId());
        data.put("userId", userId);
        data.put("isAdmin", !permissions.isEmpty());
        data.put("permissions", new JSONArray(permissions));
        
        MySocketManager.getInstance().getSocket().emit("adminPermissionUpdate", data);
        Log.d(TAG, "Emitted adminPermissionUpdate: " + data.toString());
    } catch (JSONException e) {
        Log.e(TAG, "Error emitting admin permission update", e);
    }
}
```

### Fix 5: Host Music Priority + Real-time Permission Popup

#### Problem:
- Admin has `PERM_MUSIC` but can't change music when Host is playing
- No permission request system for music control
- Admin needs Host approval when Host is actively playing music

#### Priority Rule:
**Host Music > Admin Music**
- If Host is currently playing music → Admin must request permission
- If Host is NOT playing music → Admin can directly control music

#### Socket Events Needed:
```java
EVENT_REQUEST_MUSIC_PERMISSION = "requestMusicPermission"
EVENT_RESPONSE_MUSIC_PERMISSION = "responseMusicPermission"
```

#### Request Payload:
```json
{
  "liveStreamingId": "room123",
  "requesterId": "user123",
  "requesterName": "Munna",
  "musicId": "music456",
  "musicTitle": "Song Name"
}
```

#### Response Payload:
```json
{
  "liveStreamingId": "room123",
  "requesterId": "user123",
  "approved": true
}
```

#### Implementation in WatchAudioLiveActivity (Admin Side):
```java
private void requestMusicPermission(MusicModel music) {
    try {
        JSONObject request = new JSONObject();
        request.put("liveStreamingId", host.getLiveStreamingId());
        request.put("requesterId", sessionManager.getUser().getId());
        request.put("requesterName", sessionManager.getUser().getName());
        request.put("musicId", music.getId());
        request.put("musicTitle", music.getTitle());
        
        MySocketManager.getInstance().getSocket().emit(Const.EVENT_REQUEST_MUSIC_PERMISSION, request);
        
        // Show waiting dialog
        showMusicRequestWaitingDialog();
        
    } catch (JSONException e) {
        Log.e(TAG, "Error requesting music permission", e);
    }
}

// Listen for Host's response
private void setupMusicPermissionResponseListener() {
    MySocketManager.getInstance().getSocket().on(Const.EVENT_RESPONSE_MUSIC_PERMISSION, args -> {
        runOnUiThread(() -> {
            try {
                JSONObject response = (JSONObject) args[0];
                String requesterId = response.getString("requesterId");
                boolean approved = response.getBoolean("approved");
                
                if (requesterId.equals(sessionManager.getUser().getId())) {
                    dismissMusicRequestWaitingDialog();
                    
                    if (approved) {
                        // Proceed with music change
                        proceedWithMusicChange(pendingMusicRequest);
                        Toast.makeText(this, "Host approved your music request", Toast.LENGTH_SHORT).show();
                    } else {
                        Toast.makeText(this, "Host denied your music request", Toast.LENGTH_SHORT).show();
                    }
                }
            } catch (JSONException e) {
                Log.e(TAG, "Error parsing music permission response", e);
            }
        });
    });
}
```

#### Implementation in HostLiveAudioActivity (Host Side):
```java
private void setupMusicPermissionRequestListener() {
    MySocketManager.getInstance().getSocket().on(Const.EVENT_REQUEST_MUSIC_PERMISSION, args -> {
        runOnUiThread(() -> {
            try {
                JSONObject request = (JSONObject) args[0];
                String requesterId = request.getString("requesterId");
                String requesterName = request.getString("requesterName");
                String musicTitle = request.getString("musicTitle");
                
                // Show permission popup
                showMusicPermissionDialog(requesterId, requesterName, musicTitle);
                
            } catch (JSONException e) {
                Log.e(TAG, "Error parsing music permission request", e);
            }
        });
    });
}

private void showMusicPermissionDialog(String requesterId, String requesterName, String musicTitle) {
    new AlertDialog.Builder(this)
        .setTitle("🎵 Music Change Request")
        .setMessage(requesterName + " wants to change the current music to:\n\n\"" + musicTitle + "\"")
        .setPositiveButton("✔ Allow", (dialog, which) -> {
            sendMusicPermissionResponse(requesterId, true);
        })
        .setNegativeButton("❌ Deny", (dialog, which) -> {
            sendMusicPermissionResponse(requesterId, false);
        })
        .setCancelable(false)
        .show();
}

private void sendMusicPermissionResponse(String requesterId, boolean approved) {
    try {
        JSONObject response = new JSONObject();
        response.put("liveStreamingId", liveUser.getLiveStreamingId());
        response.put("requesterId", requesterId);
        response.put("approved", approved);
        
        MySocketManager.getInstance().getSocket().emit(Const.EVENT_RESPONSE_MUSIC_PERMISSION, response);
        
        Log.d(TAG, "Sent music permission response: " + (approved ? "APPROVED" : "DENIED"));
        
    } catch (JSONException e) {
        Log.e(TAG, "Error sending music permission response", e);
    }
}
```

#### Music Control Logic:
```java
private void onMusicPlayRequest(MusicModel music) {
    String currentUserId = sessionManager.getUser().getId();
    String roomId = host.getLiveStreamingId();
    boolean isHost = currentUserId.equals(host.getLiveUserId());
    boolean isAdmin = adminPermissionManager.isAdmin(roomId, currentUserId);
    boolean hasPermission = adminPermissionManager.hasPermission(roomId, currentUserId, AdminPermissionManager.PERM_MUSIC);
    
    if (isHost) {
        // Host can always play music directly
        playMusicDirectly(music);
    } else if (isAdmin && hasPermission) {
        // Check if Host is currently playing music
        if (isHostCurrentlyPlayingMusic()) {
            // Request permission from Host
            pendingMusicRequest = music;
            requestMusicPermission(music);
        } else {
            // Host not playing, Admin can play directly
            playMusicDirectly(music);
        }
    } else {
        Toast.makeText(this, "You don't have permission to control music", Toast.LENGTH_SHORT).show();
    }
}

private boolean isHostCurrentlyPlayingMusic() {
    // Check if there's an active music track playing
    return currentPlayingMusicId != null && !isMusicPaused;
}
```

### Fix 6: Fix Mute/Unmute UI Updates

#### Update UserProfileBottomSheet Mute Button:
```java
private void updateMuteButtonState(String userId, int muteState) {
    // muteState: 0=unmuted, 1=self-muted, 2=host-muted
    if (muteState == 0) {
        sheetDialogBinding.btnMuteUser.setText("Mute User");
        sheetDialogBinding.btnMuteUser.setBackgroundResource(R.drawable.bg_audio_profile_action_outline);
    } else {
        sheetDialogBinding.btnMuteUser.setText("Unmute User");
        sheetDialogBinding.btnMuteUser.setBackgroundResource(R.drawable.bg_audio_profile_action_success);
    }
}
```

#### Add Socket Listener for Mute State Changes:
```java
MySocketManager.getInstance().getSocket().on(Const.EVENT_MUTE_SEAT, args -> {
    runOnUiThread(() -> {
        try {
            JSONObject data = (JSONObject) args[0];
            String userId = data.getString("userId");
            int muteState = data.getInt("isMute");
            
            // Update seat adapter
            if (seatAdapter != null) {
                seatAdapter.updateMuteState(userId, muteState);
            }
            
            // Update any open profile sheets
            if (currentOpenProfileSheet != null) {
                currentOpenProfileSheet.updateMuteButtonState(userId, muteState);
            }
        } catch (JSONException e) {
            Log.e(TAG, "Error parsing mute event", e);
        }
    });
});
```

---

## 📝 Implementation Checklist

### Phase 1: Core Infrastructure
- [ ] Add socket event constants to `Const.java`
- [ ] Implement `setAdminPermissionManager()` in `SeatAdapter`
- [ ] Add role badge TextView to `item_seat.xml` layout
- [ ] Create badge background drawables (`bg_host_badge.xml`, `bg_admin_badge.xml`)

### Phase 2: Permission Filtering
- [ ] Modify `BottomSheetAudioRoomSetting` constructor
- [ ] Add permission filtering logic for all room settings options
- [ ] Update all calls to `BottomSheetAudioRoomSetting` to pass required parameters

### Phase 3: Real-time Updates
- [ ] Add `adminPermissionUpdate` socket listener in `WatchAudioLiveActivity`
- [ ] Add `adminPermissionUpdate` socket emit in `HostLiveAudioActivity`
- [ ] Implement UI refresh methods (`checkAdminUI()`, `refreshSeatBadges()`)
- [ ] Add listener callback in `AdminPermissionManager`

### Phase 4: Host Music Priority System
- [ ] Add music permission request socket events to `Const.java`
- [ ] Implement `requestMusicPermission()` in `WatchAudioLiveActivity`
- [ ] Implement `setupMusicPermissionRequestListener()` in `HostLiveAudioActivity`
- [ ] Create music permission dialog UI
- [ ] Add `isHostCurrentlyPlayingMusic()` check logic
- [ ] Implement permission response handling

### Phase 5: Mute/Unmute UI
- [ ] Add `updateMuteButtonState()` method in `UserProfileBottomSheet`
- [ ] Add `updateMuteState()` method in `SeatAdapter`
- [ ] Implement mute state socket listener
- [ ] Test mute/unmute UI feedback

### Phase 6: Testing
- [ ] Test Host setting Admin with permissions
- [ ] Test Admin seeing only permitted options
- [ ] Test real-time permission updates without restart
- [ ] Test Host/Admin badges showing on seats
- [ ] Test mute/unmute UI updates
- [ ] Test permission removal
- [ ] Test multiple admins simultaneously

---

## 🎯 Expected Behavior After Fix

### Scenario 1: Host Makes Someone Admin
1. Host clicks user profile → "Set as Admin"
2. Host selects permissions (Music, Room Settings, Change Background)
3. Socket event `adminPermissionUpdate` is emitted
4. **Admin user receives event and sees:**
   - "Audio Room Admin" badge on their seat
   - Music icon appears
   - Room Settings icon appears
5. **Other members see:**
   - "Audio Room Admin" badge on that user's seat
   - "Audio Room Host" badge on host's seat

### Scenario 2: Admin Opens Room Settings
1. Admin clicks Room Settings icon
2. Bottom sheet opens showing ONLY:
   - Change Background (has permission)
   - Block List (if has permission)
   - Room Name (if has permission)
3. Hidden options:
   - Room Close (never for admin)
   - Seat Mode (no permission)
   - Room Photo (no permission)

### Scenario 3: Host Updates Admin Permissions
1. Host clicks admin profile → "Edit Admin"
2. Host toggles permissions (adds Seat Mode, removes Music)
3. Socket event emitted
4. **Admin sees immediately:**
   - Music icon disappears
   - Seat Mode option appears in Room Settings
5. No app restart needed

### Scenario 4: Admin Requests Music Change (Host Playing)
1. Host is currently playing music
2. Admin (with PERM_MUSIC) tries to play different music
3. **System checks:**
   - Admin has permission ✅
   - Host is playing music ✅
   - Request permission popup needed ✅
4. **Host receives popup:**
   - Title: "🎵 Music Change Request"
   - Message: "Munna wants to change the current music to: 'Song Name'"
   - Buttons: ✔ Allow | ❌ Deny
5. **If Host clicks Allow:**
   - Admin receives approval
   - Admin's music starts playing
   - Toast: "Host approved your music request"
6. **If Host clicks Deny:**
   - Admin receives denial
   - Music doesn't change
   - Toast: "Host denied your music request"

### Scenario 5: Admin Changes Music (Host Not Playing)
1. Host is NOT playing music (paused or stopped)
2. Admin (with PERM_MUSIC) tries to play music
3. **System checks:**
   - Admin has permission ✅
   - Host is NOT playing music ✅
   - No permission needed ✅
4. **Admin's music plays directly**
   - No popup to Host
   - Instant music change
   - Works like Host control

### Scenario 6: Host Mutes a User
1. Host clicks user profile → "Mute User"
2. Backend mutes the user
3. Socket event updates mute state
4. **UI updates:**
   - Button text changes to "Unmute User"
   - Button color changes to green
   - Mute icon appears on user's seat
5. Next click unmutes and UI updates again

---

## 🔧 Files to Modify

### Java Files:
1. `Const.java` - Add socket event constants
2. `SeatAdapter.java` - Add badge display logic
3. `BottomSheetAudioRoomSetting.java` - Add permission filtering
4. `UserProfileBottomSheet.java` - Add mute button state updates
5. `HostLiveAudioActivity.java` - Add socket emit for permissions
6. `WatchAudioLiveActivity.java` - Add socket listener for permissions
7. `AdminPermissionManager.java` - Add change listener interface

### Layout Files:
1. `item_seat.xml` - Add role badge TextView
2. `bottom_sheet_audioroom_settings.xml` - Ensure all options have IDs

### Drawable Files:
1. `bg_host_badge.xml` - Host badge background (gold/yellow)
2. `bg_admin_badge.xml` - Admin badge background (blue)

---

## 📊 Permission Matrix

| Permission | Host | Admin (if granted) | Member |
|------------|------|-------------------|--------|
| Music Control | ✅ | ✅ (if PERM_MUSIC) | ❌ |
| Room Settings Icon | ✅ | ✅ (if PERM_ROOM_SETTINGS) | ❌ |
| Change Background | ✅ | ✅ (if PERM_CHANGE_BG) | ❌ |
| Room Name | ✅ | ✅ (if PERM_ROOM_NAME) | ❌ |
| Room Photo | ✅ | ✅ (if PERM_ROOM_PHOTO) | ❌ |
| Seat Mode | ✅ | ✅ (if PERM_SEAT_MODE) | ❌ |
| Block List | ✅ | ✅ (if PERM_BLOCK_LIST) | ❌ |
| Mute User | ✅ | ✅ (if PERM_ROOM_MUTE) | ❌ |
| Kick User | ✅ | ✅ (if PERM_USER_KICK) | ❌ |
| Lock Mic | ✅ | ✅ (if PERM_LOCK_MIC) | ❌ |
| Room Close | ✅ | ❌ (NEVER) | ❌ |
| Set/Remove Admin | ✅ | ❌ (NEVER) | ❌ |

---

## 🚀 Next Steps

1. Review this specification document
2. Confirm all requirements are correct
3. Begin implementation phase by phase
4. Test each phase before moving to next
5. Deploy and monitor for issues

---

**Document Version:** 1.0  
**Last Updated:** May 14, 2026  
**Status:** Ready for Implementation
