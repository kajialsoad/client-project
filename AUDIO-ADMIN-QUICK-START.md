# 🚀 Audio Room Admin System - Quick Start Guide

## ⚡ 3টি সবচেয়ে জরুরি কাজ (এখনই করুন)

---

## 1️⃣ Backend Socket Handler (30 মিনিট) 🔴

### কী করতে হবে:
`admin/backend/socket.js` ফাইলে `adminPermissionUpdate` event handler add করতে হবে।

### কোথায় add করবেন:
Line 100 এর পরে (অন্যান্য socket handlers এর সাথে)

### Complete Code:

```javascript
// ============================================
// 🔐 ADMIN PERMISSION UPDATE HANDLER
// ============================================
socket.on("adminPermissionUpdate", async (data) => {
  console.log("🔐 adminPermissionUpdate received:", data);
  
  try {
    const { liveStreamingId, userId, userName, permissions } = data;
    
    // Validate required fields
    if (!liveStreamingId || !userId) {
      console.error("❌ Invalid adminPermissionUpdate data - missing required fields");
      socket.emit("adminPermissionError", {
        message: "Invalid data: liveStreamingId and userId are required"
      });
      return;
    }
    
    // Determine action type
    const action = permissions && permissions.length > 0 ? "update" : "remove";
    const actionText = action === "update" ? "updated" : "removed";
    
    // Prepare broadcast data
    const broadcastData = {
      userId,
      userName: userName || "Unknown User",
      permissions: permissions || null,
      action,
      timestamp: new Date().toISOString(),
      liveStreamingId
    };
    
    // Broadcast to all users in the room
    io.in(liveStreamingId).emit("adminPermissionUpdate", broadcastData);
    
    // Log success
    console.log(`✅ Admin permission ${actionText} for ${userName} (${userId})`);
    console.log(`   Room: ${liveStreamingId}`);
    console.log(`   Permissions: ${permissions ? permissions.join(", ") : "None"}`);
    
    // Optional: Send confirmation to the sender
    socket.emit("adminPermissionSuccess", {
      message: `Admin ${actionText} successfully`,
      userId,
      userName,
      action
    });
    
  } catch (error) {
    console.error("❌ Error in adminPermissionUpdate:", error);
    socket.emit("adminPermissionError", {
      message: "Failed to update admin permissions",
      error: error.message
    });
  }
});
```

### কীভাবে test করবেন:

1. Backend restart করুন:
```bash
cd admin/backend
npm restart
# অথবা
pm2 restart admin-backend
```

2. Android app থেকে test করুন:
   - Host হিসেবে audio room create করুন
   - একজন user এর profile open করুন
   - "Set Admin" button click করুন
   - Permissions select করে save করুন
   - Backend console এ log দেখুন

3. Expected logs:
```
🔐 adminPermissionUpdate received: { liveStreamingId: '...', userId: '...', ... }
✅ Admin permission updated for John Doe (123456)
   Room: abc123
   Permissions: music_control, room_mute_unmute, block_list_access
```

---

## 2️⃣ Music Permission System (1 ঘন্টা) 🟡

### কী করতে হবে:
`HostLiveAudioActivity.java` তে music control এর permission check add করতে হবে।

### কোথায় add করবেন:
`HostLiveAudioActivity.java` ফাইলে (line ~2000 এর কাছাকাছি)

### Complete Code:

