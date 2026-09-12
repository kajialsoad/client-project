# LupLive: Master System Architecture, 7-Center Encyclopedia & Implementation Roadmap

> **স্থায়ী মাস্টার ডকুমেন্টেশন**: LupLive প্ল্যাটফর্মের কান্ট্রি ম্যানেজার, সাব অ্যাডমিন, বিজনেস ডেভেলপার (BD), এজেন্সি সেন্টার, হোস্ট সেন্টার, P2P কয়েন সেলার ডেস্ক, ইউজার সেন্টার এবং মাস্টার অ্যাডমিনের পূর্ণাঙ্গ পেজ ম্যাপ, বাটন, কলাম, হায়ারার্কি ও ইকোনমিক আর্কিটেকচার।

---

## ১. ভূমিকা ও চেইন অফ কমান্ড (System Hierarchy & Chain of Command)

LupLive প্ল্যাটফর্মটিকে আন্তর্জাতিক মানের (Poppo Live, Bigo Live, Chamet-এর সমকক্ষ) করার জন্য একটি সুরক্ষিত ও সুনির্দিষ্ট হায়ারার্কি ডিজাইন করা হয়েছে:

```
👑 MASTER ADMIN / MOTHER ADMIN (সেন্ট্রাল ব্যাংক ও পলিসি মেকার)
   │
   ▼
🏛️ COUNTRY MANAGER (CM) — (জাতীয় প্রধান / সুপ্রিম টেরিটরি হেড)
   │
   ▼
🛡️ SUB ADMIN (রিজিওনাল ম্যানেজার / জোন কন্ট্রোলার)
   │
   ▼
💼 BUSINESS DEVELOPER (BD) — (ফিল্ড ও এজেন্সি একুইজিশন হেড)
   │
   ▼
🏬 AGENCY (হোস্ট রিক্রুটমেন্ট ও টিম ম্যানেজমেন্ট)
   │
   ▼
🎤 HOST (লাইভ ও অডিও ব্রডকাস্টার)
```

### কান্ট্রি ম্যানেজারের হায়ারার্কি ও একচ্ছত্র নিয়ন্ত্রণ (Territory Lock):
1. **টেরিটরি লক**: কান্ট্রি ম্যানেজার তার দেশের (যেমন: বাংলাদেশ) সুপ্রিম হেড। কান্ট্রি ম্যানেজার যাকে সাব অ্যাডমিন, যাকে বিডি (BD) এবং যাকে এজেন্সি হিসেবে অনবোর্ড করবে—তারা শতভাগ ওই নির্দিষ্ট কান্ট্রি ম্যানেজারের অধীনে লকড থাকবে (`parent = countryManagerId`)।
2. **একক কমিশন প্রবাহ**: ওই এজেন্সিগুলোর হোস্টরা লাইভ করলে বা গিফট পেলে—সেই হোস্ট থেকে এজেন্সি (১৫%), এজেন্সি থেকে বিডি (৩%), বিডি থেকে সাব অ্যাডমিন (১.৫%) হয়ে গ্লোবাল টেরিটরি কমিশন (১-২%) সরাসরি ওই নির্দিষ্ট কান্ট্রি ম্যানেজারের অ্যাকাউন্টে ঢুকবে। অন্য কোনো দেশের বা রিজিয়নের কান্ট্রি ম্যানেজার এতে হস্তক্ষেপ করতে পারবে না।
3. **স্থগিত ও কোটা নিয়ন্ত্রণ**: কান্ট্রি ম্যানেজার তার অধীনে থাকা যেকোনো সাব অ্যাডমিন, বিডি, এজেন্সি বা সেলারকে সাময়িকভাবে স্থগিত (`Freeze/Ban`), পারফরম্যান্স নিরীক্ষণ এবং কোটা নির্ধারণ করার পূর্ণ ক্ষমতা রাখে।

---

## ২. সমস্ত সেন্টারের সম্পূর্ণ মিসিং পেজ, বাটন ও কলামের পূর্ণাঙ্গ তালিকা (The Master Encyclopedia)

---

### 🏛️ সেন্টার ১: কান্ট্রি ম্যানেজার সেন্টার (Country Manager Portal)
* **বিদ্যমান পেজসমূহ**: `subAdmin`, `bdMembers`, `agencyMember`, `directSeller`, `addCoinSeller`, `cmGiftStore`, `sendCoin`।

