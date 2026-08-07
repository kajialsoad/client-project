# LupLive — সম্পূর্ণ সিস্টেম গাইড, QA টেস্টিং ও ক্লায়েন্ট ফিডব্যাক ডকুমেন্ট

**ভার্সন:** 1.0  
**তারিখ:** ২০২৬-০৮-০৭  
**উদ্দেশ্য:** কোডবেস অনুযায়ী বর্তমান সিস্টেম বোঝানো, QA টিমকে হাতে-কলমে টেস্ট করানো, গ্যাপ চিহ্নিত করা, এবং ক্লায়েন্টের কাছ থেকে পরিষ্কার ফিডব্যাক নেওয়া।  
**গুরুত্বপূর্ণ:** এই ডকুমেন্টে নতুন ফিচার অনুমান করা হয়নি — যা কোডে আছে শুধু সেগুলোই লেখা।

---

## ১. ডকুমেন্ট কীভাবে ব্যবহার করবেন

1. প্রথমে **সেকশন ৩ (ডেমো অ্যাকাউন্ট)** থেকে User ID + Password নিন।  
2. **সেকশন ৮ (Practical Testing Guide)** অনুসরণ করে ধাপে ধাপে টেস্ট করুন।  
3. প্রতিটি ধাপের পাশে **Pass / Fail / Need Improvement** নোট করুন।  
4. শেষে **সেকশন ১২ (ফিডব্যাক ফর্ম)** পূরণ করে টিমকে পাঠান।  
5. যেখানে ফেল, সেখানে স্ক্রিনশট + User ID + সময় লিখুন।

---

## ২. সিস্টেম আর্কিটেকচার (সহজ ভাষায়)

LupLive তিন স্তরে চলে:

### ২.১ ইউজার অ্যাপ (Android)
- সাধারণ ইউজার লাইভ দেখে, গিফট পাঠায়, ওয়ালেট ব্যবহার করে।  
- যেসব ইউজারের রোল আছে (Host / Agency / BD / CM ইত্যাদি), তারা **My Profile** থেকে নিজের প্যানেল খোলে।  
- অ্যাপে লগইন: **User ID + Password** (`/portalAuth/login`) অথবা Google।

### ২.২ ওয়েব পোর্টাল / প্যানেল
| প্যানেল | URL |
|---------|-----|
| Admin / Master Admin | `https://admin.luplive.com` |
| Phone Panel (CM / Sub Admin / User Panel) | `https://admin.luplive.com/phone-panel/?id=...` |
| Agency | `https://agency.luplive.com/?id=...` |
| Host | `https://host.luplive.com/hostlogin?id=...` |
| BD | `https://bd.luplive.com/?id=...` |
| Direct Seller (Reseller) | `https://reseller.luplive.com/?id=...` |
| Coin Seller | `https://coinseller.luplive.com/?id=...` |

অ্যাপ থেকে প্যানেল খুললে WebView এ `?id=` দিয়ে খোলে — **দ্বিতীয়বার password লাগে না**।  
তবে **আগে অবশ্যই User App এ লগইন** থাকতে হবে, যাতে My Profile এ সঠিক রোল বাটন দেখা যায়।

### ২.৩ ব্যাকএন্ড
- মূল API: Admin backend (`admin.luplive.com`)।  
- রোল লাইভভাবে হিসাব হয় `resolveUserPortalRoles` দিয়ে (Agency / Host / CoinSeller / ManagementAccount থেকে)।  
- স্টেল ফ্ল্যাগ থাকলেও প্যানেল শুধু **সক্রিয় DB রেকর্ড** থাকলেই দেখায়।

### ২.৪ roomType
- `0` = **Video Live**  
- `1` = **Voice / Audio Live**  
Agency, Host, Salary — সব জায়গায় Live ও Voice আলাদা হিসাব হয়।

---

## ৩. ডেমো অ্যাকাউন্ট (QA) — প্রতিটির আলাদা Password

