# LupLive — ক্লায়েন্ট QA টেস্ট (সহজ বাংলা)

**তারিখ:** ২০২৬-০৮-২৮  
**কে ব্যবহার করবে:** ক্লায়েন্ট / QA (ডেভেলপার ছাড়াই)  
**লগইন:** `docs/LUP-QA-SYSTEM-GUIDE-BN.md` সেকশন ৩ (User ID + Password)

প্রতিটি টাস্কে শেষে টিক দিন:

- ☐ PASS — ঠিকমতো হয়েছে  
- ☐ FAIL — হয়নি / ভুল  
- ☐ NEED IMPROVEMENT — আছে কিন্তু আরও ভালো চাই  

Actual Result ও Screenshot খালি রাখুন — আপনি লিখবেন।

---

## বাগ রিপোর্ট ফর্ম (যখন FAIL)

```
Bug ID:
Bug Title:
কোন Role:
User ID:
কীভাবে সমস্যা হয়েছে:
Expected Result:
Actual Result:
Screenshot / Video:
Device:
App Version:
Priority:  ☐ Critical  ☐ High  ☐ Medium  ☐ Low
```

---

## TASK T-01 — সাধারণ ইউজার লগইন

**কার জন্য:** সাধারণ User (`880001`)  
**Priority:** High

ধাপ:
1. অ্যাপে User ID + Password দিয়ে লগইন করুন।
2. My Profile খুলুন।

যা হওয়ার কথা: লগইন হবে। Host/Agency/BD সেন্টার দেখাবে না — User Panel দেখাবে।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  
Screenshot: ________________

---

## TASK T-02 — গিফট ক্যাটালগ (Master Admin)

**কার জন্য:** Master Admin (ওয়েব)  
**Priority:** High

ধাপ:
1. `https://admin.luplive.com` এ Admin লগইন।
2. Gift Category / Gift খুলুন।
3. একটি গিফটের কয়েন দেখুন। নতুন গিফট যোগ করতে পারলে যোগ করুন।

যা হওয়ার কথা: গিফট লিস্ট আসবে। সেভ হলে অ্যাপেও সেই গিফট দেখা যাবে (অ্যাপ রিফ্রেশ/রিওপেন)।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  
Screenshot: ________________

---

## TASK T-03 — লাইভে গিফট পাঠানো

**কার জন্য:** Gift Sender `880009` + Host `880002`  
**Priority:** Critical

ধাপ:
1. Host লাইভ (Video অথবা Voice) চালু করুক।
2. `880009` সেই রুমে ঢুকে একটি গিফট পাঠাক।
3. Host-এর Wallet / rCoin দেখুন।
4. Admin → Broadcast Data তে সেই গিফট আছে কিনা দেখুন।

যা হওয়ার কথা: Sender-এর Diamond কমবে। Host-এর rCoin বাড়বে। Broadcast Data তে রেকর্ড থাকবে।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  
Screenshot: ________________

---

## TASK T-04 — সিট ইউজারকে গিফট (Voice)

**কার জন্য:** User + Host (Voice room, সিটে কেউ বসা)  
**Priority:** High

ধাপ:
1. Voice রুমে হোস্ট + অন্তত একজন সিট ইউজার।
2. গিফট প্যানেল খুলে সিট ইউজার সিলেক্ট করে সেন্ড।

যা হওয়ার কথা: সিট ইউজারকে গিফট যাবে (শুধু হোস্টে নয়)।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  
Screenshot: ________________

---

## TASK T-05 — Admin Salary Rule

**কার জন্য:** Master Admin  
**Priority:** Critical

ধাপ:
1. Admin → Salary → Target Rules (`/admin/salary/rules`)।
2. Live এবং Voice আলাদা ট্যাব/লিস্ট আছে কিনা দেখুন।
3. Gift Target, Hour, Day, Salary Amount চেঞ্জ করে সেভ করুন।
4. পেজ রিফ্রেশ করে সেই মান আছে কিনা দেখুন।

যা হওয়ার কথা: দুই রুমের আলাদা রুল সেভ হবে এবং পরেও থাকবে।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  
Screenshot: ________________