#### মিসিং পেজসমূহ, বাটন ও কলাম (All Missing Pages):
1. 🌍 **Territory Live Monitor & Overview Page (`countryOverview`)**:
   - **কাজ**: পুরো দেশে এই মুহূর্তে কতজন হোস্ট ভিডিও লাইভে আছে, কতজন অডিও রুমে আছে, আজ মোট কত কোটি ডায়মন্ড সেল হলো এবং কত ক্যাশআউট হলো তার রিয়েল-টাইম ন্যাশনাল ড্যাশবোর্ড।
   - **অ্যাকশন বাটন**: `Emergency Territory Freeze`, `Export National Report`, `Live Map View`।
   - **মেট্রিক্স ও কার্ডস**: Total Active Hosts Live (🟢), Gross Country Turnover (USD/BDT), Today's Mint Demand, Platform Net Profit (20%)।
2. 🏦 **Country Coin Pool & Liquidity Vault Page (`countryLiquidity`)**:
   - **কাজ**: মাস্টার অ্যাডমিন থেকে দেশে আনা মোট কয়েন স্টক, সেলারদের পুলে কত কয়েন অবশিষ্ট আছে এবং রিচার্জের ফ্লো কন্ট্রোল।
   - **অ্যাকশন বাটন**: `Request Bulk Mint from Admin`, `Allocate Stock to Direct Sellers`।
   - **কলামসমূহ**: `Seller Name`, `Allocated Stock`, `Sold Today`, `Remaining Balance`, `Health Status` (`Healthy` / `Low Stock`)।
3. 📊 **Sub-Admin & BD Quota Leaderboard Page (`subAdminRankings`)**:
   - **কাজ**: দেশের কোন সাব-এডমিন এবং কোন বিডি সবচেয়ে বেশি রেভিনিউ দিচ্ছে তার পারফরম্যান্স তালিকা।
   - **কলামসমূহ**: `Rank`, `Sub-Admin / BD Name & ID`, `Total Agencies`, `Active Hosts`, `Monthly Volume ($)`, `Territory Commission Share`।
4. 📢 **Country-Wide Official Notice Page (`nationalBroadcast`)**:
   - **কাজ**: দেশের সমস্ত সাব-এডমিন, বিডি, এজেন্সি ও হোস্টদের কাছে এক ক্লিকে অফিশিয়াল পুশ অ্যালার্ট পাঠানো।
   - **অ্যাকশন বাটন**: `Send National Broadcast`।
5. ⚖️ **Territory Dispute & Settlement Desk (`countrySettlement`)**:
   - **কাজ**: বড় কোনো কয়েন সেলার বা এজেন্সির পেমেন্ট ও ইনকাম নিয়ে বিরোধ দেখা দিলে কান্ট্রি ম্যানেজারের চূড়ান্ত সিদ্ধান্ত দেওয়ার পেজ।
   - **অ্যাকশন বাটন**: `Approve Settlement`, `Freeze Disputed Wallet`, `Escalate to Master Admin`।

---

### 🛡️ সেন্টার ২: সাব অ্যাডমিন সেন্টার (Sub Admin Portal)
* **বিদ্যমান পেজসমূহ**: `bdMembers`, `agencyMember`, `directSeller`, `roleEarnings`।

#### মিসিং পেজসমূহ, বাটন ও কলাম (All Missing Pages):
1. 🏢 **Regional Activity & Turnover Page (`subAdminRegional`)**:
   - **কাজ**: সাব-এডমিনের নির্দিষ্ট অঞ্চলের (যেমন: ঢাকা রিজিয়ন) দৈনিক মোট ডায়মন্ড খরচ, মোট হোস্ট সংখ্যা ও আয় ট্র্যাক করা।
   - **কলামসমূহ**: `Region Name`, `Active BD Count`, `Active Agencies`, `Today Stream Hours`, `Total rCoin Volume`।
