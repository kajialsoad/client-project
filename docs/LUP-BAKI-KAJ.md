# LupLive — বাকি কাজের লিস্ট

**তারিখ:** ২০২৬-০৯-০১  
**ভাষা:** সহজ বাংলা  
**নোট:** যা ইতিমধ্যে কাজ করে (Gift CRUD, Admin Salary Pay, KYC, Role portal) এখানে নেই — শুধু **বাকি** কাজ।

বিস্তারিত যাচাই: `docs/LUP-CODEBASE-GAP-REPORT.md`  
QA টেস্ট: `docs/LUP-CLIENT-QA-TASKS-BN.md`  
ডেভ টাস্ক: `docs/LUP-DEVELOPER-SALARY-GIFT-TASKS.md`

---

## আগে ক্লায়েন্ট যে ৬টা সিদ্ধান্ত দেবে

এগুলো না দিলে ডেভেলপার ভুল জিনিস বানাবে।

| # | প্রশ্ন | এখন সিস্টেম কী করে |
|---|--------|---------------------|
| 1 | স্যালারি **ব্যাংকে ডলার** যাবে, নাকি অ্যাপে **rCoin** যোগ হবে? | Pay করলে rCoin বাড়ে, স্ক্রিনে `$` লেখা |
| 2 | **নতুন মাসিক Salary** নাকি **পুরনো সাপ্তাহিক Host Settlement** — কোনটা অফিসিয়াল? | দুটোই আলাদা আলাদা আছে |
| 3 | Host নিজে **Pay Request** করবে, নাকি শুধু Admin generate করবে? | শুধু Admin |
| 4 | ব্যাংক তথ্য **KYC-এর ভিতর**, নাকি আলাদা Approve? | একটা টেক্সট, Approve নেই |
| 5 | Fake লাইভের গিফট কি আসল ইনকাম গণনা হবে? | না — শুধু diamond কাটে |
| 6 | অ্যাপ **Android** থাকবে (Flutter নয়)? | অ্যাপ Android (`LupLiveas`) |

---

## P0 — আগে করতে হবে (Critical)

| # | কাজ | কে দেখবে | এখন কী আছে | কী বাকি |
|---|-----|-----------|-------------|---------|
| 1 | **Android অ্যাপে Host Salary** | Host | API আছে; Phone Panel এ দেখা যায় | অ্যাপে Live/Voice ট্যাব, টার্গেট, Eligible, History |
| 2 | **`$` না rCoin — লেবেল ঠিক করা** | Admin + Host | Pay = rCoin | ক্লায়েন্ট সিদ্ধান্তের পর সব জায়গায় একই একক |

---

## P1 — জরুরি (High)

| # | কাজ | কে দেখবে | কী বাকি |
|---|-----|-----------|---------|
| 3 | Admin Salary **Reject** বাটন + কারণ | Master Admin | Backend আছে, UI নেই |
| 4 | Salary লিস্টে **Agency / BD / CM ফিল্টার** | Master Admin | শুধু হোস্ট সার্চ আছে |
| 5 | Settlement **আবার Generate** করলে নতুন হিসাব | Admin | একবার হলে পুরনো সংখ্যা আটকে থাকে |
| 6 | **Salary নোটিফিকেশন** (Eligible / Approved / Paid) | Host | কোড নেই |
| 7 | গিফট কমিশন **একই Agency চেইন** | Agency / BD | `hostAgency` vs HostProfile মিলছে না |
| 8 | গিফট পাঠালে **Sender-এর Wallet হিস্ট্রি** | User | অনেক সময় outgoing রো হয় না |
| 9 | Lucky gift — Salary কাউন্ট vs আসল rCoin | Host / Admin | হিসাব mismatch হতে পারে |

---

## P2 — পরে (Medium)

| # | কাজ | কী বাকি |
|---|-----|---------|
| 10 | **ব্যাংক ফিল্ড** আলাদা (নাম, ব্যাংক, শাখা, অ্যাকাউন্ট) + Admin Approve | এখন একটা টেক্সট / read-only |
| 11 | Host নিজে **Salary Request** | শুধু Admin generate |
| 12 | Salary Rule এ **ONCE / PER_SLAB** অপশন UI | Model আছে, ফর্ম নেই |
| 13 | Admin **ম্যানুয়াল বোনাস / কাটা** | নতুন salary তে নেই |
| 14 | Redeem এ **Transaction ID / Paid By** | এখন description ফ্রি টেক্সট |
| 15 | Phone Panel **Income Transfer** mock সরানো | Toast দিয়ে বন্ধ |
| 16 | Host/Agency/BD প্যানেলে salary share দেখা | মূলত Phone Sim / ledger |

---

## P3 — পরেও করা যায় (Low)

| # | কাজ | কী বাকি |
|---|-----|---------|
| 17 | মাস শেষে **অটো Salary Generate** | Cron নেই |
| 18 | আলাদা **Salary Report** পেজ | নেই |
| 19 | Rule চেঞ্জ CM রিকোয়েস্ট → Admin Approve | Admin সরাসরি এডিট করে |
| 20 | Fake লাইভ গিফট = আসল ইনকাম কি না | প্রোডাক্ট সিদ্ধান্ত |
| 21 | পুরনো weekly Settlement মার্জ | ক্লায়েন্ট সিদ্ধান্ত #2 |

---

## যা বাকি নয় (ইতিমধ্যে আছে)

এগুলো নতুন করে বানানো লাগবে না:

- Admin Gift যোগ/এডিট/ডিলিট
- লাইভ/ভয়েসে আসল গিফট পাঠানো (হোস্ট + সিট)
- Admin Salary Rule (Live/Voice টার্গেট, ঘণ্টা, দিন)
- Admin Salary Pay করলে হোস্ট rCoin বাড়ানো
- Phone Panel এ Host Salary দেখা
- KYC সাবমিট + Master Admin Approve/Reject
- রোল পোর্টাল (Agency / BD / CM / Sub Admin)

---

## সাজেস্টেড অর্ডার

1. ক্লায়েন্ট উপরের ৬টা সিদ্ধান্ত দেবে  
2. Android Host Salary (P0)  
3. `$` / rCoin লেবেল (P0)  
4. Admin Reject + ফিল্টার + snapshot ফিক্স (P1)  
5. গিফট চেইন + wallet হিস্ট্রি বাগ (P1)  
6. নোটিফিকেশন (P1)  
7. ব্যাংক ফিল্ড (P2) — সিদ্ধান্তের পর  

**কোড এখনই শুরু করা হয়নি** — এই লিস্ট কনফার্ম হলে ইমপ্লিমেন্টেশন শুরু করা যাবে।
