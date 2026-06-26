# Crash Logging System - How It Works

## 🎯 Overview

The app now has **TWO crash logging systems** working together:

### 1. **Local File Logging** (All Builds)
- Crashes saved to: `/data/data/com.live.luplive/files/crashes/`
- Works in **both DEBUG and RELEASE** builds
- Keeps last 10 crash logs
- Testers can access via CrashLogActivity (debug only)

### 2. **Firebase Crashlytics** (All Builds)
- Crashes automatically uploaded to Firebase
- Works in **both DEBUG and RELEASE** builds
- Requires internet connection
- View at: https://console.firebase.google.com → Crashlytics

---

## 🔐 Security: Debug vs Production

| Feature | DEBUG Build | PRODUCTION Build |
|---------|-------------|------------------|
| Crash logs saved locally | ✅ Yes | ✅ Yes |
| Firebase upload | ✅ Yes | ✅ Yes |
| CrashLogActivity accessible | ✅ Yes | ❌ **No** (blocked) |
| ADB crash viewer command | ✅ Works | ❌ Blocked |

**Why block CrashLogActivity in production?**
- Security: Users shouldn't see developer tools
- Privacy: Crash logs contain technical details
- UX: Confusing for end users

**How it's blocked:**
```java
// CrashLogActivity.java
if (!BuildConfig.DEBUG) {
    Toast.makeText(this, "Only in debug builds", Toast.LENGTH_SHORT).show();
    finish();
    return;
}
```

---

## 📱 For Different Users

### End Users (Production APK)
**What happens when app crashes:**
1. ✅ Crash saved locally (in case Firebase fails)
2. ✅ Crash auto-uploaded to Firebase Crashlytics
3. ❌ User **cannot** access crash viewer
4. ✅ User sees standard Android crash dialog
5. ✅ App restarts normally

**User sees:** Standard "App has stopped" dialog → App restarts

**Developer gets:** 
- Real-time crash in Firebase dashboard
- Device info, stack trace, breadcrumbs
- Aggregated crash stats

---

### Beta Testers (Debug APK)
**What happens when app crashes:**
1. ✅ Crash saved locally
2. ✅ Crash auto-uploaded to Firebase
3. ✅ Tester **can** access crash viewer via ADB
4. ✅ Tester can copy/share crash log

**How tester accesses logs:**
```bash
# Open crash log viewer
adb shell am start -n com.live.luplive/.activity.CrashLogActivity

# Or pull crash files directly
adb shell "run-as com.live.luplive cat files/crashes/crash_XXX.txt"
```

**Tester workflow:**
1. App crashes
2. Run ADB command to open crash viewer
3. Tap crash log → Copy → Send to team

---

### Developers
**During development:**
```java
// Trigger test crash
throw new RuntimeException("Test crash for logging");
```

**View local logs:**
```bash
# List crash files
adb shell "run-as com.live.luplive ls files/crashes/"

# Read specific crash
adb shell "run-as com.live.luplive cat files/crashes/crash_1234567890.txt"

# Open crash viewer UI
adb shell am start -n com.live.luplive/.activity.CrashLogActivity
```

**View Firebase logs:**
- Go to: https://console.firebase.google.com
- Select project → Crashlytics
- See real-time crashes from all users/testers

---

## 🏗️ Architecture

### Crash Flow
```
User Action → Exception Thrown
         ↓
CrashReporter.uncaughtException()
         ↓
    ┌────────┴──────────┐
    ↓                   ↓
Save to File      Forward to Default Handler
(local backup)       (System + Firebase)
    ↓                   ↓
/files/crashes/    Android Crash Dialog
    ↓                   ↓
Keep last 10       Firebase Upload (automatic)
```

### File Structure
```
/data/data/com.live.luplive/
└── files/
    └── crashes/
        ├── crash_1719323456789.txt  (newest)
        ├── crash_1719323234567.txt
        ├── crash_1719322123456.txt
        └── ...
        └── crash_1719321000000.txt  (oldest, auto-deleted if >10)
```

---

## 🔧 Configuration

### Enable/Disable Crash Reporter

**To disable local file logging** (not recommended):
```java
// In MainApplication.onCreate(), comment out:
// CrashReporter.install(this);
```

**Firebase Crashlytics** is controlled by:
- `google-services.json` presence
- Firebase project configuration
- Cannot be disabled via code (by design)

