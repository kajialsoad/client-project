# LupLive — Codebase Analysis & Gap Report

**তারিখ:** ২০২৬-০৮-২৮  
**স্কোপ:** কোড → API → Backend → Database → Frontend যাচাই। কোড পরিবর্তন করা হয়নি।  
**রেফারেন্স:** `requirements_docs/*`, `docs/LUP-QA-SYSTEM-GUIDE-BN.md`

**স্ট্যাটাস কোড**

| কোড | অর্থ |
|-----|------|
| A | সম্পূর্ণ কাজ করছে (API + DB + UI) |
| B | আংশিক কাজ করছে |
| C | Bug আছে |
| D | Mock / Fake |
| E | Missing |
| F | Client Decision Required |

---

## সরাসরি উত্তর — Admin Salary vs Gift

**Gift কাজ missing নয়।** Master Admin এ Gift CRUD আছে, লাইভ/ভয়েস রুমে গিফট সকেট দিয়ে সত্যিই কাটে, হোস্ট rCoin বাড়ে, এজেন্সি কমিশন হয়।

**Admin Salary Management missing নয় — কিন্তু অসম্পূর্ণ।** Admin প্যানেলে Rule / Progress / Settlement / Pay আছে এবং Pay করলে হোস্টের `rCoin` বাড়ে। Android অ্যাপে Host Salary স্ক্রিন নেই। Reject UI, Salary Notification, Bank Approval, Auto monthly generate নেই।

ডকুমেন্ট বলছে “Salary Settlement কাজ করে” — **আংশিক সত্য:** Admin ওয়েব থেকে Generate → Approve → Pay → Wallet credit কাজ করে। Host নিজে Request করতে পারে না। Android এ History দেখা যায় না।

---

## ১. প্রজেক্ট স্ট্রাকচার

| অংশ | লোকেশন | নোট |
|-----|---------|-----|
| Android User App | `LupLiveas/` | Kotlin/Java — **Flutter নয়** |
| Admin Panel | `admin/frontend` + `admin/backend` | মূল API এখানে |
| Phone Panel | `admin/frontend` → `/phone-panel` | CM / Sub Admin / Host salary preview |
| Host / Agency / BD / Reseller / CoinSeller | আলাদা frontend | বেশিরভাগই Admin phone-panel iframe |
| Database | MongoDB | User, Agency, HostProfile, ManagementAccount, Wallet, SalaryRule, SalarySettlement, … |
| Auth | App key + Admin JWT + Staff RBAC | পোর্টাল WebView `?id=` |

---

## ২. ফিচার স্ট্যাটাস (কোড যাচাই)

| Feature | Status | বর্তমান অবস্থা | Client-এর প্রয়োজন (ডক) | কী কাজ বাকি | Priority |
|---------|--------|----------------|--------------------------|-------------|----------|
| Flutter App | E | অ্যাপ Android (`LupLiveas`) | ডকে Flutter বলা হয়েছে | ক্লায়েন্টকে জানাতে অ্যাপ Android | F |
| Admin Panel | A | কাজ করে | আছে | — | — |
| Phone Panel | B | রোল গ্রিড real; কিছু Transfer mock | সম্পূর্ণ প্যানেল | Income Transfer mock সরানো | Medium |
| Host Panel | B | Host Center + Phone Sim salary | Salary + settlement | Android salary UI; host frontend legacy settlement আলাদা | High |
| Agency Panel | B | Add Host, invite, commission | Agency ops | নতুন salary share শুধু Phone Sim / ledger | Medium |
| BD / Sub Admin / CM | B | Assign, earnings, send coin | Role portals | Salary share UI সীমিত | Medium |
| Direct Seller / Coin Seller | B | Coin request + sell | আছে | — | — |
| Authentication | A | ID+password / Google | আছে | — | — |
| RBAC | A | Staff permissions | আছে | — | — |
| Wallet diamond/rCoin | A | Real | আছে | Sender gift ledger gap (C) | High |
| Gift catalog (Admin) | A | `/gift`, `/giftCategory` | আছে | — | — |
| Video / Voice live gift | B | Socket `normalUserGift` real; fake rooms mock | Multi-seat gift | Fake gift income নেই; কিছু video path PK-only | High |
| Commission (gift) | B | Agency + BD/CM via Setting % | Live/Voice আলাদা | `hostAgency` vs HostProfile mismatch (C) | High |
| Salary Rule Admin | B | CRUD Live/Voice slabs | Admin manage all fields | `extraBonusMode` UI নেই | Medium |
| Host Salary (app) | E | API আছে; Android কোড নেই | Host দেখবে target/progress | Android dashboard | Critical |
| Host Salary (Phone Sim) | A | `salaryProgress/myProgress` | Preview | প্রোডাকশন অ্যাপে নেই | — |
| Admin Salary sheet | B | Live/Voice, search, generate, approve, pay | Filter by agency/BD/CM, reject, paid list | Agency-wise filter, Reject button | High |
| Salary Settlement | B | PENDING→APPROVED→PAID; rCoin credit | Full flow + history | Host request, auto month, reject UI, notify | High |
| Bank Details | B | Free-text `bankDetails` | Named fields + approval | Structured fields + approve/reject | High |
| Redeem / Payment | B | Redeem + PaymentApproval | TXN ID, paid-by | Dedicated transactionId | Medium |
| KYC | A | Submit + Master Admin review | আছে | Bank এর সাথে লিংক নেই | Low |
| Salary Notification | E | কোড নেই | Eligible/Approved/Paid push | FCM + LUP Official | High |
| Bonus/Deduction (salary) | E | Rule-based time bonus only | Manual adjust | Settlement adjustment | Medium |
| Reports | B | Coin/redeem/role reports | Salary reports | Dedicated salary report | Medium |
| Legacy Host Settlement | B | আলাদা weekly cashout | এক সিস্টেম? | **F — দুই সিস্টেম মার্জ?** | F |

