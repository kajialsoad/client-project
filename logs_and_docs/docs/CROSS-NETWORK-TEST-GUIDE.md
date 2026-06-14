# 🎯 CROSS-NETWORK ADMIN PERMISSION TEST GUIDE

## ⚠️ CRITICAL: Device Role Verification

Before testing, you MUST verify which device is HOST and which is VIEWER/ADMIN.

### Step 1: Clear Logcat on Both Devices
```bash
adb -s R9PRC06TMCV logcat -c
adb -s R58NC53EG5M logcat -c
```

### Step 2: Identify Device Roles

**Device A02 (R9PRC06TMCV):**
- If this device creates the room → It's the HOST
- If this device joins the room → It's the VIEWER/ADMIN

**Device A71 (R58NC53EG5M):**
- If this device creates the room → It's the HOST
- If this device joins the room → It's the VIEWER/ADMIN

### Step 3: Correct Testing Procedure

#### Option A: A02 is HOST, A71 is VIEWER/ADMIN

1. **A02 (HOST):**
   - Force stop LupLive app
   - Open LupLive app
   - Create Audio Room (NOT Fake Live!)
   - Wait for room to be created

2. **A71 (VIEWER/ADMIN):**
   - Force stop LupLive app
   - Open LupLive app
   - Join the Audio Room created by A02
   - Wait to see the room

3. **A02 (HOST):**
   - Click on A71 user in the room
   - Set A71 as Admin
   - Give permissions (Music, Room Settings)

4. **A71 (VIEWER/ADMIN):**
   - Should see Admin badge immediately
   - Should see Music icon
   - Should see Room Settings icon

#### Option B: A71 is HOST, A02 is VIEWER/ADMIN

1. **A71 (HOST):**
   - Force stop LupLive app
   - Open LupLive app
   - Create Audio Room (NOT Fake Live!)
   - Wait for room to be created

2. **A02 (VIEWER/ADMIN):**
   - Force stop LupLive app
   - Open LupLive app
   - Join the Audio Room created by A71
   - Wait to see the room

3. **A71 (HOST):**
   - Click on A02 user in the room
   - Set A02 as Admin
   - Give permissions (Music, Room Settings)

4. **A02 (VIEWER/ADMIN):**
   - Should see Admin badge immediately
   - Should see Music icon
   - Should see Room Settings icon

### Step 4: Verify Logs

**HOST Device Logs (whoever created the room):**
```bash
# Replace SERIAL with actual device serial
adb -s SERIAL logcat | grep -E "FIRE|SUCCESS|emitAdminPermission"
```

Expected logs when setting admin:
```
FIRE emitAdminPermissionUpdate called
FIRE liveUser is NOT null
SUCCESS Emitted adminPermissionUpdate to room: [roomId]
```

**VIEWER/ADMIN Device Logs (whoever joined the room):**
```bash
# Replace SERIAL with actual device serial
adb -s SERIAL logcat | grep -E "SETUP|RECEIVED|adminPermission"
```

Expected logs when joining room:
```
SETUP setupAdminPermissionListener called - setting up socket listener
SETUP Event name: adminPermissionUpdate
SETUP setupAdminPermissionListener finished - listener registered
```

Expected logs when admin is set:
```
RECEIVED adminPermissionUpdate event! Args length: 1
RECEIVED Parsed data - roomId=[roomId] userId=[userId] isAdmin=true
RECEIVED This update is for ME!
RECEIVED Admin permissions updated: [Music, Room Settings, ...]
```

### Step 5: Common Mistakes to Avoid

❌ **WRONG:** Joining Fake Live instead of Audio Room
✅ **RIGHT:** Join Audio Room specifically

❌ **WRONG:** Testing with same device as both host and viewer
✅ **RIGHT:** Use two different devices on different networks

❌ **WRONG:** Not force stopping app before testing
✅ **RIGHT:** Always force stop app to ensure clean state

❌ **WRONG:** Setting admin from viewer device
✅ **RIGHT:** Only HOST can set admin

### Step 6: If Still Not Working

1. Check backend logs:
```bash
ssh root@your-server-ip
pm2 logs admin-backend | grep adminPermission
```

2. Verify socket connection:
```bash
# On VIEWER/ADMIN device
adb -s SERIAL logcat | grep "Joined socket room"
```

Expected:
```
✅ Joined socket room: [roomId]
```

3. Verify socket emit:
```bash
# On HOST device
adb -s SERIAL logcat | grep "Emitted adminPermissionUpdate"
```

Expected:
```
SUCCESS Emitted adminPermissionUpdate to room: [roomId]
```

## 🎯 Quick Test Command

Run this on your PC while testing:

```bash
# Terminal 1: Monitor HOST device (A02)
adb -s R9PRC06TMCV logcat -c && adb -s R9PRC06TMCV logcat | grep -E "FIRE|SUCCESS|ERROR|HostLiveAudio"

# Terminal 2: Monitor VIEWER/ADMIN device (A71)
adb -s R58NC53EG5M logcat -c && adb -s R58NC53EG5M logcat | grep -E "SETUP|RECEIVED|ERROR|WatchAudioLive"
```

## 📝 Report Format

After testing, report:

1. **Device Roles:**
   - HOST: [A02 or A71]
   - VIEWER/ADMIN: [A02 or A71]

2. **HOST Logs:**
   ```
   [paste logs here]
   ```

3. **VIEWER/ADMIN Logs:**
   ```
   [paste logs here]
   ```

4. **Result:**
   - ✅ Admin badge showed
   - ❌ Admin badge did NOT show
   - ✅ Music icon showed
   - ❌ Music icon did NOT show
   - ✅ Room Settings icon showed
   - ❌ Room Settings icon did NOT show

---

**IMPORTANT:** Make sure you're testing in **Audio Room**, NOT **Fake Live**!