সব অ্যাকাউন্ট **User App → User ID + Password** দিয়ে লগইন করুন।  
হায়ারার্কি ইতিমধ্যে সেট করা আছে:

`CM (880006) → Sub Admin (880005) → BD (880004) → Agency (880003) → Host (880002)`

| Role | User ID | Password | App এ লগইন পর My Profile |
|------|---------|----------|---------------------------|
| সাধারণ ইউজার | `880001` | `User880001@Qa` | User Panel |
| Host (Live) | `880002` | `Host880002@Qa` | Host Center |
| Agency (Live) | `880003` | `Agency880003@Qa` | Agency Center |
| BD | `880004` | `Bd880004@Qa` | BD Center |
| Sub Admin | `880005` | `Sub880005@Qa` | Sub Admin Center (phone-panel) |
| Country Manager | `880006` | `Cm880006@Qa` | Country Manager Center (phone-panel) |
| Direct Seller | `880007` | `Dsl880007@Qa` | Direct Seller / Reseller Center |
| Coin Seller | `880008` | `Cs880008@Qa` | Coin Seller Center |
| Gift Sender (টেস্ট) | `880009` | `Gift880009@Qa` | সাধারণ ইউজার — লাইভে গিফট পাঠাবে |

**Agency Code (Host apply / invite এর জন্য):** `880003`

**Master Admin (ওয়েব):**  
Sidebar → Master Admin মেনু (`/admin/masterAdmin/*`)।  
এটি Staff/Admin লগইন — User App uniqueId নয়। Admin প্যানেলে লগইন করে Master Admin মেনু চেক করুন।

---

## ৪. রোল হায়ারার্কি ও কে কী করতে পারে

```
Master Admin (ওয়েব Admin)
        │
Country Manager (CM)
        │
   Sub Admin
        │
       BD
        │
     Agency
        │
      Host
        │
   সাধারণ ইউজার / ভিউয়ার
```

### ৪.১ সাধারণ ইউজার
- লাইভ দেখা, গিফট, কমেন্ট, ওয়ালেট।  
- Host হতে চাইলে Host Request পাঠায় (Agency কোড দিয়ে বা Admin পথে)।  
- রোল না থাকলে My Profile এ শুধু **User Panel**।

### ৪.২ Host
- Video/Voice লাইভ শুরু করতে পারে (অ্যাপ)।  
- অবশ্যই কোনো **Agency এর আন্ডারে** থাকতে হবে (সংশ্লিষ্ট roomType এ)।  
- গিফট ইনকাম পায়; Agency কমিশন কাটে।  
- স্যালারি টার্গেট পূরণ হলে settlement এর মাধ্যমে স্যালারি পেতে পারে।

### ৪.৩ Agency
- Host invite / accept করে।  
- নিজের হোস্টদের ইনকাম/রিডিম দেখে।  
- গিফট থেকে Agency কমিশন পায়।  
- স্যালারি শেয়ার পায় (নিয়ম অনুযায়ী)।

### ৪.৪ BD
- Agency assign / ট্রি দেখে।  
- কমিশন সেটিং থাকলে গিফট কমিশন পায়।  
- প্যানেল: `bd.luplive.com`।

### ৪.৫ Sub Admin
- BD / কিছু ম্যানেজমেন্ট অ্যাসাইন।  
- Phone panel (`/phone-panel`)।  
- কমিশন চেইনে থাকতে পারে।

### ৪.৬ Country Manager (CM)
- Sub Admin / BD / Agency / Direct Seller অ্যাসাইন করতে পারে (phone panel)।  
- Gift Store UI আছে কিন্তু এখনো অনেক অংশ mock (নিচে গ্যাপ দেখুন)।  
- কমিশন সেটিং থাকলে CM শেয়ার পায়।

### ৪.৭ Direct Seller / Coin Seller
- কয়েন বায়/সেল/রিচার্জ রিকোয়েস্ট।  
- Master Admin সেগুলো Approve/Reject করে।