2. ⚖️ **BD Onboarding Quota Tracker Page (`bdQuotaTracker`)**:
   - **কাজ**: তার অধীনে থাকা বিডিরা মাসে কয়টি করে নতুন এজেন্সি যুক্ত করার টার্গেট পেয়েছিল এবং কে কতটুকু পূরণ করেছে তা দেখা।
   - **কলামসমূহ**: `BD Name & ID`, `Target Agencies` (e.g. 10), `Achieved` (e.g. 8), `Progress Bar` (80%), `Status` (`On Track` / `Warning`)।
   - **অ্যাকশন বাটন**: `Set BD Quota`, `Send Quota Warning`।
3. 📦 **Sub-Seller Stock Allocation Page (`regionalStock`)**:
   - **কাজ**: অঞ্চলের ডাইরেক্ট সেলারদের কাছে পাইকারি ডায়মন্ড স্টক ডিস্ট্রিবিউট করা।
   - **অ্যাকশন বাটন**: `Transfer Sub-Stock`, `View Seller Ledger`।
4. 📢 **Regional Notice Desk (`regionalNotice`)**:
   - **কাজ**: তার রিজিয়নের সমস্ত বিডি ও এজেন্সিকে মিটিং বা টার্গেট নোটিশ পাঠানো।

---

### 💼 সেন্টার ৩: বিজনেস ডেভেলপার সেন্টার (BD Portal)
* **বিদ্যমান পেজসমূহ**: `agencyMember`, `roleEarnings`, `requestInbox`, `applyHub`।

#### মিসিং পেজসমূহ, বাটন ও কলাম (All Missing Pages):
1. 📊 **Agency Performance & Live Monitor Page (`bdAgencyBoard`)**:
   - **কাজ**: বিডির অধীনে থাকা এজেন্সিগুলোর ভেতর কোন এজেন্সি কেমন কাজ করছে এবং কার কয়জন হোস্ট লাইভ করছে তা দেখা।
   - **কলামসমূহ**: `Agency Name & Code`, `Total Hosts`, `Live Now Hosts` (🟢), `Monthly Live Hours`, `Gross Coins`, `BD 3% Commission`।
   - **অ্যাকশন বাটন**: `WhatsApp Agency Owner`, `View Agency Roster`।
2. 📈 **Agency Growth & Recruitment Funnel Page (`agencyRecruitment`)**:
   - **কাজ**: নতুন কোনো এজেন্সি আবেদন করলে তাদের ব্যাকগ্রাউন্ড, কতজন হোস্ট আনতে পারবে তা যাচাই করে অনুমোদন দেওয়া।
   - **অ্যাকশন বাটন**: `Approve Agency`, `Reject with Reason`।
3. 📢 **BD Broadcast to Agencies Page (`bdBroadcast`)**:
   - **কাজ**: বিডির সকল এজেন্সির লিডারদের ইনবক্সে এক ক্লিকে টার্গেট এলার্ট পাঠানো।
4. 📑 **3% Override Commission Statement Page (`bdCommissionLedger`)**:
   - **কাজ**: কোন এজেন্সির কোন হোস্টের লাইভ থেকে বিডির ৩% কমিশন বাবদ কত কয়েন ঢুকছে তার স্বচ্ছ ডেট-ওয়াইজ হিসাব।

---

### 🏬 সেন্টার ৪: এজেন্সি সেন্টার (Agency Center)
* **বিদ্যমান পেজসমূহ**: `hostMember`, `inviteHost`, `applyRecord`, `teamMembers`, `directAssign`, `requests`, `kyc`, `setting`, `policy`।

#### মিসিং পেজসমূহ, বাটন ও কলাম (All Missing Pages):
1. 📊 **Host Performance & Valid Days Page (`hostPerformance`)**:
   - **কাজ**: হোস্টের দৈনিক সময়, মাসিক সময়, ভ্যালিড দিন (১৮/২২ দিন), স্যালারি স্ল্যাব প্রোগ্রেস ও লাইভ স্ট্যাটাস (ভিডিও/অডিও)।
   - **কলামসমূহ**: `Host Name & Avatar`, `Live Type` (Video 0 / Audio 1), `Today Live Time` (e.g. 3h 15m), `Monthly Hours` (68h), `Valid Days` (18/22), `Target Slabs` (500k rCoins, 82%), `Live Status` (`LIVE NOW` vs `Offline`)।
   - **অ্যাকশন বাটন**: `WhatsApp Host` (১ ক্লিকে চ্যাট), `Daily Logs`, `Live Now Filter`।
