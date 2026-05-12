# হোস্ট সিট রিটার্ন ফিক্স ডকুমেন্টেশন

## সমস্যা
যখন হোস্ট অডিও রুমে সিট 1-8 এ বসে থাকে, তখন মেইন হোস্ট সিটে (উপরের মাঝখানে) ক্লিক করলে কিছু হচ্ছিল না। হোস্ট তার মূল সিটে ফিরে যেতে পারছিল না।

## মূল কারণ
যখন হোস্ট সিট 1-8 এ বসে, তখন:
- `mainHostProfileImage` ভিউটি `GONE` হয়ে যায় (লাইন 891)
- `mainHostSeatIcon` ভিউটি `VISIBLE` হয় (লাইন 895)

আগের কোডে `mainHostProfileImage` এ ক্লিক লিসেনার ছিল, কিন্তু যেহেতু এটি GONE অবস্থায় থাকে, তাই ক্লিক লিসেনার কাজ করছিল না।

## সমাধান
`mainHostSeatIcon` এ ক্লিক লিসেনার যোগ করা হয়েছে যা হোস্ট সিটে বসার সময় VISIBLE থাকে।

### পরিবর্তিত ফাইল
- `LupLiveas/app/src/main/java/com/live/luplive/live/activity/HostLiveAudioActivity.java`

### পরিবর্তনের বিবরণ
**লাইন 1896-1968**: `initLister()` মেথডে

**আগে:**
```java
binding.mainHostProfileImage.setOnClickListener(v -> {
    // Click listener code
});
```

**এখন:**
```java
binding.mainHostSeatIcon.setOnClickListener(v -> {
    // Click listener code
});
```

### কিভাবে কাজ করে
1. হোস্ট যখন সিট 1-8 এ বসে, `hostSeatPosition` ভেরিয়েবল সেই সিটের পজিশন (0-7) সংরক্ষণ করে
2. হোস্ট যখন মেইন হোস্ট সিট আইকনে ক্লিক করে:
   - চেক করে `hostSeatPosition >= 0` কিনা (অর্থাৎ হোস্ট কোনো সিটে বসে আছে কিনা)
   - যদি হ্যাঁ, তাহলে `BottomSheetHostMic` দেখায় "Sit Here" অপশন সহ
   - "Sit Here" বাটনে ক্লিক করলে:
     - `EVENT_LESS_PARTICIPATED` ইভেন্ট emit করে বর্তমান সিট থেকে হোস্টকে সরিয়ে দেয়
     - `hostSeatPosition = -1` সেট করে (মেইন সিটে ফিরে যায়)

## টেস্টিং
1. অ্যাপ বিল্ড এবং ইনস্টল করুন: `./gradlew installDebug`
2. অডিও রুম তৈরি করুন
3. হোস্ট হিসেবে সিট 1-8 এর যেকোনো একটিতে বসুন
4. মেইন হোস্ট সিট আইকনে (উপরের মাঝখানে) ক্লিক করুন
5. "Sit Here" বাটন দেখা যাবে
6. "Sit Here" ক্লিক করলে হোস্ট মূল সিটে ফিরে যাবে

## লগ মনিটরিং
```bash
adb -s R58NC53EG5M logcat | grep "HOST SEAT"
```

লগে দেখা যাবে:
- `========== HOST SEAT ICON CLICKED ==========`
- `Current hostSeatPosition: [0-7]`
- `Host is on seat [0-7], showing bottom sheet`
- `Host returning to main seat from position: [0-7]`

## সম্পর্কিত ভেরিয়েবল
- `hostSeatPosition`: হোস্ট কোন সিটে বসে আছে তা ট্র্যাক করে
  - `-1` = মেইন হোস্ট সিটে
  - `0-7` = সিট 1-8 এর যেকোনো একটিতে

## তারিখ
2026-05-09

## স্ট্যাটাস
✅ সম্পন্ন এবং ডিভাইসে টেস্ট করার জন্য প্রস্তুত