### ৪.৮ Master Admin
- ওয়েব Admin sidebar।  
- Recharge / Sell Coin request approve।  
- Role request + KYC approve।  
- User/Agency redeem (payment) approve।  
- Salary settlement approve/pay।  
- রিপোর্ট পেজ।

---

## ৫. সাধারণ ইউজার কীভাবে Host হবে (বাধ্যতামূলক ফ্লো)

**মূল নিয়ম:** স্যালারি পেতে হলে ইউজারকে **Host** হতে হবে এবং কোনো **Agency এর আন্ডারে** থাকতে হবে। শুধু সাধারণ ইউজার থাকলে স্যালারি পাবে না।

### পথ A — ইউজার নিজে আবেদন
1. `880001` দিয়ে লগইন (বা নতুন টেস্ট ইউজার)।  
2. Host Request পাঠান + **Agency Code `880003`** দিন (Live)।  
3. Agency (`880003`) লগইন → Host request Accept।  
4. ইউজারের `isHost` অন + Host Center দেখা যাবে।  
5. এখন সে Live শুরু করতে পারবে।

### পথ B — Agency Invite
1. Agency (`880003`) Host invite করে (User ID দিয়ে)।  
2. ইউজার invite Accept করে।  
3. Host হয়ে যায়।

### পথ C — QA রেডি Host
- `880002` ইতিমধ্যে Agency `880003` এর আন্ডারে Host। সরাসরি Live টেস্ট করুন।

---

## ৬. ইনকাম ও স্যালারি ফ্লো (কীভাবে আসে)

### ৬.১ গিফট → ইনকাম
1. Host লাইভ চালু করে।  
2. Gift Sender (`880009`) লাইভে গিফট পাঠায়।  
3. Host এর ওয়ালেটে gift income জমা হয়।  
4. Agency কমিশন কাটে (`setting.agencyCommission`, ডিফল্ট প্রায় ১৫%)।  
5. BD / Sub Admin / CM কমিশন **শুধু তখনই** যায় যদি Admin Setting এ তাদের কমিশন % > 0 থাকে। অনেক সময় এই % ০ থাকে — তখন শুধু Host + Agency দেখা যায়।

চেইন (কোড অনুযায়ী):  
`Host → Agency → BD → Sub Admin → Country Manager`

### ৬.২ স্যালারি কখন পাবে
স্যালারি **অটো পকেটে পড়ে না**। শর্ত:

1. Host হতে হবে + Agency আন্ডারে থাকতে হবে।  
2. ওই মাসের **Gift target** পূরণ।  
3. **কাজের দিন/ঘণ্টা** (WorkSession — লাইভ চালু থাকলে গণনা)।  
4. Salary Rule স্ল্যাব মিললে progress দেখায়।  
5. Admin/Master Admin **Settlement** তৈরি/Approve করে **PAID** করলে Host (+ শেয়ার অনুযায়ী Agency/BD/Sub/CM) কয়েন পায়।

**মনে রাখবেন:**  
- Live (`roomType 0`) ও Voice (`roomType 1`) স্যালারি আলাদা।  
- Agency/BD/CM “নিজে লাইভ না করে” সরাসরি host-এর মতো স্যালারি পায় না — তারা **শেয়ার / কমিশন** পায়।  
- হোস্ট না হলে স্যালারি টার্গেটের অধিকারী নয়।

### ৬.৩ QA কীভাবে স্যালারি ভেরিফাই করবে
1. Host `880002` দিয়ে Video Live চালু।  
2. `880009` দিয়ে বেশি গিফট পাঠান (টার্গেট ছুঁতে)।  
3. Host অ্যাপ/প্যানেলে Salary Progress দেখুন।  
4. Admin → Salary settlements → Approve → Paid।  
5. Host এর `rCoin` বেড়েছে কিনা চেক।  
6. Agency ওয়ালেট/কমিশন বেড়েছে কিনা চেক।

---

## ৭. মূল ফিচার মডিউল (যা আছে)