---

## TASK T-06 — Host Salary দেখা (Phone Panel) — এখন যা আছে

**কার জন্য:** Host `880002`  
**Priority:** Critical  
**নোট:** অ্যাপের ভিতরে আলাদা Salary পেজ **এখন নেই**। Host Center (ওয়েব) খুলে Salary টাইল দেখুন।

ধাপ:
1. Host দিয়ে অ্যাপে লগইন।
2. My Profile → Host Center।
3. **Salary** টাইল চাপুন।
4. Live Room এবং Voice Room দুটো কার্ড দেখুন (টার্গেট, গিফট, ঘণ্টা, দিন, Eligible)।

যা হওয়ার কথা: এই মাসের Live ও Voice আলাদা দেখাবে। গিফট দিলে Live/Voice আলাদা কাউন্ট হবে।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  
Screenshot: ________________  
Comment: অ্যাপে নেটিভ Salary স্ক্রিন চাইলে FAIL নয় — **NEED IMPROVEMENT / Missing on Android**।

---

## TASK T-07 — Android অ্যাপে Host Salary

**কার জন্য:** Host  
**Priority:** Critical

ধাপ:
1. শুধু Android অ্যাপ (Host Center ছাড়া) থেকে Salary খোঁজুন — Wallet / Profile মেনু।

যা হওয়ার কথা (ক্লায়েন্ট চাওয়া): এই মাসের Salary, Target, Gift, Hours, Eligible, History।  
**কোড অনুযায়ী এখন:** এই স্ক্রিন **নেই**।

Expected (চাওয়া): Salary দেখা যাবে।  
Expected (বর্তমান সিস্টেম): মেনু পাওয়া যাবে না।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  

---

## TASK T-08 — Admin Host Salary লিস্ট

**কার জন্য:** Master Admin  
**Priority:** Critical

ধাপ:
1. `/admin/salary/sheet` খুলুন।
2. Live / Voice ট্যাব বদলান।
3. মাস সিলেক্ট করুন। নাম/ID সার্চ করুন।
4. Eligible হোস্ট দেখুন। Generate / Approve / Pay চেষ্টা করুন (টেস্ট হোস্টে)।

যা হওয়ার কথা: হোস্ট লিস্ট, টার্গেট পূরণ, স্ট্যাটাস দেখাবে। Pay করলে হোস্ট rCoin বাড়বে।

যা এখন নাও থাকতে পারে: Agency-wise / BD-wise ফিল্টার, Reject বাটন।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  
Screenshot: ________________

---

## TASK T-09 — Salary Pay হলে Wallet

**কার জন্য:** Admin + Host  
**Priority:** Critical

ধাপ:
1. একটি Eligible হোস্টের Salary Pay করুন (টেস্ট অ্যাকাউন্ট)।
2. Pay-এর আগে ও পরে Host-এর rCoin নোট করুন।
3. Admin Commission Ledger / Wallet হিস্ট্রি দেখুন।

যা হওয়ার কথা: Host rCoin বাড়বে। স্ট্যাটাস PAID হবে।  
নোট: স্ক্রিনে `$` লেখা থাকতে পারে, কিন্তু ব্যালেন্স **rCoin** এ যোগ হয় — এটা কনফিউজিং হলে NEED IMPROVEMENT।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  
Screenshot: ________________

---

## TASK T-10 — Bank Details

**কার জন্য:** Host / Agency  
**Priority:** High

ধাপ:
1. প্যানেলে Bank Account খুলুন।
2. আলাদা আলাদা: নাম, ব্যাংক, শাখা, অ্যাকাউন্ট নম্বর ফিল্ড আছে কিনা দেখুন।
3. Admin কি Approve/Reject করতে পারে দেখুন।

যা হওয়ার কথা (চাওয়া): আলাদা ফিল্ড + অ্যাডমিন অনুমোদন।  
**এখন:** সাধারণত একটা টেক্সট বক্স/রিড-অনলি। Approve ফ্লো নেই।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  

---

## TASK T-11 — Redeem / Payment Approval