2. 📈 **Agency 15% Commission Ledger Page (`agencyCommission`)**:
   - **কাজ**: এজেন্সির নিজস্ব ১৫% টিম কমিশন দেখার ও সেলারের কাছে ক্যাশআউট করার ডেট-ওয়াইজ স্টেটমেন্ট।
   - **কলামসমূহ**: `Date`, `Host Name & User ID`, `Host Live Coins Earned`, `Agency 15% Share` (rCoin & USD), `Settlement Status` (`Credited`)।
   - **অ্যাকশন বাটন**: `Withdraw Commission to Coin Seller`।
3. ⚠️ **Host Policy Violation & Strike Tracker Page (`hostViolations`)**:
   - **কাজ**: কোন হোস্ট কপিরাইট অডিও বা ইনঅ্যাক্টিভিটির জন্য সতর্কবার্তা খেয়েছে তার তালিকা।
   - **কলামসমূহ**: `Penalized Host ID & Name`, `Violation Reason`, `Strike Count` (Strike 1, 2, 3), `Penalty Status` (Room Frozen 24h), `Evidence Screenshot`।
   - **অ্যাকশন বাটন**: `Send Agency Warning`, `View Evidence Screenshot`, `Resolve Strike`।
4. 📢 **Agency Broadcast to Hosts Page (`agencyBroadcast`)**:
   - **কাজ**: এজেন্সির সব হোস্টকে এক ক্লিকে অফিশিয়াল নোটিশ পাঠানো।
5. 💬 **Host Support Chat Desk (`hostChatDesk`)**:
   - **কাজ**: হোস্টদের প্রশ্নের উত্তর দেওয়ার জন্য ওয়ান-স্টপ ইনবক্স।

---

### 🎤 সেন্টার ৫: হোস্ট সেন্টার (Host Center)
* **বিদ্যমান পেজসমূহ**: `salary`, `platformPolicy`, `setting`, `kyc`, `requests`।

#### মিসিং পেজসমূহ, বাটন ও কলাম (All Missing Pages):
1. 🏆 **Top Fans & Gifter Leaderboard Page (`hostTopFans`)**:
   - **কাজ**: Today, This Week, This Month ফিল্টারে সেরা ১০ জন গিফটারের ছবি, নাম, ওয়েলথ লেভেল ও কয়েনের তালিকা।
2. 🎯 **Daily & Weekly Missions Page (`hostMissions`)**:
   - **কাজ**: "৬০ মিনিট লাইভ করুন ➔ ৫০ rCoin", "২টি পিকে খেলুন ➔ স্পেশাল বুস্ট" টাস্ক ট্র্যাকার ও Claim বাটন।
3. ⚔️ **PK Battle Performance & Analytics Page (`hostPkAnalytics`)**:
   - **কাজ**: মোট পিকে ম্যাচ, Win/Loss Rate (%), Winning Streak, Top PK MVP Gifters তালিকা।
4. 📅 **Live Schedule & Push Notice Page (`hostLiveSchedule`)**:
   - **কাজ**: পরবর্তী লাইভের সময় নির্ধারণ ও ফলোয়ারদের পুশ অ্যালার্ট পাঠানো।
5. 🌟 **Host Level 1-50 Privileges Page (`hostLevelPrivileges`)**:
   - **কাজ**: হোস্ট লেভেল বৃদ্ধির সাথে সাথে স্পেশাল রুম ফ্রেম, এন্ট্রি ইফেক্ট আনলক করার পেজ।
6. 📊 **Real-time Viewer Analytics Page (`hostViewerAnalytics`)**:
   - **কাজ**: পিক ভিউয়ার্স (Peak Viewers), নতুন ফলোয়ার্স, গড় ওয়াচ টাইম (Average Watch Time)।
7. 💬 **One-Click Agency Support / Chat (`hostAgencyChat`)**:
   - **কাজ**: হোস্ট সেন্টার থেকে সরাসরি এজেন্সির ওনার/ম্যানেজারকে তাৎক্ষণিক মেসেজ ও কল।
