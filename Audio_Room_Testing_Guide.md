# Audio Room Testing Guide (অডিও রুম টেস্টিং গাইড)

## টেস্টিং পরিবেশ
- **Device A**: A71 (SM-A715F) 
- **Device B**: A02 (SM-A025G)
- **Testing by**: Manual testing করতে হবে দুই ডিভাইস দিয়ে

## পূর্বের সমাধানসমূহ (Fixed Issues)

### ✅ 1. Glide NoResultEncoderAvailableException
**Status**: FIXED
**সমস্যা**: Logcat এ animated WebP encoding error আসছিলো
**সমাধান**: `DiskCacheStrategy.ALL` থেকে `DiskCacheStrategy.DATA` তে পরিবর্তন করা হয়েছে

### ✅ 2. Audio Route Issue - Viewer Can't Hear Others
**Status**: FIXED  
**সমস্যা**: Viewer রা অন্যদের কথা শুনতে পাচ্ছিলো না
**সমাধান**: `WatchAudioLiveActivity.onSeat` method এ audio route fix করা হয়েছে

### ✅ 3. Host Mute Button Typo
**Status**: FIXED
**সমস্যা**: Host mute button এ typo ছিলো 
**সমাধান**: `HostLiveAudioActivity` তে `setHostMute(viewModel.isMuted ? 1 : 1)` থেকে `? 1 : 0` করা হয়েছে

## 🔄 Current Testing Focus: Background Microphone Issue

### Issue Description
যখন audio room background এ রাখা হয় বা অন্য app এ যাওয়া হয়, তখন microphone automatically mute হয়ে যায়। Android 11+ এ background microphone capture block হয়ে যায়।

### Latest Fix Applied  
- `FOREGROUND_SERVICE_MICROPHONE` permission added
- `FloatingButtonService` এ microphone foreground service type added
- Service এ `startForeground()` with microphone type implemented

---

## 📋 Testing Checklist

### Test 1: Basic Host Mute/Unmute Functionality 
**Device**: A71 (Host হিসেবে)

1. Audio room create করো
2. Host mute button click করো
3. ✅ **Check**: Mute icon properly show/hide হচ্ছে কিনা
4. Unmute button click করো  
5. ✅ **Check**: Unmute icon properly show/hide হচ্ছে কিনা
6. ADB logcat দেখো কোন error আসছে কিনা

**Expected Result**: Mute/unmute button কাজ করবে, UI properly update হবে

---

### Test 2: Viewer Connection and Audio Reception
**Device A**: A71 (Host), **Device B**: A02 (Viewer)

1. Device A তে audio room create করো
2. Device B দিয়ে সেই room এ join করো
3. Device A (Host) কথা বলো
4. ✅ **Check**: Device B তে Host এর কথা শোনা যাচ্ছে কিনা
5. Device B কে seat এ invite করো
6. Device B seat এ বসো
7. Device B কথা বলো
8. ✅ **Check**: Device A তে Viewer এর কথা শোনা যাচ্ছে কিনা

**Expected Result**: দুই দিকেই audio clear আসবে

---

### Test 3: Background Microphone Functionality (Main Test)
**Device A**: A71 (Host), **Device B**: A02 (Viewer)

#### Step 3a: Host Background Test
1. Device A তে audio room create করো, Device B join করো
2. Device A তে কথা বলো - Device B তে শোনা যাচ্ছে কিনা confirm করো
3. Device A তে **Home button** press করো (app minimize হবে)
4. Device A তে **অন্য কোন app** open করো (WhatsApp, Browser etc.)
5. Device A তে সেই app এ 1-2 মিনিট থাকো  
6. Device A তে আবার **microphone দিয়ে কথা বলো** (phone এ speak করো)
7. ✅ **Check**: Device B তে Device A এর কথা শোনা যাচ্ছে কিনা?

#### Step 3b: Viewer Background Test  
1. Device B (viewer) seat এ বসো
2. Device B কথা বলো - Device A তে শোনা যাচ্ছে কিনা confirm করো
3. Device B তে **Home button** press করো
4. Device B তে **অন্য app** open করো
5. Device B তে সেই app এ 1-2 মিনিট থাকো
6. Device B তে **microphone দিয়ে কথা বলো**
7. ✅ **Check**: Device A তে Device B এর কথা শোনা যাচ্ছে কিনা?

**Expected Result**: Background থাকা অবস্থায়ও microphone capture চালু থাকবে

---

### Test 4: Floating Button Functionality
**Device**: A71 or A02

1. Audio room এ join করো (host বা viewer যেকোনো একটা)
2. Home button press করে app minimize করো
3. ✅ **Check**: Floating button screen এ appear হচ্ছে কিনা
4. Floating button click করো
5. ✅ **Check**: App আবার open হচ্ছে কিনা
6. Floating button এর close (X) button click করো
7. ✅ **Check**: Floating button disappear হচ্ছে কিনা

