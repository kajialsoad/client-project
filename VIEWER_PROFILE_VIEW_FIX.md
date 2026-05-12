# ভিউয়ার প্রোফাইল ভিউ ফিক্স ডকুমেন্টেশন

## সমস্যা
যখন ভিউয়াররা অডিও রুমে সিটে বসা ইউজারের প্রোফাইল ইমেজে ক্লিক করত, তখন "This seat is reserved" মেসেজ দেখাত। ভিউয়াররা সেই ইউজারের প্রোফাইল দেখতে পারত না।

## সমাধান
এখন যখন ভিউয়াররা reserved সিটে ক্লিক করবে, তখন "This seat is reserved" মেসেজের পরিবর্তে সেই ইউজারের প্রোফাইল পপআপ দেখাবে।

### পরিবর্তিত ফাইল
- `LupLiveas/app/src/main/java/com/live/luplive/live/activity/WatchAudioLiveActivity.java`

### পরিবর্তনের বিবরণ
**লাইন 2199-2225**: `doWork()` মেথডে

**আগে:**
```java
if (seatItem.isReserved()) {
    new PopupBuilder(WatchAudioLiveActivity.this).showPopUpWithVector(
        R.drawable.ic_no_seat, 
        getString(R.string.this_seat_is_reserved), 
        getString(R.string.please_choose_another_seat), 
        getString(R.string.okay), 
        () -> {}
    );
}
```

**এখন:**
```java
if (seatItem.isReserved()) {
    // Show user profile instead of "seat is reserved" message
    Log.d(TAG, "doWork: Showing profile for user: " + seatItem.getUserId());
    getUser(seatItem.getUserId());
    return;
}
```

### কিভাবে কাজ করে
1. ভিউয়ার যখন reserved সিটে ক্লিক করে
2. `doWork()` মেথড চেক করে সিটটি reserved কিনা
3. যদি reserved হয়:
   - `getUser(seatItem.getUserId())` কল করে
   - এটি `EVENT_GET_USER` সকেট ইভেন্ট emit করে
   - সার্ভার থেকে ইউজার ডেটা আসে `onGetUser()` ইভেন্টে
   - `userProfileBottomSheet.show()` দিয়ে প্রোফাইল পপআপ দেখায়

### বিশেষ নোট
- নিজের সিটে ক্লিক করলে এখনও "Remove" পপআপ দেখাবে (আগের মতোই)
- শুধুমাত্র অন্য ইউজারদের reserved সিটে ক্লিক করলে প্রোফাইল দেখাবে
- Empty সিট এবং locked সিটে ক্লিক করলে আগের মতোই কাজ করবে

## টেস্টিং
1. অ্যাপ ইনস্টল করুন
2. একটা ডিভাইসে হোস্ট হিসেবে অডিও রুম তৈরি করুন
3. হোস্ট সিট 1-8 এর যেকোনো একটিতে বসুন
4. অন্য ডিভাইসে ভিউয়ার হিসেবে রুমে জয়েন করুন
5. ভিউয়ার হিসেবে হোস্টের সিটে ক্লিক করুন
6. হোস্টের প্রোফাইল পপআপ দেখা যাবে (Follow, Message, Block বাটন সহ)

## প্রোফাইল পপআপে যা দেখাবে
- ইউজারের প্রোফাইল ইমেজ (ফ্রেম সহ)
- নাম এবং ID
- Level এবং Agency ব্যাজ
- Age এবং Country
- Charm এবং Agency Leader ব্যাজ
- Followers, Shorts, Posts কাউন্ট
- Follow, Message, Block বাটন

## লগ মনিটরিং
```bash
adb -s R58NC53EG5M logcat | grep "doWork"
```

লগে দেখা যাবে:
- `doWork: isReserved true`
- `doWork: Showing profile for user: [userId]`

## তারিখ
2026-05-09

## স্ট্যাটাস
✅ সম্পন্ন এবং দুইটা ডিভাইসে ইনস্টল হয়েছে
- R58NC53EG5M (SM-A715F)
- R9PRC06TMCV (SM-A025G)