8. ⚠️ **Warning & Community Rules Page (`hostWarningCenter`)**:
   - **কাজ**: হোস্টের আইডিতে কোনো ওয়ার্নিং বা স্ট্রাইক আছে কিনা তা দেখার পেজ।
9. 🔄 **Switch to User Mode Toggle**:
   - **কাজ**: হোস্ট সেন্টারের ভেতর থেকেই সাধারণ ইউজার মোডে গিয়ে গিফট দেওয়া বা ডায়মন্ড ওয়ালেটে যাওয়ার সুইচ।

---

### 💰 সেন্টার ৬: P2P কয়েন সেলার ডেস্ক (Coin Seller Desk)
* **বিদ্যমান পেজসমূহ**: `buyCoin`, `sellCoin`, `rechargeCoin`, `sendToUser`।

#### মিসিং পেজসমূহ, বাটন ও কলাম (All Missing Pages):
1. 📋 **P2P Buyer Order Management & Escrow Desk (`p2pOrders`)**:
   - **কাজ**: অ্যাপ থেকে ইউজাররা কয়েন কেনার যে রিকোয়েস্ট পাঠাবে, সেলার TrxID ও রিসিট দেখে Confirm & Release Coins বাটনে চাপ দিয়ে কয়েন ছাড়বে।
   - **কলামসমূহ**: `Order ID` (`#P2P-8841`), `Buyer ID`, `Diamonds` (10,000), `Price` (৳1,100 BDT), `Payment Method` (`bKash Personal`), `User TrxID`, `Receipt Screenshot`, `Countdown Timer`।
   - **অ্যাকশন বাটন**: `Confirm & Release Coins`, `Report Dispute`, `View Receipt Screenshot`।
2. ⚙️ **P2P Exchange Rate & Payment Method Settings (`p2pSettings`)**:
   - **কাজ**: সেলার তার বিক্রয় মূল্য (১০,০০০ ডায়মন্ড = ১,১০০ টাকা) এবং বিকাশ/নগদ নাম্বার সেট করার পেজ।
   - **অ্যাকশন বাটন**: `Save Rate`, `Toggle Online/Offline Status`।
3. 📜 **P2P Completed Transaction Ledger (`p2pLedger`)**:
   - **কাজ**: কার কার কাছে কয়েন বিক্রি করা হলো তার সম্পূর্ণ অডিট হিস্ট্রি।
4. ⚖️ **Dispute & Appeal Center (`p2pDisputeDesk`)**:
   - **কাজ**: কোনো বায়ার ফেক TrxID দিলে অ্যাডমিনের কাছে অভিযোগ জানানোর পেজ।

---

### 👑 সেন্টার ৭: মাস্টার অ্যাডমিন (Master Admin Panel)
* **বিদ্যমান পেজসমূহ (Admin Sidebar > User Management > Master Admin-এ যা যা অলরেডি তৈরি আছে) ✅**:
  1. 👤 **Master Admin Overview / Staff** (`/admin/masterAdmin` ➔ `MasterAdmin.js`): মাস্টার অ্যাডমিন স্টাফ লিস্ট, পারমিশন ও স্যালারি সেটেলমেন্ট অ্যাপ্রুভাল।
  2. 💰 **Recharge Coin Management** (`/admin/masterAdmin/rechargeCoinManagement` ➔ `RechargeCoinManagement.js`): সেলারদের জন্য রিচার্জ কয়েন ও স্টক লোড ম্যানেজমেন্ট।
  3. 💸 **Sell Coin Management** (`/admin/masterAdmin/sellCoinManagement` ➔ `SellCoinManagement.js`): সেলারদের rCoin সেল ও উইথড্রয়াল ম্যানেজমেন্ট।
  4. 📋 **Request Approval** (`/admin/masterAdmin/requestApproval` ➔ `RequestApproval.js`): সেলারদের কয়েন ক্রয়ের রিকোয়েস্ট ভেরিফিকেশন ও অনুমোদন।
  5. 💳 **Payment Approval** (`/admin/masterAdmin/paymentApproval` ➔ `PaymentApproval.js`): পেমেন্ট ট্রানজেকশন অ্যাপ্রুভাল ড্যাশবোর্ড।
  6. 📊 **Master Reports Submenu**:
     - 📈 *Report Recharge Coin* (`/admin/masterAdmin/report/rechargeCoin` ➔ `ReportRechargeCoin.js`): রিচার্জ হিস্ট্রি ও সামারি।
     - 📉 *Report Sell Coin* (`/admin/masterAdmin/report/sellCoin` ➔ `ReportSellCoin.js`): সেল হিস্ট্রি ও স্টেটমেন্ট।
     - 👥 *Report User Request* (`/admin/masterAdmin/report/userRequest` ➔ `ReportUserRequest.js`): ইউজারদের রিকোয়েস্ট অ্যানালিটিক্স।
     - 📑 *Report Payment Request* (`/admin/masterAdmin/report/paymentRequest` ➔ `ReportPaymentRequest.js`): পেমেন্ট অডিট রিপোর্ট।