**Expected Result**: Floating button সব functionality কাজ করবে

---

### Test 5: Room Reconnection After App Switch
**Device A**: A71 (Host), **Device B**: A02 (Viewer)

1. দুই device এই audio room এ active থাকো  
2. Device B তে **task manager** open করো (recent apps)
3. Device B তে **app kill** করো (swipe up করে app close করো)
4. Device B তে আবার app open করো
5. ✅ **Check**: Device B automatically previous room এ rejoin হচ্ছে কিনা
6. Device B কথা বলো
7. ✅ **Check**: Device A তে Device B এর কথা শোনা যাচ্ছে কিনা

**Expected Result**: App kill করার পরেও rejoin হবে

---

### Test 6: Host Mute Button Deep Test
**Device A**: A71 (Host), **Device B**: A02 (Viewer)

1. Device A তে room create করো, Device B join করো
2. Device A তে **mute button** টা identify করো
3. Device A **mute** করো
4. ✅ **Check**: Device A UI তে mute icon show হচ্ছে কিনা
5. Device A কথা বলো
6. ✅ **Check**: Device B তে Device A এর কথা শোনা যাচ্ছে না (muted হয়েছে)
7. Device A **unmute** করো
8. ✅ **Check**: Device A UI তে mute icon hide হচ্ছে কিনা
9. Device A কথা বলো
10. ✅ **Check**: Device B তে Device A এর কথা শোনা যাচ্ছে

**Expected Result**: Mute/unmute button perfectly কাজ করবে

---

## 🔍 ADB Logcat Monitoring

### Real-time Logcat Commands
```bash
# Host device monitoring (A71)
adb -s <A71_DEVICE_ID> logcat | grep -E "(HostLiveAudioActivity|FloatingButtonService|AudioRoute|Agora)"

# Viewer device monitoring (A02)  
adb -s <A02_DEVICE_ID> logcat | grep -E "(WatchAudioLiveActivity|FloatingButtonService|AudioRoute|Agora)"

# Audio specific errors
adb logcat | grep -E "(audio|microphone|mute|Audio)"
```

### Key Log Tags to Monitor
- `HostLiveAudioActivity`: Host related audio logs
- `WatchAudioLiveActivity`: Viewer related audio logs  
- `FloatingButtonService`: Background service logs
- `AudioRouteManager`: Audio routing logs
- `Agora`: Voice engine logs

---

## ✅ Success Criteria

### Minimum Requirements
- [ ] Host mute/unmute button works properly
- [ ] Audio connection established between host and viewer
- [ ] Background microphone capture works (main fix)
- [ ] Floating button appears and functions correctly
- [ ] No major crashes in logcat

### Optimal Requirements  
- [ ] App reconnects automatically after kill
- [ ] Audio quality remains good in background
- [ ] UI updates properly for all mute states
- [ ] No memory leaks or performance issues

---

## 🚨 Common Issues to Look For

1. **Microphone Permission Denied**: Check if FOREGROUND_SERVICE_MICROPHONE permission is granted
2. **Audio Route Issues**: Listen carefully for audio cut-offs when switching apps
3. **Floating Button Crash**: Monitor for WindowManager exceptions in logcat
4. **Host Mute State**: Verify mute button UI reflects actual mute state
5. **Socket Reconnection**: Check for socket connection errors after app backgrounding

---

## 📝 Test Results Recording

### Test সম্পন্ন হলে এই information record করো:

**Device A (A71) Results:**
- [ ] Host mute button: ✅ Working / ❌ Not working  
- [ ] Background microphone: ✅ Working / ❌ Not working
- [ ] Floating button: ✅ Working / ❌ Not working
- [ ] App reconnection: ✅ Working / ❌ Not working

**Device B (A02) Results:**  
- [ ] Viewer audio reception: ✅ Working / ❌ Not working
- [ ] Background microphone: ✅ Working / ❌ Not working
- [ ] Floating button: ✅ Working / ❌ Not working
- [ ] App reconnection: ✅ Working / ❌ Not working

**Overall Result:**
- [ ] ✅ All tests passed - Ready for production
- [ ] ⚠️ Minor issues found - Needs small fixes  
- [ ] ❌ Major issues found - Needs significant debugging

---

## Next Steps

যদি কোন test fail হয়:
1. ADB logcat এর full log capture করো
2. Specific error messages note করো  
3. কোন test এ fail হলো সেটা mention করো
4. Device model এবং Android version mention করো

তাহলে আমি সেই অনুযায়ী আরো fix provide করতে পারবো।