### ৭.১ Video Live
- Host Live শুরু (`liveUser` API, `audio` false)।  
- Join, gift, comment।  
- Kick / mute / room close — অ্যাপ ও সকেট ফ্লো।

### ৭.২ Audio / Voice Live
- একই Live API তে `audio: true` → Voice room।  
- Salary আলাদা Voice rule দিয়ে হিসাব।

### ৭.৩ Wallet
- Diamond / rCoin ব্যালেন্স।  
- Recharge (পেমেন্ট প্ল্যান), Convert, Redeem (cash out)।  
- Coin Seller: Buy / Sell / Recharge **request** → Master Admin approve।

### ৭.৪ KYC
- Phone panel থেকে KYC submit।  
- Master Admin → Request Approval থেকে Approve/Reject।

### ৭.৫ Role Application
- Agency / BD / Sub Admin আবেদন।  
- Upline বা Master Admin decide করে।

### ৭.৬ Notification
- FCM push (লগইন/অ্যাকশন অনুযায়ী)।  
- ইন-অ্যাপ স্ট্যাটাস (request accept/reject)।  
- সম্পূর্ণ সব ইভেন্টে পুশ গ্যারান্টি নেই — টেস্ট করে নোট করুন।

---

## ৮. Practical Testing Guide (হাতে-কলমে)

প্রতিটি কেসের জন্য লিখুন: **Expected** vs **Actual** + Pass/Fail।

### টেস্ট ০ — লগইন (সব রোল)
| Step | Action | Expected |
|------|--------|----------|
| 0.1 | App খুলে User ID+Password দিয়ে লগইন | হোম স্ক্রিন |
| 0.2 | My Profile খুলুন | সঠিক রোল বাটন দেখা যাবে |
| 0.3 | ভুল password | এরর / লগইন হবে না |
| 0.4 | অন্য রোলের প্যানেল বাটন | দেখা যাবে না / access denied |

প্রতিটি ID (`880001`–`880009`) আলাদা করে করুন।

### টেস্ট ১ — সাধারণ ইউজার → Host
| Step | কে | Action | Expected |
|------|-----|--------|----------|
| 1.1 | 880001 | Host request + Agency Code 880003 | Pending |
| 1.2 | 880003 Agency | Request Accept | Success |
| 1.3 | 880001 | Profile রিফ্রেশ | Host Center দেখা যাবে |
| 1.4 | 880001 | Live শুরু | রুম তৈরি |

### টেস্ট ২ — Agency Host Invite
| Step | কে | Action | Expected |
|------|-----|--------|----------|
| 2.1 | 880003 | Invite host by uniqueId | Invite পাঠানো |
| 2.2 | টার্গেট ইউজার | Accept | Host হয় |

### টেস্ট ৩ — Video Live + Gift + Comment
| Step | কে | Action | Expected |
|------|-----|--------|----------|
| 3.1 | 880002 | Video Live on | রুম লাইভ |
| 3.2 | 880009 | Join + Comment | কমেন্ট দেখা যায় |
| 3.3 | 880009 | Gift পাঠান | Host ব্যালেন্স বাড়ে |
| 3.4 | 880003 Agency | ইনকাম/কমিশন | Agency অংশ বাড়ে (সেটিং অনুযায়ী) |

### টেস্ট ৪ — Voice Live
| Step | কে | Action | Expected |
|------|-----|--------|----------|
| 4.1 | Host (Voice agency থাকলে) | Audio live | Voice রুম |
| 4.2 | Gift | Voice roomType এ ইনকাম | Voice progress এ কাউন্ট |

> নোট: QA Host `880002` এখন Live Agency তে আছে। Voice টেস্টের জন্য আলাদা Voice Agency/Host লাগতে পারে — না থাকলে “Need Environment” নোট দিন।