#### অতিরিক্ত যে অ্যাডভান্সড ফিচারগুলো মাস্টার অ্যাডমিনে যুক্ত করা হবে (Missing Advanced Enhancements) 🚀:
1. 🏦 **Central Currency Mint & Vault Auditor (`masterVault`)**:
   - **কাজ**: প্ল্যাটফর্মে মোট কয়েন = সেলারদের পুল + ইউজারদের ওয়ালেট। জিরো-লিক ব্যালেন্স অডিটর যাতে কোনো বাগ বা হ্যাকিংয়ে ফেক কয়েন তৈরি না হয়।
2. 📈 **Platform P&L Live Calculator (`platformProfitLoss`)**:
   - **কাজ**: আজকের মোট টার্নওভার, কোম্পানির ২০% নিট প্রফিট, লাকি গিফটের ১০% ট্যাক্স এবং লাইভ ব্যালেন্স শিট।
3. ⚙️ **Global Dynamic Commission Slider (`globalCommissionRates`)**:
   - **কাজ**: এজেন্সি (১৫%), বিডি (৩%), সাব-এডমিন (১.৫%), কান্ট্রি ম্যানেজার (১%) কমিশন অ্যাডমিন প্যানেল থেকে ১ ক্লিকে পরিবর্তনের কন্ট্রোল।
4. 🛡️ **Anti-Fraud & Self-Gifting Shield (`fraudShield`)**:
   - **কাজ**: একই ডিভাইস বা আইপি থেকে হোস্টকে ফেক কয়েন পাঠিয়ে স্যালারি লুটের চেষ্টা স্বয়ংক্রিয়ভাবে ব্লক করার অ্যালার্ট ডেস্ক।

---

## ৩. সাধারণ ইউজার সেন্টার (User Center) কোর ও মিসিং ফিচার

### বর্তমানে যা যা আছে ✅
* প্রোফাইল বেসিকস (নাম, ছবি, বায়ো, আইডি, ফলোয়ার/ফলোয়িং)।
* ওয়ালেট ও ব্যালেন্স (ডায়মন্ড ও rCoin)।
* ভিআইপি প্ল্যান (Become VIP)।
* ভার্চুয়াল স্টোর (Avatar Frame, Ride Car)।
* মাই পোস্ট ও রিলস।
* কাপল / ফ্রেন্ডশিপ স্পেস।
* হোস্ট রিকোয়েস্ট ও ইনভাইট ফ্রেন্ডস।

### মিসিং ইউজার ফিচারসমূহ (Missing User Features) 🚀
1. 🏆 **Wealth Level & Top Gifter Ranking**: ডায়মন্ড খরচের ওপর ভিত্তি করে লেভেল ১-১০০ ওয়েলথ ব্যাজ ও গ্লোবাল লিডারবোর্ড।
2. 🎒 **User Backpack / Inventory**: কেনা ফ্রেম, এন্ট্রি কার, চ্যাট বাবল ও ফ্রি ভাউচার সংরক্ষণ ও ব্যবহারের ব্যাগ।
3. 🎁 **Daily Check-in & Free Tasks**: Day 1 থেকে Day 7 লগইন বোনাস ও ওয়াচ লাইভ মিশন।
4. 🎖️ **Achievement Medals Showcase**: ফার্স্ট রিচার্জ মেডেল, মিলিয়নেয়ার স্পেন্ডার, পিকে বুস্টার মেডেল।
5. 🛡️ **Guardian / Knight System**: প্রিয় হোস্টের গোল্ডেন গার্ডিয়ান সিট বুকিং ও এক্সক্লুসিভ এন্ট্রি।
6. 🎮 **Mini-Games & Lucky Center**: Fruit Roulette, Lucky Wheel, Greedy গেমস।
7. 🔒 **Stealth Mode / Privacy Controls**: বড় স্পেন্ডারদের জন্য ছদ্মনামে লাইভে প্রবেশ ও ব্যালেন্স গোপনীয়তা।

