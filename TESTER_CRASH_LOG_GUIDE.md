# Crash Log Collection Guide for Testers

## 📱 How to Access Crash Logs (For Testers Without ADB)

If the app crashes during testing, you can collect and share crash logs with the team using these steps:

### Method 1: Using ADB Command (Simple)

**Prerequisites:** USB debugging enabled on your phone

```bash
# Connect phone via USB, then run:
adb shell am start -n com.live.luplive/.activity.CrashLogActivity
```

This opens the Crash Log Viewer directly.

---

### Method 2: Using Android Dev Tools (Manual File Access)

1. **Connect phone via USB** with USB debugging enabled
2. **Run this command** to open the crashes folder:
   ```bash
   adb shell run-as com.live.luplive ls files/crashes/
   ```
3. **Copy crash files** to your computer:
   ```bash
   adb shell "run-as com.live.luplive cat files/crashes/crash_XXXXX.txt" > crash.log
   ```
4. **Share `crash.log`** via WhatsApp/Email

---

### Method 3: Root Access (If Device is Rooted)

1. Install a file manager with root access (e.g., Solid Explorer)
2. Navigate to: `/data/data/com.live.luplive/files/crashes/`
3. Copy crash log files
4. Share via WhatsApp/Email

---

## 🚀 What Testers Should Do When App Crashes

### Step 1: Note the Issue
- What were you doing when it crashed?
- Which room were you in?
- Did you press "Keep" or "Exit"?

### Step 2: Collect the Crash Log
Use **Method 1** (ADB) if possible:
```bash
adb shell am start -n com.live.luplive/.activity.CrashLogActivity
```

Then:
1. Tap on the latest crash log
2. Press **"Copy"** button
3. Paste into WhatsApp/Email and send to the team

### Step 3: Share with Team
Send this information:
- ✅ Crash log (copied text or file)
- ✅ What you were doing
- ✅ Device model & Android version
- ✅ App version

---

## 📋 Example Crash Log

A crash log looks like this:

```
=== CRASH REPORT ===
Time: 2026-06-25 15:30:22.145
Thread: main (ID: 1)

=== DEVICE INFO ===
Brand: Samsung
Model: SM-G998B
Android: 13 (SDK 33)
App Version: 4.0

=== STACK TRACE ===
java.lang.NullPointerException: Attempt to invoke virtual method...
    at com.live.luplive.live.activity.WatchAudioLiveActivity.onLiveEnd(...)
    at com.live.luplive.socket.MySocketManager$1.run(...)
    ...
```

---

## 🛠️ For Developers: Testing Crash Reporter

To verify crash reporter works:

### Test Crash Trigger
Add this to any button click in development:
```java
throw new RuntimeException("Test crash");
```

### Check Logs Were Saved
```bash
adb shell "run-as com.live.luplive ls files/crashes/"
```

### View Crash Log Viewer
```bash
adb shell am start -n com.live.luplive/.activity.CrashLogActivity
```

---

## 🔥 Firebase Crashlytics (Automatic - Already Configured)

Crashes are **automatically** uploaded to Firebase Crashlytics if:
- Device has internet connection
- App is configured with `google-services.json`

**View crashes:**
1. Go to Firebase Console → Crashlytics
2. See real-time crash reports from all users
3. Filter by version, device, etc.

**No action needed from testers** — crashes auto-upload in the background.

---

## ✅ Summary

**For Testers:**
1. When app crashes, run: `adb shell am start -n com.live.luplive/.activity.CrashLogActivity`
2. Tap latest crash → Copy → Send to team

**For Team:**
- Check Firebase Crashlytics dashboard for all crashes
- Request manual logs from testers only if Firebase doesn't capture it

**For Users (Production):**
- Crashes auto-upload to Firebase
- No action needed from end users