**কার জন্য:** Host (Cash Out) + Master Admin  
**Priority:** High

ধাপ:
1. Host অ্যাপে Cash Out রিকোয়েস্ট দিন।
2. Admin → Payment Approval / User Redeem দেখুন।
3. Approve করুন।

যা হওয়ার কথা: রিকোয়েস্ট লিস্টে আসবে। Approve হলে স্ট্যাটাস বদলাবে।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  

---

## TASK T-12 — KYC

**কার জন্য:** যেকোনো রোল + Master Admin  
**Priority:** Medium

ধাপ:
1. প্যানেল → KYC Verification → নাম/ID/ছবি সাবমিট।
2. Admin → Request Approval বা KYC Review → View → Approve বা Reject।

যা হওয়ার কথা: সাবমিটের পর অ্যাডমিন নাম, নম্বর, ছবি দেখতে পাবে।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  

---

## TASK T-13 — Agency কমিশন

**কার জন্য:** Agency `880003` + Host তার নিচে  
**Priority:** High

ধাপ:
1. Host-কে গিফট পাঠান।
2. Agency Income / Wallet দেখুন।

যা হওয়ার কথা: Agency কমিশন বাড়বে (সেটিংসের %)।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  

---

## TASK T-14 — Salary Notification

**কার জন্য:** Host  
**Priority:** Medium

ধাপ:
1. Admin Salary Pay করার পর Host-এর Messages / Push দেখুন।

যা হওয়ার কথা (চাওয়া): “Salary Paid” মেসেজ।  
**এখন:** সাধারণত আসে না।

Result: ☐ PASS ☐ FAIL ☐ NEED IMPROVEMENT  
Actual Result: ________________  

---

## সম্পূর্ণ ব্যবসা ফ্লো (একসাথে)

এই অর্ডারে টেস্ট করুন — প্রতি ধাপে PASS/FAIL:

| ধাপ | কাজ | Result |
|-----|-----|--------|
| 1 | User লগইন | ☐ P ☐ F ☐ NI |
| 2 | Host হয় / Agency under | ☐ P ☐ F ☐ NI |
| 3 | Live শুরু | ☐ P ☐ F ☐ NI |
| 4 | User গিফট পাঠায় | ☐ P ☐ F ☐ NI |
| 5 | Host income বাড়ে | ☐ P ☐ F ☐ NI |
| 6 | Agency commission বাড়ে | ☐ P ☐ F ☐ NI |
| 7 | Salary tile-এ target বাড়ে | ☐ P ☐ F ☐ NI |
| 8 | Eligible হয় (টার্গেট+ঘণ্টা) | ☐ P ☐ F ☐ NI |
| 9 | Admin Generate/Approve/Pay | ☐ P ☐ F ☐ NI |
| 10 | Host rCoin বাড়ে | ☐ P ☐ F ☐ NI |
| 11 | Host অ্যাপে Salary History | ☐ P ☐ F ☐ NI |
| 12 | Paid নোটিফিকেশন | ☐ P ☐ F ☐ NI |

ধাপ 11–12 বর্তমান কোডে **হওয়ার কথা নয়** (Missing)। FAIL মানে বাগ নয় — ডেভেলপমেন্ট বাকি।

---

## রোল-ওয়াইজ ছোট চেকলিস্ট

| Role | কী টেস্ট | ID |
|------|----------|-----|
| User | লগইন, গিফট, ওয়ালেট | T-01, T-03 |
| Host | লাইভ, income, salary tile, cashout | T-03, T-06, T-11 |
| Agency | Add/invite host, income | T-13 |
| BD | Add Agency, earnings | QA গাইড সেকশন ৮ |
| Sub Admin | Add BD | QA গাইড |
| CM | Add Sub Admin, salary rules দেখা (শুধু Admin এডিট) | T-05 |
| Direct/Coin Seller | Buy/Sell/Recharge | QA গাইড |
| Master Admin | Gift, Salary sheet, KYC, Redeem, Reports | T-02, T-05, T-08, T-12 |

বিস্তারিত অ্যাকাউন্ট: `docs/LUP-QA-SYSTEM-GUIDE-BN.md`