---

## ৪. পিওর কয়েন সেলার ও মাদার অ্যাডমিন ভিত্তিক ক্লোজড-লুপ ইকোনমিক মডেল

### কোর আর্কিটেকচার (Zero-Bank, Zero-Gateway Flow)
```
                            👑 MOTHER ADMIN PANEL
                             (সেন্ট্রাল ব্যাংক / মিন্ট)
                                   ▲          │
                    [বাল্ক ক্যাশআউট]│          │[বাল্ক স্টক ক্রয়]
                                   │          ▼
                            💰 COIN SELLER DESK
                            (অনুমোদিত মার্চেন্ট)
                                   ▲          │
                     [rCoin বিক্রয়]│          │[ডায়মন্ড সেল]
                                   │          ▼
                            🎤 USERS & HOSTS
                            (সাধারণ ইউজার ও লাইভ হোস্ট)
```

### ১,১০০ টাকার বাস্তব লেনদেনের হিসাব (Real Case Simulation)
* **চরিত্রসমূহ**: রাহিম (দর্শক), করিম (কয়েন সেলার), সুমাইয়া (হোস্ট), আলমগীর (এজেন্সি ওনার), LupLive কোম্পানি।
* **ধাপ ১**: কয়েন সেলার করিম কোম্পানির কাছ থেকে ৳১,০০০ দিয়ে পাইকারি ১০,০০০ ডায়মন্ড কিনল ➔ **কোম্পানি নগদ ৳১,০০০ অগ্রিম পেল**।
* **ধাপ ২**: দর্শক রাহিম করিমের কাছ থেকে ৳১,১০০ দিয়ে ১০,০০০ ডায়মন্ড কিনল ➔ **সেলার করিমের লাভ ৳১০০**।
* **ধাপ ৩**: রাহিম হোস্ট সুমাইয়াকে লাইভে ১০,০০০ ডায়মন্ডের ভার্চুয়াল গিফট দিল ➔ **কোম্পানি ২০% প্ল্যাটফর্ম ফি কেটে নিল (৳২০০ নিট লাভ)**।
* **ধাপ ৪**: অবশিষ্ট ৮,০০০ rCoin বণ্টন:
  - হোস্ট সুমাইয়া পেল: ৬,৫৬০ rCoin (৳৬৫৬)
  - এজেন্সি পেল (১৫%): ১,২০০ rCoin (৳১২০)
  - বিডি পেল (৩%): ২৪০ rCoin (৳২৪)
* **ধাপ ৫**: সবাই কয়েন সেলার করিমের কাছে rCoin দিয়ে ক্যাশ নিল। করিম ওই rCoin দিয়ে আবার নতুন ইউজারের কাছে বিক্রি করবে অথবা মাদার অ্যাডমিনে রিডিম করবে।

---

## ৫. আর্থিক রেভিনিউ মডেল ও মাসিক আয় প্রজেকশন

### বেঞ্চমার্ক (Monthly Baseline):
* সক্রিয় ইউজার: ১০,০০০ জন | সক্রিয় হোস্ট: ১,০০০ জন | এজেন্সি: ৫০টি | বিডি: ১০ জন | কয়েন সেলার: ২০ জন
* মাসিক মোট ডায়মন্ড টার্নওভার: **$১,০০,০০০ ডলার (১ কোটি ২০ লাখ টাকা / ১২০ লাখ টাকা)**