---

## 📊 Monitoring Production Crashes

### Firebase Crashlytics Dashboard

**Access:**
1. Go to https://console.firebase.google.com
2. Select your LupLive project
3. Navigate to: Build → Crashlytics

**What you see:**
- **Crash-free users %** → Health metric
- **Top crashes** → Most frequent issues
- **Device distribution** → Which devices crash most
- **Version comparison** → New version vs old
- **User impact** → How many users affected

**Filters:**
- By app version (4.0, 4.1, etc.)
- By device model (Samsung, Xiaomi, etc.)
- By Android version (12, 13, 14, etc.)
- By date range

**Alerts:**
- Set up email alerts for new crashes
- Slack integration available
- Velocity alerts (sudden spike in crashes)

---

## 🧪 Testing Crash Reporter

### Test 1: Verify Local File Logging

**Trigger crash:**
```java
// Add to any button click
findViewById(R.id.someButton).setOnClickListener(v -> {
    throw new RuntimeException("Test crash");
});
```

**Check file was saved:**
```bash
adb shell "run-as com.live.luplive ls -la files/crashes/"
```

**Expected output:**
```
-rw------- 1 u0_a123 u0_a123 2456 2026-06-25 15:30 crash_1719323456789.txt
```

---

### Test 2: Verify Crash Viewer UI (Debug Only)

```bash
# Open viewer
adb shell am start -n com.live.luplive/.activity.CrashLogActivity

# Should see:
# - List of crash logs
# - Tap to view
# - Copy/Share buttons
```

---

### Test 3: Verify Production Block

**Build release APK:**
```bash
./gradlew assembleRelease
```

**Install and try to open crash viewer:**
```bash
adb install app/build/outputs/apk/release/app-release.apk
adb shell am start -n com.live.luplive/.activity.CrashLogActivity

# Expected: Toast "Only in debug builds" + Activity closes immediately
```

---

### Test 4: Verify Firebase Upload

**Trigger crash in debug build:**
```java
throw new RuntimeException("Test Firebase upload");
```

**Wait 1-2 minutes**, then check Firebase Crashlytics dashboard.

**Expected:** New crash appears with:
- Stack trace
- Device info
- Breadcrumbs (last actions before crash)

---

## 🚨 Troubleshooting

### "No crash logs found" in CrashLogActivity

**Possible causes:**
1. ✅ No crashes happened yet (good!)
2. ❌ CrashReporter not installed → Check `MainApplication.onCreate()`
3. ❌ File permission issue → Logs in `/files/crashes/` require app permission
4. ❌ Crash happened before CrashReporter installed

**Fix:** Ensure `CrashReporter.install(this)` is first line in `Application.onCreate()`.

---

### Firebase not receiving crashes

**Checklist:**
1. ✅ `google-services.json` in `app/` folder?
2. ✅ Internet connection available?
3. ✅ Firebase Crashlytics dependency in `build.gradle`?
4. ✅ Plugin applied: `id 'com.google.firebase.crashlytics'`?
5. ✅ Wait 1-2 minutes after crash (upload is async)

**Force upload:**
```java
// In crash handler (already automatic, but can force):
FirebaseCrashlytics.getInstance().sendUnsentReports();
```

---

### CrashLogActivity opens in production (security issue!)

**This should never happen.** If it does:

**Check BuildConfig:**
```java
Log.d(TAG, "Is debug: " + BuildConfig.DEBUG);
```

**Verify release build:**
```bash
./gradlew assembleRelease  # NOT assembleDebug
```

**Check APK:**
```bash
apk-analyzer dump badging app-release.apk | grep debuggable
# Should show: debuggable='false'
```

---

## 📋 Summary

| Component | Purpose | Scope |
|-----------|---------|-------|
| CrashReporter | Save crashes locally | All builds |
| CrashLogActivity | View/share logs | **Debug only** |
| Firebase Crashlytics | Cloud crash analytics | All builds |

**For production users:**
- Crashes auto-upload to Firebase ✅
- No developer tools visible ✅
- Standard Android crash experience ✅

**For testers:**
- Can view crash logs via ADB ✅
- Can copy/share logs easily ✅
- Firebase also receives crashes ✅

**For developers:**
- Real-time crash dashboard ✅
- Historical crash trends ✅
- Device/version filtering ✅
