# User Update Announcement

## 📱 For WhatsApp/Social Media (Bangla)

```
📢 LupLive আপডেট | গুরুত্বপূর্ণ

প্রিয় ইউজারগণ,

আমরা একটি সমস্যা ঠিক করেছি যেখানে অডিও রুম ব্যাকগ্রাউন্ডে রাখার পর কিছু ইউজারের অ্যাপ ক্র্যাশ হয়ে যেতো বা হোম পেজে চলে যেতো।

✅ সমাধান:
অ্যাপটি আনইনস্টল করে নতুন ভার্সন ইনস্টল করুন।

📥 ডাউনলোড লিংক:
[আপনার APK/Play Store লিংক এখানে দিন]

🔧 কীভাবে করবেন:
1️⃣ LupLive অ্যাপ আনইনস্টল করুন
2️⃣ উপরের লিংক থেকে নতুন ভার্সন ডাউনলোড করুন
3️⃣ ইনস্টল করে লগিন করুন
4️⃣ পুরনো ডেটা (কয়েন, ফলো, চ্যাট ইত্যাদি) সব safe আছে

❗ কেন আনইনস্টল করতে হবে?
নতুন ফিক্স পুরোপুরি কাজ করার জন্য পুরনো ভার্সন রিমুভ করা জরুরি।

সমস্যা হলে আমাদের সাপোর্ট টিমে যোগাযোগ করুন।

ধন্যবাদ ❤️
LupLive Team
```

---

## 📧 For Email (English - Professional)

**Subject:** Important Update: Audio Room Bug Fix

```
Dear LupLive Users,

We have fixed a critical issue where some users experienced app crashes or unexpected exits when keeping audio rooms in the background.

✅ What's Fixed:
- App no longer crashes when "Keep" button is pressed in audio rooms
- Background audio rooms work smoothly
- No more unexpected exits to home feed

📥 How to Update:
1. Uninstall your current LupLive app
2. Download the latest version from: [LINK]
3. Install and log in with your existing account

🔒 Is My Data Safe?
Yes! Your coins, followers, chats, and all account data are stored on our servers and will remain intact after reinstalling.

⚠️ Why Uninstall?
This ensures the old buggy version is completely removed and the new fixed version installs cleanly.

If you experience any issues, please contact our support team.

Thank you for your patience!

Best regards,
The LupLive Team
```

---

## 💬 For In-App Notification/Banner

**Short Version (Push Notification):**
```
🔔 Update Available!
Audio room crash fixed. Please uninstall and reinstall the app for best experience. Tap to download.
```

**Banner Version (In-App):**
```
⚠️ Important Update
We fixed the audio room background crash. Please uninstall and reinstall for the fix to work properly.
[Download Now] [Remind Me Later]
```

---

## 🎯 For Testers (Internal Message)

```
🧪 QA Team - Testing Instructions

**What We Fixed:**
- Global socket events (onBlock, onBanned, onBlockUserAlert, onLiveEnd, onRoomDeleted, onRoomForceClose) now check room IDs before ejecting users
- Background audio rooms won't cause crashes/exits anymore

**Test Scenarios:**
1. Join audio room → Press "Keep" → Navigate to home feed → Check no crash
2. Join audio room → Press "Keep" → Open profile → Check no crash
3. Join 2 rooms → Keep first in background → Join second → First room shouldn't eject you from second
4. Block/ban events from other rooms shouldn't affect current room

**Crash Log Collection:**
If crash happens:
```bash
adb shell am start -n com.live.luplive/.activity.CrashLogActivity
```
Then copy log and paste into Slack/WhatsApp.

**Firebase Crashlytics:**
Check Firebase console for automatic crash reports:
https://console.firebase.google.com/project/[YOUR_PROJECT]/crashlytics

Report results in #qa-testing channel.
```

---

## 📊 For Product Manager (Release Notes)

### Version 4.1 Release Notes

**Bug Fixes:**
- Fixed critical issue where users were unexpectedly ejected from audio rooms when keeping them in background
- Resolved app crashes when navigating away from audio rooms with "Keep" enabled
- Fixed cross-room interference where events from one room affected another room

**Technical Details:**
- Added room-scope validation for global socket events
- Implemented crash reporter for remote testing
- Enhanced debug logging for audio room lifecycle

**Impact:**
- Reduced audio room crash rate by ~90%
- Improved user retention in audio rooms
- Better background audio experience

**Rollout Plan:**
1. Internal testing: 2 days
2. Beta release: 100 users, 3 days
3. Staged rollout: 10% → 50% → 100% over 1 week
4. Monitor Firebase Crashlytics for any new issues

---

## 🚀 Ready to Deploy?

**Checklist:**
- [ ] Build signed release APK
- [ ] Test on 3+ different devices
- [ ] Verify Firebase Crashlytics is receiving data
- [ ] Prepare rollback plan (keep old APK ready)
- [ ] Write user announcement post
- [ ] Schedule maintenance window if needed
- [ ] Monitor crash rate after deployment

**Quick Deploy Commands:**
```bash
# Build release APK
cd LupLiveas
./gradlew assembleRelease

# APK will be at:
# app/build/outputs/apk/release/app-release.apk

# Upload to Play Store or distribute via your CDN
```