### টেস্ট ৫ — স্যালারি
| Step | Action | Expected |
|------|--------|----------|
| 5.1 | Host অনেকক্ষণ Live + প্রচুর gift | Progress বাড়ে |
| 5.2 | Target পূরণ | Eligible দেখায় |
| 5.3 | Admin settlement PAID | Host rCoin বাড়ে |
| 5.4 | শুধু সাধারণ ইউজার (880001) | স্যালারি পাবে না |

### টেস্ট ৬ — CM / Sub Admin / BD প্যানেল
| Step | কে | Action | Expected |
|------|-----|--------|----------|
| 6.1 | 880006 | CM panel খুলুন | ট্রি / assign UI |
| 6.2 | 880005 | Sub Admin panel | BD list ইত্যাদি |
| 6.3 | 880004 | BD panel | Agency দেখা যায় |
| 6.4 | Assign নতুন member | সঠিক রোল তৈরি | My Profile এ নতুন বাটন |

### টেস্ট ৭ — Coin Buy/Sell/Recharge → Master Admin
| Step | কে | Action | Expected |
|------|-----|--------|----------|
| 7.1 | 880008 বা 880007 | Buy/Sell/Recharge request | Pending |
| 7.2 | Master Admin → Recharge/Sell page | লিস্টে দেখা যাবে | |
| 7.3 | Approve | ব্যালেন্স অ্যাডজাস্ট | |
| 7.4 | Reject | স্ট্যাটাস Rejected, ব্যালেন্স অপরিবর্তিত |

### টেস্ট ৮ — Role Request + KYC → Master Admin
| Step | Action | Expected |
|------|--------|----------|
| 8.1 | Apply Hub / KYC submit | Pending |
| 8.2 | Master Admin Request Approval | দেখা যাবে |
| 8.3 | Approve/Reject | স্ট্যাটাস আপডেট + রোল তৈরি (approve হলে) |

### টেস্ট ৯ — Payment / Redeem
| Step | Action | Expected |
|------|--------|----------|
| 9.1 | User/Agency redeem request | Pending |
| 9.2 | Master Admin Payment Approval | Approve/Reject কাজ করে |
| 9.3 | Report pages | হিস্টরি দেখা যায় |

### টেস্ট ১০ — Wallet
| Step | Action | Expected |
|------|--------|----------|
| 10.1 | Diamond/rCoin দেখা | সঠিক নম্বর |
| 10.2 | Convert (যদি UI থাকে) | ব্যালেন্স বদলায় |
| 10.3 | History | লেজার এন্ট্রি |

### টেস্ট ১১ — নেটওয়ার্ক / রুম
| Step | Action | Expected |
|------|--------|----------|
| 11.1 | Live চলাকালীন নেট অফ | reconnect বা clear error |
| 11.2 | Host close room | ভিউয়ার বের হয় |
| 11.3 | Rejoin | ঠিকমতো ঢোকে বা রুম শেষ মেসেজ |

---

## ৯. এখন পর্যন্ত কী করা হয়েছে (ডেভ স্ট্যাটাস)

1. **ডায়নামিক রোল (RBAC):** My Profile এ শুধু অ্যাসাইন করা সক্রিয় রোল দেখায়; নরমাল ইউজারে User Panel।  
2. **Additive roles:** BD + CM একসাথে থাকতে পারে।  
3. **Phone panel স্পিড:** cache, skeleton, embedded mode।  
4. **Master Admin পেজ:** mock সরিয়ে real API তে জোড়া — coinRequest, roleApplication, KYC, redeem, agencyRedeem, reports।  
5. **QA ডেমো ইউজার:** `880001`–`880009` + Voice `880011`/`880012` + হায়ারার্কি + আলাদা password।  
6. **CM Gift Store:** real `svga/all` catalog + `svga/frame/:id/assign` (আর SEED mock নয়)।  
7. **Send to User / Sub Seller:** `roleEarning/transferCoin` (আর local balance mutate নয়)।  
8. **Video Live gift:** multi-select Host + PK partner + seats → `normalUserGift` (host self `liveUserGift` সরিয়ে)।  
9. **Voice Live gift:** Host/seat multi-gift আগে থেকেই wired।  
10. **Commission:** Agency 15 / BD 5 / Sub 3 / CM 2 (production Setting)।