---

## ৩. Salary Management — গভীর যাচাই

### ৩.১ যা আছে (Backend real)

| আইটেম | কোথায় | কীভাবে |
|--------|--------|--------|
| Salary Rule | `SalaryRule` + `/salary/rules` | Gift target, base salary, hours/days, bonuses, Agency/BD/Sub/CM % |
| Live vs Voice | `roomType` 0 / 1 | আলাদা rule ও progress |
| WorkSession | `HostWorkSession` | Live start/end + voice `hostJoinAudioRoom` |
| Gift Target progress | Wallet `type:0` `isIncome` + `roomType` | মাসিক যোগফল |
| Eligibility | gift target + required days | দুটোই পূরণ হলে `eligible` |
| Settlement | `SalarySettlement` | Admin `POST /salary/settlements/:userId` |
| Pay | `PATCH .../status` PAID | `payoutSettlement()` → User.rCoin + upline wallets + CommissionLedger |
| Host preview | Phone Simulator Salary tile | GET `/salaryProgress/myProgress` |

### ৩.২ যা নেই / আংশিক

| আইটেম | Status | নোট |
|--------|--------|------|
| Android Salary screens | E | `LupLiveas` এ `salaryProgress` কল নেই |
| Host নিজে Salary Request | E | শুধু Admin generate করে |
| Auto monthly generate | E | Cron নেই |
| Reject UI | E | Backend `REJECTED` আছে, Admin বাটন নেই |
| Salary History (host app) | E | Settlement DB তে আছে; অ্যাপে দেখায় না |
| Salary push | E | FCM/chat নেই |
| Manual bonus/deduction | E | Legacy settlement এ আছে, নতুন salary তে নেই |
| Agency/BD/CM-wise salary list | E | Progress list user-wise; hierarchy filter নেই |
| `$` vs rCoin | F | UI `$` দেখায়, Pay করলে **rCoin** বাড়ে |
| Rule validity / effective date | E | শুধু `enabled` |
| `extraBonusMode` (ONCE / PER_SLAB) | B | Model আছে, Admin ফর্ম নেই |
| Snapshot refresh | C | একবার settlement হলে পুনরায় হিসাব আপডেট হয় না (`$setOnInsert`) |

### ৩.৩ Expected Settlement Flow vs বাস্তব

```
Calculation     → আছে (calculateProgress)
Eligibility     → আছে
Generate        → Admin only (Host request নেই)
Admin Review    → আছে (list)
Approve         → আছে
Payment         → আছে (in-app rCoin, ব্যাংক ট্রান্সফার ট্র্যাক নেই)
Wallet update   → আছে (PAID এ)
Ledger          → আছে (CommissionLedger + Wallet type 8)
Salary History  → Admin/DB আছে, Host app নেই
Notification    → নেই
```

**ডক অনুযায়ী আছে, কোডবেস অনুযায়ী অসম্পূর্ণ।**

---

## ৪. Admin Salary Rule — ফিল্ড ম্যাট্রিক্স

