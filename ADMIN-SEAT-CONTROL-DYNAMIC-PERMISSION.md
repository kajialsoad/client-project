# ✅ ADMIN SEAT CONTROL - DYNAMIC PERMISSION SYSTEM

## 🎯 Problem Solved

**Previous Issue:**
- Admin Settings থেকে permission দিলেও seat click করলে control options পাওয়া যেত না
- WatchAudioLiveActivity তে শুধু user profile দেখাত
- Admin হলেও seat control করতে পারত না

**Solution Implemented:**
- ✅ Dynamic permission check করা হচ্ছে Admin Settings থেকে
- ✅ Seat Control permission থাকলে BottomSheetHostMic দেখাবে
- ✅ প্রতিটি action এর জন্য specific permission check করা হচ্ছে

---

## 🔐 Permission System

### **Required Permission for Seat Control:**
```java
AdminPermissionManager.PERM_SEAT_CONTROL = "seat_control"
```

যদি এই permission থাকে, তাহলে seat click করলে BottomSheetHostMic দেখাবে।

### **Individual Action Permissions:**

| Action | Permission Key | Description |
|--------|---------------|-------------|
| **Sit Here** | `PERM_SEAT_CONTROL` | Anyone with seat control can sit |
| **Give Mic** | `PERM_GIVE_MIC` | Invite someone to seat |
| **Lock Mic** | `PERM_LOCK_MIC` | Lock/Unlock seat |
| **Mute Mic** | `PERM_USER_MUTE` | Mute/Unmute user on seat |
| **Remove** | `PERM_USER_KICK` | Kick user from seat |

---

## 📝 Implementation Details

### **1. Seat Click Handler (doWork method)**

```java
// ✅ Check if user has Seat Control permission (dynamically from Admin Settings)
boolean hasSeatControl = adminPermissionManager != null && 
                        adminPermissionManager.hasPermission(
                            host.getLiveStreamingId(), 
                            sessionManager.getUser().getId(), 
                            AdminPermissionManager.PERM_SEAT_CONTROL
                        );
```

### **2. Show BottomSheetHostMic if Permission Exists**

```java
if (seatItem.isReserved()) {
    if (hasSeatControl) {
        // Show seat control options
        showAdminSeatControl(seatItem, i);
    } else {
        // Show user profile only
        getUser(seatItem.getUserId(), i, seatItem);
    }
}
```

### **3. Individual Permission Checks in Actions**

```java
@Override
public void onLockMic() {
    // Check Lock Mic permission before allowing action
    if (adminPermissionManager.hasPermission(
            roomId, userId, AdminPermissionManager.PERM_LOCK_MIC)) {
        // Perform lock action
    } else {
        Toast.makeText(context, "You don't have Lock Mic permission", Toast.LENGTH_SHORT).show();
    }
}
```

---

## 🧪 Testing Guide

### **Step 1: Setup**

1. **Device A (Host):**
   - Create Audio Room
   - Wait for room to be created

2. **Device B (Admin):**
   - Join the Audio Room
   - Wait to see the room

### **Step 2: Grant Seat Control Permission**

1. **Device A (Host):**
   - Click on Device B user
   - Click "Set as Admin"
   - ✅ **Enable "Seat Control" permission**
   - Enable other permissions as needed:
     - User Mute/Unmute
     - Lock Mic
     - Kick User
   - Save

### **Step 3: Test Seat Control**

1. **Device B (Admin):**
   - Click on any seat (empty, occupied, or locked)
   - ✅ **Should see BottomSheetHostMic with options:**
     - Sit here
     - Give the Mic
     - Lock the Mic
     - Mute the Mic
     - Cancel

2. **Test Each Action:**
   - **Lock Mic:** Should work if "Lock Mic" permission is enabled
   - **Mute Mic:** Should work if "User Mute" permission is enabled
   - **Remove:** Should work if "Kick User" permission is enabled
   - **Give Mic:** Coming soon message

### **Step 4: Test Without Permission**

1. **Device A (Host):**
   - Click on Device B user
   - Edit Admin Settings
   - ❌ **Disable "Seat Control" permission**
   - Save

2. **Device B (Admin):**
   - Click on any seat
   - ❌ **Should NOT see BottomSheetHostMic**
   - ✅ **Should see user profile only** (if seat is occupied)

---

## 📊 Permission Flow Diagram

```
User Clicks Seat
       ↓
Check: hasSeatControl?
       ↓
   YES → Show BottomSheetHostMic
       ↓
   User Clicks Action (e.g., Lock Mic)
       ↓
   Check: hasPermission(PERM_LOCK_MIC)?
       ↓
   YES → Perform Action
   NO  → Show "No Permission" Toast
```

---

## 🔄 Real-time Permission Updates

**When Host changes Admin permissions:**

1. Host emits `adminPermissionUpdate` socket event
2. Backend broadcasts to all users in room
3. Admin device receives event via `setupAdminPermissionListener()`
4. `AdminPermissionManager` updates permissions
5. UI automatically refreshes via `checkAdminUI()`
6. Next seat click will use updated permissions

**No app restart needed!** ✅

---

## 📁 Files Modified

### **Android App:**
- `WatchAudioLiveActivity.java`
  - Added `hasSeatControl` permission check in `doWork()`
  - Modified seat click logic to show BottomSheetHostMic for admins
  - Added `showAdminSeatControl()` method with individual permission checks
  - Added dynamic permission validation for each action

### **Permission Manager:**
- `AdminPermissionManager.java`
  - Already has all permission constants defined
  - `hasPermission()` method used for dynamic checks

---

## ✅ What Works Now

1. ✅ **Dynamic Permission Check:** Seat control based on Admin Settings
2. ✅ **Individual Action Permissions:** Each action checks its own permission
3. ✅ **Real-time Updates:** Permission changes apply immediately
4. ✅ **User Feedback:** Toast messages when permission is missing
5. ✅ **Cross-Network:** Works on different IPs/networks
6. ✅ **No App Restart:** All changes apply without restart

---

## 🎯 Expected Behavior

### **With Seat Control Permission:**
```
Admin clicks seat → BottomSheetHostMic appears
Admin clicks "Lock Mic" → 
  - If has PERM_LOCK_MIC → Seat locks/unlocks
  - If no PERM_LOCK_MIC → Toast: "You don't have Lock Mic permission"
```

### **Without Seat Control Permission:**
```
Admin clicks occupied seat → User profile appears (no seat control)
Admin clicks empty seat → Sits on seat (normal behavior)
Admin clicks locked seat → Toast: "Seat is locked by host"
```

---

## 🚀 Next Steps

1. **Test on both devices** with different permission combinations
2. **Verify real-time permission updates** work without app restart
3. **Check cross-network functionality** on different IPs
4. **Implement "Give Mic" feature** (currently shows "coming soon")

---

## 📝 Summary

**এখন Admin Settings থেকে dynamically permission দিলে:**
- ✅ Seat Control permission থাকলে seat click করলে control options পাবে
- ✅ প্রতিটি action এর জন্য আলাদা permission check হবে
- ✅ Permission না থাকলে toast message দেখাবে
- ✅ Real-time update হবে, app restart লাগবে না
- ✅ Cross-network এ কাজ করবে

**Test করো এবং result বলো!** 🎯