```java
// ============================================
// 🎵 MUSIC PERMISSION SYSTEM
// ============================================

/**
 * Update music control button visibility based on permissions
 * Call this method:
 * - In onCreate() after adminPermissionManager initialization
 * - When admin permissions are updated
 * - When user role changes
 */
private void updateMusicControlVisibility() {
    if (binding == null || liveUser == null || sessionManager == null) {
        return;
    }
    
    boolean isHost = sessionManager.getUser().getId().equals(liveUser.getLiveUserId());
    boolean canControlMusic = false;
    
    if (isHost) {
        // Host always has music control
        canControlMusic = true;
    } else if (adminPermissionManager != null) {
        // Check if user is admin with music permission
        canControlMusic = adminPermissionManager.hasPermission(
            liveUser.getLiveStreamingId(),
            sessionManager.getUser().getId(),
            AdminPermissionManager.PERM_MUSIC
        );
    }
    
    // Show/hide music button
    if (binding.btnMusic != null) {
        binding.btnMusic.setVisibility(canControlMusic ? View.VISIBLE : View.GONE);
    }
    
    Log.d(TAG, "Music control visibility: " + (canControlMusic ? "VISIBLE" : "GONE"));
}

/**
 * Handle music change request with host permission check
 * Call this when user tries to change music
 */
private void onMusicChangeRequest(MusicModel music) {
    if (music == null) {
        Toast.makeText(this, "Invalid music selection", Toast.LENGTH_SHORT).show();
        return;
    }
    
    boolean isHost = sessionManager.getUser().getId().equals(liveUser.getLiveUserId());
    
    if (isHost) {
        // Host can change music directly
        changeMusicDirectly(music);
        return;
    }
    
    // Check if admin has permission
    if (adminPermissionManager == null || 
        !adminPermissionManager.hasPermission(
            liveUser.getLiveStreamingId(),
            sessionManager.getUser().getId(),
            AdminPermissionManager.PERM_MUSIC
        )) {
        Toast.makeText(this, "You don't have permission to control music", Toast.LENGTH_SHORT).show();
        return;
    }
    
    // Admin has permission - check if host music is playing
    if (isHostMusicPlaying()) {
        // Show permission dialog
        showHostMusicPermissionDialog(music);
    } else {
        // No host music playing - change directly
        changeMusicDirectly(music);
    }
}

/**
 * Check if host is currently playing music
 */
private boolean isHostMusicPlaying() {
    if (currentPlayingMusic == null || liveUser == null) {
        return false;
    }
    
    // Check if the current music player is the host
    String hostId = liveUser.getLiveUserId();
    String currentPlayerId = currentPlayingMusic.getPlayerId();
    
    return currentPlayerId != null && currentPlayerId.equals(hostId);
}

/**
 * Show dialog asking for host permission to change music
 */
private void showHostMusicPermissionDialog(MusicModel music) {
    new AlertDialog.Builder(this)
        .setTitle("Host Music Playing")
        .setMessage("The host is currently playing music. Do you want to request permission to change it?")
        .setPositiveButton("Request Permission", (dialog, which) -> {
            requestHostMusicPermission(music);
        })
        .setNegativeButton("Cancel", null)
        .setCancelable(true)
        .show();
}

/**
 * Request host permission to change music
 */
private void requestHostMusicPermission(MusicModel music) {
    try {
        JSONObject jsonObject = new JSONObject();
        jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
        jsonObject.put("requesterId", sessionManager.getUser().getId());
        jsonObject.put("requesterName", sessionManager.getUser().getName());
        jsonObject.put("musicId", music.getId());
        jsonObject.put("musicName", music.getName());
        
        MySocketManager.getInstance().getSocket().emit("requestMusicPermission", jsonObject);
        
        Toast.makeText(this, "Permission request sent to host", Toast.LENGTH_SHORT).show();
        
    } catch (JSONException e) {
        e.printStackTrace();
        Toast.makeText(this, "Failed to send permission request", Toast.LENGTH_SHORT).show();
    }
}

/**
 * Change music directly without permission check
 */
private void changeMusicDirectly(MusicModel music) {
    // Your existing music change logic here
    // Example:
    currentPlayingMusic = music;
    
    try {
        JSONObject jsonObject = new JSONObject();
        jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
        jsonObject.put("musicId", music.getId());
        jsonObject.put("musicName", music.getName());
        jsonObject.put("playerId", sessionManager.getUser().getId());
        
        MySocketManager.getInstance().getSocket().emit("musicChanged", jsonObject);
        
        Toast.makeText(this, "Music changed: " + music.getName(), Toast.LENGTH_SHORT).show();
        
    } catch (JSONException e) {
        e.printStackTrace();
    }
}

// ============================================
// 📞 CALL THESE METHODS
// ============================================

// In onCreate() after adminPermissionManager initialization:
@Override
protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    // ... existing code ...
    
    adminPermissionManager = new AdminPermissionManager(this);
    
    // Add this line:
    updateMusicControlVisibility();
}

// In socket listener for adminPermissionUpdate:
MySocketManager.getInstance().getSocket().on("adminPermissionUpdate", args -> {
    runOnUiThread(() -> {
        // ... existing code ...
        
        // Add this line:
        updateMusicControlVisibility();
    });
});

// When user clicks music button:
binding.btnMusic.setOnClickListener(v -> {
    // Show music selection dialog
    showMusicSelectionDialog(selectedMusic -> {
        // When music is selected:
        onMusicChangeRequest(selectedMusic);
    });
});
```

### Test করার উপায়:

1. Host হিসেবে room create করুন
2. Music button visible থাকবে
3. একজন user কে admin বানান (music permission ছাড়া)
4. সেই user এর জন্য music button hidden থাকবে
5. Music permission দিন
6. Music button visible হবে
7. Host music play করুন
8. Admin music change করতে গেলে permission dialog দেখাবে

---

## 3️⃣ Seat Control Permissions (1.5 ঘন্টা) 🟡

### কী করতে হবে:
Seat এ mute, give mic, lock mic buttons এ permission check add করতে হবে।

### Option 1: HostLiveAudioActivity তে add করুন