| ফিল্ড | Admin UI | Backend |
|-------|----------|---------|
| Live / Voice আলাদা | আছে | আছে |
| Gift Target | আছে | আছে |
| Working Hour / Day | আছে | আছে |
| Salary Amount (base) | আছে | আছে |
| Salary Slab / Level name | আছে | আছে |
| Agency / BD / Sub / CM share % | আছে | আছে |
| Extra hours/days + bonus $ | আছে | আছে |
| Active / Inactive (`enabled`) | আছে | আছে |
| Extra bonus ONCE vs PER_SLAB | **নেই** | আছে |
| Rule validity / effective date | **নেই** | **নেই** |
| CM request → Admin approve rule | **নেই** | **নেই** — Admin সরাসরি এডিট |

Hardcoded: period = MONTHLY; timezone env `SALARY_TIMEZONE_OFFSET_MINUTES` (default UTC+6).

---

## ৫. Gift System

| আইটেম | Status | প্রমাণ |
|--------|--------|--------|
| Admin Gift CRUD | A | `/gift`, `/giftCategory`, AllGift.js |
| Voice/PK multi-receiver | A | `normalUserGift` array receivers |
| Host→seat gift | A | restriction তোলা (socket loop) |
| Fake live gift | D | `/history/sendGiftFakeHost` — শুধু sender diamond কাটে |
| Lucky gift | B | Setting %; commission full coin এ (overpay risk) |
| Broadcast Data | A | GiftHistory |
| Salary এ gift count | B | Wallet type 0 + roomType; lucky mismatch সম্ভব |

Admin Gift Manage **কাজ করে**। Salary Manage **আলাদা মেনু** (`/admin/salary/*`) — গিফট ক্যাটালগ স্যালারি পে করে না।

---

## ৬. Bank Details

| ফিল্ড (চাওয়া) | কোডে |
|----------------|------|
| Account Holder / Bank / Branch / Account / Routing | **নেই** — একটা `bankDetails` স্ট্রিং |
| Mobile Banking | **নেই** (Redeem `paymentGateway` আলাদা) |
| Update from Bank Account tile | Phone Sim **read-only** |
| Admin approve/reject bank | **MISSING — DEVELOPMENT REQUIRED** |

KYC = NID/ছবি। Bank = আলাদা, অনুমোদন নেই।

---

## ৭. Payment

Redeem (User/Agency) ও Salary Pay দুটো আলাদা।

| চাওয়া | Redeem | Salary Pay |
|--------|--------|------------|
| Payment method | `paymentGateway` | নেই (in-app rCoin) |
| Amount | আছে | `finalSalary` |
| Reference / TXN ID | `description` ফ্রি টেক্সট | `paymentReference` (UI তে `ADMIN-timestamp`) |
| Paid by / date | আংশিক | `paidAt` |
| History | Redeem tables | Settlement list |
| Host wallet after pay | Redeem কাটে rCoin | Salary **যোগ করে** rCoin |

বাইরের ব্যাংকে টাকা পাঠানোর অডিট ট্রেইল নেই।

---

## ৮. Notification (Salary)

| ইভেন্ট | আছে? |
|--------|------|
| Salary Eligible / Generated / Approved / Rejected / Paid | **না** |
| KYC / Role apply | LUP Official chat আছে |
| Host settlement FCM | কোড কমেন্ট করা |

---

## ৯. Client Decision Required

1. স্যালারি কি **ডলার ব্যাংক ট্রান্সফার** না **rCoin ক্রেডিট**? এখন কোড rCoin।
2. **নতুন SalarySettlement** না **পুরনো weekly Host Settlement** — কোনটা অফিসিয়াল?
3. Host কি নিজে Pay Request করবে, না শুধু Admin generate?
4. Bank details কি KYC-এর অংশ, নাকি আলাদা অনুমোদন?
5. Fake live-এ গিফট কি প্রোডাকশনে দেখাবে?
6. অ্যাপ কি Android থাকবে (Flutter নয়)?

---

## ১০. Priority (ইমপ্লিমেন্টেশনের আগে ক্লায়েন্ট কনফার্ম)

**P0 Critical:** Android Host Salary dashboard (বিদ্যমান API reuse)  
**P1 High:** Admin Reject + filters; salary notifications; `$` vs rCoin ক্ল্যারিফাই; gift/agency chain bug  
**P2 Medium:** Structured bank details; host request payout; extraBonusMode UI; manual adjustment  
**P3:** Auto monthly job; dedicated salary report; merge legacy settlement  

---

## সম্পর্কিত ফাইল

- ক্লায়েন্ট টেস্ট: `docs/LUP-CLIENT-QA-TASKS-BN.md`
- ডেভেলপার টাস্ক: `docs/LUP-DEVELOPER-SALARY-GIFT-TASKS.md`
- পুরনো QA গাইড: `docs/LUP-QA-SYSTEM-GUIDE-BN.md`