---

## ১০. গ্যাপ অ্যানালাইসিস (যা এখনো পুরো ডায়নামিক নয়)

| # | জায়গা | সমস্যা | প্রভাব | সাজেশন |
|---|--------|--------|--------|--------|
| G1 | ~~CM Gift Store~~ | ✅ Frame assign real | — | Create নতুন frame এখনো Master Admin থেকে |
| G2 | ~~Phone Send Gift Buy/Send~~ | ✅ Fake Toast সরানো; catalog browse only | Room থেকে পাঠাতে হবে | OK |
| G3 | ~~Send to Sub/User~~ | ✅ transferCoin | — | Role wallet balance লাগে |
| G4 | Income Transfer / Exchange $ packages | Dollar wallet API নেই | Fake success বন্ধ; Send Coin এ রিডাইরেক্ট | পরে dollar wallet |
| G5 | ~~BD/CM gift commission %~~ | ✅ Setting সেট | — | — |
| G6 | ~~Voice QA host~~ | ✅ 880011 Agency Voice / 880012 Host Voice | — | — |
| G7 | Notification coverage | সব ইভেন্টে পুশ নিশ্চিত নয় | মিস নোটিফ | ইভেন্ট ম্যাট্রিক্স |
| G8 | Leave Agency button | API নেই | Fake success বন্ধ | Host unlink API |
| G9 | Video co-host gift list | PK partner + seats আছে; audience list নেই | Audience-কে gift করতে seat/PK লাগে | Co-host join list যোগ |

---

## ১১. ভবিষ্যৎ রোডম্যাপ (সাজেশন — ক্লায়েন্ট ডিরেকশন অনুযায়ী)

### ফেজ A — স্ট্যাবিলিটি ✅ (মূল কাজ করা)
- ✅ Mock স্ক্রিন হাইড বা real API।  
- ✅ Commission % প্রোডাকশন সেটিং কনফার্ম।  
- ✅ Voice QA অ্যাকাউন্ট।  
- ⬜ Master Admin + Phone panel E2E রিগ্রেশন (QA করে)।

### ফেজ B — CM সম্পূর্ণ ডায়নামিক (চলমান)
- ✅ Gift Store Frame assign real।  
- ⬜ Income dollar Transfer/Exchange packages।  
- ✅ CM ও Master Admin: Send Coin / approve paths real।

### ফেজ C — স্যালারি/রিপোর্ট উন্নয়ন
- Host/Agency ড্যাশবোর্ডে সহজ স্যালারি স্ট্যাটাস।  
- মাসিক অটো settlement প্রিভিউ।  
- এক্সপোর্টযোগ্য রিপোর্ট।

### ফেজ D — নোটিফিকেশন ও UX
- Request accept/reject/gift/salary পুশ ম্যাট্রিক্স।  
- প্যানেল লোড আরও দ্রুত।

**এখন আমরা এখানে আছি:** Phase A মূলত complete + mock→dynamic (Gift Store / Transfer / Video gift) + Voice QA।  
**পরবর্তী:** G4 dollar exchange, G7 notifications, G8 leave-agency API — ক্লায়েন্ট অগ্রাধিকার।

---

## ১২. ক্লায়েন্ট / QA ফিডব্যাক ফর্ম

প্রতিটি মডিউলে টিক দিন এবং মন্তব্য লিখুন।

### ১২.১ মডিউল স্ট্যাটাস