```java
// ============================================
// 💺 SEAT CONTROL PERMISSIONS
// ============================================

/**
 * Update seat control buttons visibility based on permissions
 * Call this when:
 * - Seat view is created/updated
 * - Admin permissions change
 * - User role changes
 */
private void updateSeatControlsVisibility(View seatView, String targetUserId) {
    if (seatView == null || targetUserId == null || liveUser == null || sessionManager == null) {
        return;
    }
    
    boolean isHost = sessionManager.getUser().getId().equals(liveUser.getLiveUserId());
    String currentUserId = sessionManager.getUser().getId();
    String liveStreamingId = liveUser.getLiveStreamingId();
    
    // Don't show controls for own seat
    if (currentUserId.equals(targetUserId)) {
        hideSeatControls(seatView);
        return;
    }
    
    // Check permissions
    boolean canMute = isHost || (adminPermissionManager != null && 
        adminPermissionManager.hasPermission(liveStreamingId, currentUserId, 
            AdminPermissionManager.PERM_USER_MUTE));
    
    boolean canGiveMic = isHost || (adminPermissionManager != null && 
        adminPermissionManager.hasPermission(liveStreamingId, currentUserId, 
            AdminPermissionManager.PERM_GIVE_MIC));
    
    boolean canLockMic = isHost || (adminPermissionManager != null && 
        adminPermissionManager.hasPermission(liveStreamingId, currentUserId, 
            AdminPermissionManager.PERM_LOCK_MIC));
    
    boolean canKickUser = isHost || (adminPermissionManager != null && 
        adminPermissionManager.hasPermission(liveStreamingId, currentUserId, 
            AdminPermissionManager.PERM_USER_KICK));
    
    // Update button visibility
    View btnMute = seatView.findViewById(R.id.btnMute);
    View btnGiveMic = seatView.findViewById(R.id.btnGiveMic);
    View btnLockMic = seatView.findViewById(R.id.btnLockMic);
    View btnKick = seatView.findViewById(R.id.btnKick);
    
    if (btnMute != null) {
        btnMute.setVisibility(canMute ? View.VISIBLE : View.GONE);
    }
    
    if (btnGiveMic != null) {
        btnGiveMic.setVisibility(canGiveMic ? View.VISIBLE : View.GONE);
    }
    
    if (btnLockMic != null) {
        btnLockMic.setVisibility(canLockMic ? View.VISIBLE : View.GONE);
    }
    
    if (btnKick != null) {
        btnKick.setVisibility(canKickUser ? View.VISIBLE : View.GONE);
    }
    
    Log.d(TAG, "Seat controls updated for user: " + targetUserId);
    Log.d(TAG, "  canMute: " + canMute);
    Log.d(TAG, "  canGiveMic: " + canGiveMic);
    Log.d(TAG, "  canLockMic: " + canLockMic);
    Log.d(TAG, "  canKickUser: " + canKickUser);
}

/**
 * Hide all seat control buttons
 */
private void hideSeatControls(View seatView) {
    if (seatView == null) return;
    
    View btnMute = seatView.findViewById(R.id.btnMute);
    View btnGiveMic = seatView.findViewById(R.id.btnGiveMic);
    View btnLockMic = seatView.findViewById(R.id.btnLockMic);
    View btnKick = seatView.findViewById(R.id.btnKick);
    
    if (btnMute != null) btnMute.setVisibility(View.GONE);
    if (btnGiveMic != null) btnGiveMic.setVisibility(View.GONE);
    if (btnLockMic != null) btnLockMic.setVisibility(View.GONE);
    if (btnKick != null) btnKick.setVisibility(View.GONE);
}

/**
 * Check if user can perform seat action
 */
private boolean canPerformSeatAction(String permissionKey) {
    if (liveUser == null || sessionManager == null) {
        return false;
    }
    
    boolean isHost = sessionManager.getUser().getId().equals(liveUser.getLiveUserId());
    
    if (isHost) {
        return true;
    }
    
    if (adminPermissionManager == null) {
        return false;
    }
    
    return adminPermissionManager.hasPermission(
        liveUser.getLiveStreamingId(),
        sessionManager.getUser().getId(),
        permissionKey
    );
}

// ============================================
// 📞 CALL THESE METHODS
// ============================================

// In SeatAdapter or when seat view is created:
private void setupSeatView(View seatView, SeatModel seat) {
    // ... existing code ...
    
    // Add this line:
    updateSeatControlsVisibility(seatView, seat.getUserId());
    
    // Setup button click listeners with permission check
    seatView.findViewById(R.id.btnMute).setOnClickListener(v -> {
        if (canPerformSeatAction(AdminPermissionManager.PERM_USER_MUTE)) {
            muteUser(seat.getUserId());
        } else {
            Toast.makeText(this, "You don't have permission to mute users", Toast.LENGTH_SHORT).show();
        }
    });
    
    seatView.findViewById(R.id.btnGiveMic).setOnClickListener(v -> {
        if (canPerformSeatAction(AdminPermissionManager.PERM_GIVE_MIC)) {
            giveMicToUser(seat.getUserId());
        } else {
            Toast.makeText(this, "You don't have permission to give mic", Toast.LENGTH_SHORT).show();
        }
    });
    
    seatView.findViewById(R.id.btnLockMic).setOnClickListener(v -> {
        if (canPerformSeatAction(AdminPermissionManager.PERM_LOCK_MIC)) {
            lockMic(seat.getUserId());
        } else {
            Toast.makeText(this, "You don't have permission to lock mic", Toast.LENGTH_SHORT).show();
        }
    });
}

// When admin permissions are updated:
MySocketManager.getInstance().getSocket().on("adminPermissionUpdate", args -> {
    runOnUiThread(() -> {
        // ... existing code ...
        
        // Refresh all seat controls
        refreshAllSeatControls();
    });
});

private void refreshAllSeatControls() {
    // Iterate through all visible seats and update controls
    if (seatAdapter != null) {
        seatAdapter.notifyDataSetChanged();
    }
}
```