### মডেল ১: P2P মার্চেন্ট ও ডায়নামিক স্প্রেড মডেল
| অংশীদার | সংখ্যা | আয়ের নিয়ম / পার্সেন্টেজ | মোট মাসিক আয় (USD) | মোট মাসিক আয় (BDT) | মাথাপিছু গড় আয় |
|---|---|---|---|---|---|
| 🏢 **LupLive কোম্পানি** | ১টি | ২০% প্ল্যাটফর্ম ফি + ২% পাইকারি স্প্রেড | $২২,০০০ | ৳২৬,৪০,০০০ | ২৬.৪ লাখ টাকা/মাস |
| 🎤 **লাইভ হোস্টগণ** | ১,০০০ জন | গিফটিং ও স্যালারি পুল | $৫৫,০০০ | ৳৬৬,০০,০০০ | ৳৬,৬০০ – ৳৬০,০০০ |
| 🏬 **এজেন্সিসমূহ** | ৫০টি | হোস্টদের আয় থেকে ১৫% কমিশন | $১২,০০০ | ৳১৪,৪০,০০০ | ৳২৮,৮০০/মাস প্রতি এজেন্সি |
| 💰 **কয়েন সেলারগণ** | ২০ জন | কেনাবেচায় ১০% রিটেইল স্প্রেড | $১০,০০০ | ৳১২,০০,০০০ | ৳৬০,০০০/মাস প্রতি সেলার |
| 💼 **বিজনেস ডেভেলপার (BD)** | ১০ জন | নেটওয়ার্ক থেকে ৩% ওভাররাইড | $৩,০০০ | ৳৩,৬০,০০০ | ৳৩৬,০০০/মাস প্রতি বিডি |
| 🏛️ **কান্ট্রি ম্যানেজার** | ৩ জন | ১%–২% টেরিটরি ওভারসাইট পুল | $২,০০০ | ৳২,৪০,০০০ | ৳৮০,০০০/মাস মাথাপিছু |

### মডেল ২: লিকুইডিটি রিজার্ভ ও ইন্টারনাল রিসাইক্লিং মডেল
* ৩০% হোস্ট টাকা ক্যাশ না করে ১০% বোনাস ডায়মন্ড কিনে অ্যাপেই গিফটিং/গেমে রিসাইকেল করে।
* কোম্পানির মাসিক নিট লাভ বৃদ্ধি পেয়ে দাঁড়ায়: **$৩৭,০০০ USD (৪৪.৪ লাখ টাকা / মাস)** 🔥

---

## ৬. বর্তমান কোডবেস স্ট্যাটাস ও বাস্তবায়ন গাইড

### ১. অ্যান্ড্রয়েড কোডবেস (`LupLiveas`):
* [ProfileActivity.java](file:///g:/Lup-main/LupLiveas/app/src/main/java/com/live/luplive/profile/activity/ProfileActivity.java): `ACTION_USER_PANEL` থেকে রেস্ট্রিকশন মুছে দেওয়া হয়েছে যাতে হোস্ট ও এজেন্সি মেম্বাররা স্বাধীনভাবে ইউজার সেন্টারে ঢুকতে পারে।

### ২. অ্যাডমিন ও ফোন সিমুলেটর কোডবেস (`admin/frontend`):
* [PhoneSimulator.js](file:///g:/Lup-main/admin/frontend/src/pages/PhoneSimulator.js)
* [phoneSimulator/PhoneSimulatorHost.js](file:///g:/Lup-main/admin/frontend/src/pages/phoneSimulator/PhoneSimulatorHost.js)
* [phoneSimulator/PhoneSimulatorAgency.js](file:///g:/Lup-main/admin/frontend/src/pages/phoneSimulator/PhoneSimulatorAgency.js)
* [phoneSimulator/PhoneSimulatorP2p.js](file:///g:/Lup-main/admin/frontend/src/pages/phoneSimulator/PhoneSimulatorP2p.js)
* [phoneSimulator/PhoneSimulatorBd.js](file:///g:/Lup-main/admin/frontend/src/pages/phoneSimulator/PhoneSimulatorBd.js)
* [phoneSimulator/PhoneSimulatorSubAdmin.js](file:///g:/Lup-main/admin/frontend/src/pages/phoneSimulator/PhoneSimulatorSubAdmin.js)
* [phoneSimulator/PhoneSimulatorCountryManager.js](file:///g:/Lup-main/admin/frontend/src/pages/phoneSimulator/PhoneSimulatorCountryManager.js)

---