| মডিউল | Pass | Fail | Need Improvement | মন্তব্য |
|-------|------|------|------------------|---------|
| App Login (ID+Password) | ☐ | ☐ | ☐ | |
| My Profile Role Buttons | ☐ | ☐ | ☐ | |
| User Panel | ☐ | ☐ | ☐ | |
| Host Center / Live Start | ☐ | ☐ | ☐ | |
| Agency Accept/Invite Host | ☐ | ☐ | ☐ | |
| BD Panel | ☐ | ☐ | ☐ | |
| Sub Admin Panel | ☐ | ☐ | ☐ | |
| Country Manager Panel | ☐ | ☐ | ☐ | |
| Direct Seller / Coin Seller | ☐ | ☐ | ☐ | |
| Video Live Gift/Comment | ☐ | ☐ | ☐ | |
| Voice Live | ☐ | ☐ | ☐ | |
| Salary Progress | ☐ | ☐ | ☐ | |
| Salary Settlement Paid | ☐ | ☐ | ☐ | |
| Master Admin Recharge/Sell | ☐ | ☐ | ☐ | |
| Master Admin Request/KYC | ☐ | ☐ | ☐ | |
| Master Admin Payment | ☐ | ☐ | ☐ | |
| Reports | ☐ | ☐ | ☐ | |
| Wallet / Redeem | ☐ | ☐ | ☐ | |
| Notification | ☐ | ☐ | ☐ | |

### ১২.২ অগ্রাধিকার (ক্লায়েন্ট পূরণ করবেন)
1. আগে কোন ৩টা জিনিস ঠিক করতে হবে?  
   - _______________________________  
   - _______________________________  
   - _______________________________  

2. কোন ফিচার বাদ / হাইড করতে চান?  
   - _______________________________  

3. স্যালারি নিয়মে পরিবর্তন চাইলে লিখুন (টার্গেট, শেয়ার % ইত্যাদি):  
   - _______________________________  

4. পরবর্তী ডেমোর তারিখ: _______________

### ১২.৩ বাগ রিপোর্ট টেমপ্লেট
```
Title:
User ID:
Role:
Steps:
Expected:
Actual:
Screenshot/Video:
Device/App version:
Severity: High / Medium / Low
```

---

## ১৩. দ্রুত রেফারেন্স — লগইন চিটশিট

```
880001 / User880001@Qa     → সাধারণ ইউজার
880002 / Host880002@Qa     → Host Live (Agency 880003)
880003 / Agency880003@Qa   → Agency Live (Code: 880003)
880004 / Bd880004@Qa       → BD
880005 / Sub880005@Qa      → Sub Admin
880006 / Cm880006@Qa       → Country Manager
880007 / Dsl880007@Qa      → Direct Seller
880008 / Cs880008@Qa       → Coin Seller
880009 / Gift880009@Qa     → Gift Sender
880011 / AgencyV880011@Qa  → Agency Voice (Code: 880011)
880012 / HostV880012@Qa    → Host Voice (Agency 880011)
```

**লগইন ধরন:** Lup User App → User ID + Password (Google নয়)।  
**প্যানেল:** My Profile → Center বাটন → WebView।

---

## ১৪. সারাংশ (এক নজরে)

- সব রোলের মানুষ **আগে User App এ password দিয়ে লগইন** করে।  
- প্যানেল আলাদা অ্যাপ নয় — Profile থেকে খোলে।  
- স্যালারি পেতে **Host + Agency আন্ডার + টার্গেট + Admin Paid** লাগে।  
- Master Admin ওয়েবে request approve করে Phone panel এর সাথে DB দিয়ে সিঙ্ক।  
- CM Gift Store / Send Coin / Video multi-gift এখন **real API** (dollar Income Exchange এখনো নয়)।  
- QA অ্যাকাউন্ট রেডি; Live + Voice আলাদা; প্রতিটির **আলাদা password**।  

ক্লায়েন্ট এই ডকুমেন্ট দিয়ে টেস্ট শেষ করে ফিডব্যাক ফর্ম পাঠালে পরবর্তী ডেভেলপমেন্ট প্ল্যান ও সময়ের এস্টিমেট দেওয়া হবে।

---

*এই ডকুমেন্ট Lup-main কোডবেস ও প্রোডাকশন QA অ্যাকাউন্ট সিডের উপর ভিত্তি করে তৈরি।*