### Test করার উপায়:

1. Host হিসেবে room create করুন
2. কয়েকজন user seat এ বসান
3. Seat এ mute, give mic, lock mic buttons visible থাকবে (Host এর জন্য)
4. একজন user কে admin বানান (seat permissions ছাড়া)
5. সেই user এর জন্য seat control buttons hidden থাকবে
6. Mute permission দিন
7. শুধু mute button visible হবে
8. অন্য permissions দিন
9. সব buttons visible হবে

---

## ✅ Verification Checklist

### Backend Socket Handler:
- [ ] Code added to socket.js
- [ ] Backend restarted
- [ ] Console logs showing when event received
- [ ] Event broadcasting to room
- [ ] No errors in backend logs

### Music Permission System:
- [ ] Music button visibility working
- [ ] Host can always control music
- [ ] Admin with permission can see button
- [ ] Admin without permission cannot see button
- [ ] Host music playing check working
- [ ] Permission dialog showing correctly

### Seat Control Permissions:
- [ ] Seat control buttons visibility working
- [ ] Host can see all controls
- [ ] Admin with permissions can see controls
- [ ] Admin without permissions cannot see controls
- [ ] Permission checks working on button clicks
- [ ] Toast messages showing for denied actions

---

## 🐛 Common Issues & Solutions

### Issue 1: Backend socket event not working
**Symptoms:** Admin permissions not updating in real-time

**Solution:**
```bash
# Check if backend is running
pm2 list

# Check backend logs
pm2 logs admin-backend

# Restart backend
pm2 restart admin-backend

# If still not working, check socket connection
# In Android app, add log:
Log.d(TAG, "Socket connected: " + MySocketManager.getInstance().getSocket().connected());
```

### Issue 2: Music button not showing/hiding
**Symptoms:** Music button visibility not changing

**Solution:**
```java
// Add debug logs
Log.d(TAG, "isHost: " + isHost);
Log.d(TAG, "adminPermissionManager: " + (adminPermissionManager != null));
Log.d(TAG, "hasPermission: " + adminPermissionManager.hasPermission(...));

// Make sure updateMusicControlVisibility() is called:
// 1. In onCreate()
// 2. When permissions update
// 3. When user role changes
```

### Issue 3: Seat controls not updating
**Symptoms:** Seat buttons not showing/hiding correctly

**Solution:**
```java
// Make sure adapter is notified
seatAdapter.notifyDataSetChanged();

// Or refresh specific item
seatAdapter.notifyItemChanged(position);

// Add debug logs
Log.d(TAG, "Updating seat controls for: " + userId);
Log.d(TAG, "Permissions: " + adminPermissionManager.getPermissions(...));
```

---

## 📞 Need Help?

যদি কোনো সমস্যা হয়, তাহলে:

1. **Backend logs check করুন:**
```bash
pm2 logs admin-backend --lines 100
```

2. **Android logs check করুন:**
```bash
adb logcat | grep "AdminPermission"
```

3. **Socket connection verify করুন:**
```java
Log.d(TAG, "Socket ID: " + MySocketManager.getInstance().getSocket().id());
Log.d(TAG, "Socket connected: " + MySocketManager.getInstance().getSocket().connected());
```

4. **Permission data verify করুন:**
```java
Set<String> permissions = adminPermissionManager.getPermissions(liveStreamingId, userId);
Log.d(TAG, "User permissions: " + permissions.toString());
```

---

## 🎯 Next Steps After These 3 Tasks

1. Database persistence add করুন
2. Watch activity integrate করুন
3. Admin badge add করুন seats এ
4. Error handling improve করুন
5. Testing করুন

---

**Happy Coding! 🚀**

**Created by:** Kiro AI Agent  
**Date:** May 13, 2026
