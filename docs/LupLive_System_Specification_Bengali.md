# LupLive: সম্পূর্ণ সিস্টেম আর্কিটেকচার, ব্যাকএন্ড অ্যানালাইসিস এবং কয়েন সেলার / রিসেলার ডাইনামিক স্পেসিফিকেশন ডকুমেন্ট
*(LupLive Full System Architecture, Backend Analysis & Dynamic Specification Document)*

**তারিখ:** ০২ সেপ্টেম্বর, ২০২৬  
**সংস্করণ:** ৪.৪ (Production Ready)  
**প্রস্তুতকারক:** Antigravity AI Engineering Team  

---

## ১. সিস্টেম ওভারভিউ এবং মূল লক্ষ্য (System Overview & Platform Goals)

**LupLive** হলো একটি হাই-স্কেল লাইভ অডিও/ভিডিও স্ট্রিমিং, পিকে ব্যাটল এবং ভার্চুয়াল গিফটিং প্ল্যাটফর্ম। প্ল্যাটফর্মটির অর্থনৈতিক কেন্দ্রবিন্দু হলো **Diamond** (ভার্চুয়াল কারেন্সি যা ইউজাররা কেনে এবং গিফট করে) এবং **rCoin / Salary Balance** (যা হোস্ট ও এজেন্সিরা গিফট বা লাইভ স্ট্রিমিং পারফরম্যান্সের মাধ্যমে আয় করে এবং ক্যাশআউট করে)।

```mermaid
graph TD
    SuperAdmin[Super Admin / Platform Owner] --> MasterAdmin[Master Admin]
    MasterAdmin --> SubAdmin[Sub Admin]
    SubAdmin --> BD[Business Developer]
    BD --> Agency[Agencies]
    Agency --> Host[Hosts / Streamers]
    
    DirectSeller[Direct Seller] --> Reseller[Resellers]
    Reseller --> CoinSeller[Coin Sellers / Shipping Agents]
    CoinSeller --> User[General App Users]

    User -- "Gifts / Diamond" --> Host
    Host -- "rCoin / Earnings" --> PlatformIncome[My Income Wallet]
    PlatformIncome -- "Salary Recharge" --> UserDiamond[User Diamond Wallet]
    PlatformIncome -- "Cash Withdrawal" --> BankBkashNagad[bKash / Nagad / Bank]
    PlatformIncome -- "Shipping Agent Payout" --> CoinSeller
```

---

## ২. ইউজার রোল এবং মাল্টি-টিয়ার ইন্টারকানেকশন (User Roles & Ecosystem Hierarchy)

LupLive ব্যাকএন্ডে প্রতিটি রোলের সুনির্দিষ্ট কাজ, অধিকার এবং আন্তঃসংযোগ রয়েছে:

| রোল (Role) | কাজ ও দায়িত্ব (Responsibilities) | অর্থনৈতিক ভূমিকা (Financial Flow) |
|---|---|---|
| **Super Admin** | প্ল্যাটফর্মের সম্পূর্ণ নিয়ন্ত্রণ, গ্লোবাল সেটিংস ও কমপ্লায়েন্স। | মাস্টার কয়েন মিন্টিং ও সিস্টেম প্রফিট নিয়ন্ত্রণ। |
| **Master Admin** | আর্থিক ট্রানজেকশন এপ্রুভাল ও উইথড্রয়াল ম্যানেজমেন্ট। | উইথড্রয়াল ও বাল্ক রিচার্জ এপ্রুভ করা। |
| **Sub Admin** | রিজিওনাল অপারেশন ও ফিল্ড টিম মনিটরিং। | বিডি (BD) ও এরিয়া বাজেট মনিটরিং। |
| **BD (Business Developer)** | নতুন এজেন্সিকে প্ল্যাটফর্মে অনবোর্ড করা। | এজেন্সির মোট কয়েন ফ্লো থেকে কমিশন অর্জন। |
| **Agency** | হোস্টদের রিক্রুট, ট্রেনিং এবং লাইভ স্ট্রিমিং ম্যানেজ করা। | হোস্টদের অর্জিত rCoin-এর উপর রেভিনিউ শেয়ারিং। |
| **Host / Anchor** | অডিও/ভিডিও লাইভ শো ও পিকে ব্যাটলের মাধ্যমে গিফট সংগ্রহ। | লাইভ গিফটিং থেকে rCoin / ডলারে ইনকাম। |
| **Reseller** | প্ল্যাটফর্ম থেকে বাল্ক কয়েন কিনে সেলারদের ডিস্ট্রিবিউট করা। | হোলসেল রেটে কয়েন কেনা-বেচা। |
| **Coin Seller (Shipping Agent)** | সাধারণ ইউজারদের কাছে সরাসরি ডায়মন্ড বিক্রি ও ক্যাশআউট করা। | রিচার্জ ও ইউজার উইথড্রয়াল প্রসেসিং। |
| **General User** | কয়েন রিচার্জ করে হোস্টদের গিফট পাঠানো ও লাইভ উপভোগ করা। | ডায়মন্ড ক্রয়কারী ও কনজিউমার। |

---

## ৩. সম্প্রতি যুক্ত হওয়া ৯টি স্ক্রিন এবং তাদের সম্পূর্ণ ডায়নামিক ব্যাকএন্ড স্পেসিফিকেশন

নিচে অ্যাপের নতুন ৯টি স্ক্রিন এবং ব্যাকএন্ডের সাথে তাদের লাইভ ডাটা কানেক্টিভিটি বিস্তারিতভাবে দেওয়া হলো:

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Host
    participant App as Android Client
    participant Gateway as Nginx / Node API
    participant DB as MongoDB Cluster
    participant Socket as Socket.io Server
    actor Seller as Coin Seller / Agent

    Note over User,Seller: ১. ইনকাম ভিউ এবং স্যালারি রিচার্জ
    User->>App: ওপেন My Income স্ক্রিন
    App->>Gateway: GET /api/user/incomeProfile
    Gateway->>DB: Fetch rCoin, diamond, salaryBalance
    DB-->>App: { rCoin: 32600, dollars: 3.26, salary: 326 }
    
    User->>App: ক্লিক "Recharge by salary" ($10 Package)
    App->>Gateway: POST /api/salary/rechargeToDiamond { packageId: "pkg_10", amount: 10 }
    Gateway->>DB: Atomic Update (Deduct salary $10, Add 100,000 Diamonds)
    DB-->>App: { success: true, newDiamond: 100326, newSalary: 0 }

    Note over User,Seller: ২. কয়েন সেলার লিস্ট ও সেলার চ্যাট
    User->>App: ক্লিক "Shipping agent withdrawal"
    App->>Gateway: GET /api/coinSeller/listForApp?country=BD
    Gateway->>DB: Query CoinSellers (sort by rating & GMV)
    DB-->>App: List [SUMMU, Sunil G R, Mr ZAHID]

    User->>App: সেলার কার্ড ক্লিক ➔ Seller Details
    User->>App: ক্লিক "Contact Seller" ➔ Open Chat
    User->>App: টাইপ ও সেন্ড মেসেজ "100K Diamond নিতে চাই"
    App->>Socket: emit('send_seller_message', { sellerId, message })
    Socket->>Seller: Push Notification / Live Message
    Seller-->>Socket: emit('send_seller_message', { userId, reply })
    Socket-->>App: Render Message Bubble in Real-time
```

---

### বিস্তারিত স্ক্রিন স্পেসিফিকেশন:

### ৩.১. My Income Screen (`MyIncomeActivity.java`)
* **ভিজ্যুয়াল এলিমেন্টস:**
  - `Residual income: 🔸 326 ($0)` (ইউজারের আর্নিং ব্যালেন্স ও ডলার কনভার্সন)।
  - **৩টি অ্যাকশন বাটন:**
    1. **Recharge by salary:** নিজের অর্জিত স্যালারি দিয়ে সরাসরি ডায়মন্ড কেনা।
    2. **Cash Withdrawal:** বিকাশ, নগদ বা ব্যাংকে উইথড্রয়াল রিকোয়েস্ট দেওয়া।
    3. **Shipping agent withdrawal:** অনুমোদিত কয়েন সেলারদের মাধ্যমে ইনস্ট্যান্ট ক্যাশআউট।
  - **গাইড ও এজেন্সির অপশন:**
    - `Host Withdrawal Request` বাটন।
    - `Contact Agency Responsible` ও `How to make money` (কীভাবে আয় করবেন)।
    - `Payout guide` (উইথড্রয়াল নীতিমালা)।
* **ব্যাকএন্ড এন্ডপয়েন্ট:** `GET /api/user/getProfile` এবং `GET /api/setting/payoutRules`.

---

### ৩.২. Salary Recharge Screen (`SalaryRechargeActivity.java`)
* **ভিজ্যুয়াল এলিমেন্টস:**
  - পার্পল গ্রেডিয়েন্ট ওয়ালেট কার্ড এবং ৩D ওয়ালেট ইলাস্ট্রেশন।
  - **৩টি রিচার্জ প্যাকেজ:**
    - `$1` ➔ `10,000 💎` (সবুজ বাটন)
    - `$10` ➔ `100,000 💎` (পার্পল বাটন)
    - `$50` ➔ `500,000 💎` (কমলা বাটন)
  - ৫টি সিকিউরিটি ও ভ্যালিডেশন নিয়মাবলী (বাংলায়)।
* **ডাইনামিক লজিক:**
  - যখন ইউজার প্যাকেজ সিলেক্ট করবে, সিস্টেম চেক করবে `user.rCoin >= package.cost` কিনা।
  - ভ্যালিড হলে MongoDB `$inc` দিয়ে অ্যাটমিক ট্রানজেকশনে `rCoin` কাটা হবে এবং `diamond` যোগ হবে।
* **ব্যাকএন্ড এন্ডপয়েন্ট:** `POST /api/salary/rechargeToDiamond`.

---

### ৩.৩. Cash Withdrawal Dialog (`CashWithdrawalDialog.java`)
* **ভিজ্যুয়াল এলিমেন্টস:**
  - `BD ID: 1161208` (এক ক্লিকে কপি করার বাটন সহ)।
  - `Residual Income: 🔸 326`।
  - Amount ইনপুট ফিল্ড (`এখানে Amount লিখুন`)।
  - মিনিমাম লিমিট ওয়ার্নিং (`Minimum withdrawal: 10,500 ($1)`).
* **ব্যাকএন্ড এন্ডপয়েন্ট:** `POST /api/redeem/create`.

---

### ৩.৪. Coin Seller List / Shipping Agent Screen (`CoinSellerListActivity.java`)
* **ভিজ্যুয়াল এলিমেন্টস:**
  - লাইভ সার্চ বার (`🔍 Seller Search করুন...`)।
  - সেলার কার্ডস (`SUMMU 🇧🇩`, `Sunil G R 🇮🇳`, `Mr ZAHID 🇧🇩`):
    - ৩-কলাম মেট্রিক্স: `7 Days GMV`, `Total GMV`, `Account Balance`।
    - স্ট্যাটাস চিপস: `✔ Verified Seller`, `⭐ Official Seller`।
  - **অ্যাকশন বাটন:**
    - সেলার কার্ডে ক্লিক ➔ **Seller Details** স্ক্রিন খোলে।
    - `Send Message` ➔ সরাসরি WhatsApp খোলে।
    - `Transaction History` ➔ ট্রানজেকশন হিস্টোরি খোলে।
* **ব্যাকএন্ড এন্ডপয়েন্ট:** `GET /api/coinSeller/listForApp`.

---

### ৩.৫. Seller Details Screen (`SellerDetailsActivity.java`)
* **ভিজ্যুয়াল এলিমেন্টস:**
  - ভেরিফাইড গোল্ডেন ব্যাজ এবং চিপস।
  - **GMV মেট্রিক্স:** `7 Days GMV (< 10K $)`, `Total GMV (> 10K $)`, `Account Balance (< 1M)`।
  - **পারফরম্যান্স স্ট্যাটাস:** `186.1M Coins Balance`, `1.57K Total Orders`, `98.1% Success Rate`।
  - **Contact Information:** `WhatsApp: 01703272159`, `Country: Bangladesh 🇧🇩`, `Status: Active`।
  - **ডুয়াল বাটন:**
    - `💬 Send Message` (হোয়াটসঅ্যাপ চ্যাট)।
    - `💬 Contact Seller` (ইন-অ্যাপ রিয়েল-টাইম চ্যাট)।
* **ব্যাকএন্ড এন্ডপয়েন্ট:** `GET /api/coinSeller/details/:sellerId`.

---

### ৩.৬. Chat with Seller Screen (`ChatWithSellerActivity.java`)
* **ভিজ্যুয়াল এলিমেন্টস:**
  - টপ বার: সেলার ডিপি, নাম এবং `🟢 Online` রিয়েল-টাইম ইন্ডিকেটর।
  - বাংলা চ্যাট মেসেজ বাবুলস (গ্রিন সেন্ডার বাবুল, হোয়াইট রিসিভার বাবুল)।
  - মেসেজ ইনপুট বক্স, ক্যামেরা অ্যাটাচমেন্ট এবং সেন্ড বাটন।
  - মেসেজ সেন্ড করার পর স্বয়ংক্রিয়ভাবে বাবুল রেন্ডার ও অটো-রিপ্লাই ডেমো।
* **ব্যাকএন্ড এন্ডপয়েন্ট ও সকেট:**
  - Socket.io ইভেন্ট: `emit('chat_message', payload)` ও `on('receive_message', payload)`.
  - হিস্টোরি এপিআই: `GET /api/chat/history?sellerId=xxx`.

---

### ৩.৭. Transaction History Screen (`TransactionHistoryActivity.java`)
* **ভিজ্যুয়াল এলিমেন্টস:**
  - ৪টি সেগমেন্টেড ট্যাব: `All`, `Recharge`, `Withdrawal`, `Income`।
  - ফিল্টার অনুযায়ী ট্রানজেকশন কার্ড ফিল্টারিং:
    - **Salary Recharge:** `+100,000 💎` | `Success` (সবুজ)।
    - **Cash Withdrawal:** `-10,500 💎` | `Pending` (কমলা)।
    - **Host Withdrawal:** `-5,000 💎` | `Approved` (সবুজ)।
    - **Income Credit:** `+2,500 💎` | `Success` (সবুজ)।
    - **Agent Withdrawal:** `-3,000 💎` | `Paid` (নীল)।
* **ব্যাকএন্ড এন্ডপয়েন্ট:** `GET /api/wallet/userTransactions?filter=all|recharge|withdrawal|income`.

---

### ৩.৮. Payout Guide Screen (`PayoutGuideActivity.java`)
* **ভিজ্যুয়াল এলিমেন্টস:**
  - ৭টি রুলস ও পলিসি আইটেম (রঙিন ক্যাটাগরি আইকন ও অ্যারো সহ):
    1. `Minimum Withdrawal: 10,500 Diamond ($1)`
    2. `Withdrawal Method: bkash, Nagad, Bank`
    3. `Processing Time: 24-72 Hours`
    4. `Payment Rules: LupLive Payment Policy`
    5. `Rejection Rules: Why request can be rejected`
    6. `Agency Payment Rules: Agency related payment rules`
    7. `Host Payment Rules: Host related payment rules`
  - প্রতিটি আইটেমে ক্লিক করলে বিস্তারিত পপআপ গাইড প্রদর্শিত হয়।
* **ব্যাকএন্ড এন্ডপয়েন্ট:** `GET /api/setting/payoutGuideDetails`.

---

### ৩.৯. কীভাবে আয় করবেন (How to Earn) Screen (`HowToEarnActivity.java`)
* **ভিজ্যুয়াল এলিমেন্টস:**
  - ৫টি স্টেপ কার্ড (পার্পল `01`–`05` ব্যাজ এবং ৩D আইকন সহ):
    - **01. Agency তৈরি করুন:** একটি শক্তিশালী Agency তৈরি করুন।
    - **02. Host/Anchor Recruit করুন:** নতুন Host/Anchor এতে যুক্ত করুন।
    - **03. Live-এ Gift সংগ্রহ করুন:** Host/Anchor Live করে Gift সংগ্রহ করুন।
    - **04. Performance বাড়ান:** ভালো Performance এর মাধ্যমে আয় বাড়ান।
    - **05. Income Withdraw করুন:** আপনার Income Withdraw করুন এবং উপভোগ করুন।
* **ব্যাকএন্ড এন্ডপয়েন্ট:** `GET /api/agency/guideSteps`.

---

## ৪. ব্যাকএন্ড ডেটাবেস স্কিমা ডিজাইন (MongoDB Schemas)

সিস্টেমের ডায়নামিক ডেটা হ্যান্ডলিংয়ের জন্য ব্যবহৃত মূল স্কিমাসমূহ:

### ৪.১. `CoinSeller` Schema
```javascript
const coinSellerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  uniqueId: { type: Number, index: true },
  name: { type: String, default: "" },
  countryCode: { type: String, default: "+880" },
  countryFlag: { type: String, default: "🇧🇩" },
  mobileNumber: { type: String, required: true },
  parentDirectSeller: { type: mongoose.Schema.Types.ObjectId, ref: "ManagementAccount", default: null },
  coin: { type: Number, default: 0 },          // বর্তমান কয়েন ব্যালেন্স
  spendCoin: { type: Number, default: 0 },     // মোট বিক্রিত কয়েন
  gmv7Days: { type: Number, default: 0 },      // বিগত ৭ দিনের বিক্রি ($)
  totalGmv: { type: Number, default: 0 },      // সর্বমোট বিক্রি ($)
  totalOrders: { type: Number, default: 0 },   // সর্বমোট সম্পন্ন অর্ডার
  successRate: { type: Number, default: 98.5 },// সফলতার হার (%)
  isVerified: { type: Boolean, default: true },
  isOfficial: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true },
  isDelete: { type: Boolean, default: false }
}, { timestamps: true });
```

### ৪.২. `CoinSellerHistory` (Transaction Ledger)
```javascript
const coinSellerHistorySchema = new mongoose.Schema({
  coinSeller: { type: mongoose.Schema.Types.ObjectId, ref: "CoinSeller", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  coin: { type: Number, required: true },
  dollarAmount: { type: Number, default: 0 },
  type: { type: String, enum: ["RECHARGE", "WITHDRAWAL", "COMMISSION", "DIRECT_PURCHASE"], default: "RECHARGE" },
  isIncome: { type: Boolean, default: false },
  status: { type: String, enum: ["PENDING", "SUCCESS", "FAILED", "PAID"], default: "SUCCESS" },
  date: { type: String, default: () => new Date().toISOString() }
}, { timestamps: true });
```

### ৪.৩. `Redeem` (Cashout Request) Schema
```javascript
const redeemSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  paymentGateway: { type: String, enum: ["BKASH", "NAGAD", "ROCKET", "BANK"], required: true },
  accountNumber: { type: String, required: true },
  accountHolderName: { type: String, default: "" },
  rCoin: { type: Number, required: true },
  amount: { type: Number, required: true }, // কনভার্টেড ডলার/টাকা
  status: { type: Number, enum: [0, 1, 2], default: 0 }, // 0: Pending, 1: Approved, 2: Declined
  adminNote: { type: String, default: "" },
  date: { type: String, default: () => new Date().toLocaleDateString() }
}, { timestamps: true });
```

---

## ৫. ব্যাকএন্ড এপিআই এন্ডপয়েন্টস রেফারেন্স (API Endpoints Reference)

### ৫.১. কয়েন সেলার ও শিপিং এজেন্ট এপিআই
* `GET /api/coinSeller/listForApp`
  - **Query Params:** `?country=BD&search=SUMMU&page=1`
  - **Response:**
    ```json
    {
      "status": true,
      "message": "Sellers fetched successfully",
      "data": [
        {
          "_id": "64f1234abc",
          "uniqueId": 1074929,
          "name": "SUMMU",
          "countryFlag": "🇧🇩",
          "countryCode": "+880",
          "mobileNumber": "01703272159",
          "gmv7Days": "< 10K $",
          "totalGmv": "> 10K $",
          "coin": "186.1M",
          "totalOrders": "1.57K",
          "successRate": "98.1%",
          "isVerified": true,
          "isOfficial": true
        }
      ]
    }
    ```

* `POST /api/coinSeller/transferCoinToUser`
  - **Body:** `{ "sellerId": "64f1234abc", "targetUserUniqueId": 1161208, "coinAmount": 50000 }`
  - **লজিক:** সেলার ব্যালেন্স থেকে ৫০,০০০ কয়েন কেটে ইউজারের ডায়মন্ড ওয়ালেটে ইনস্ট্যান্ট ক্রেডিট।

### ৫.২. স্যালারি রিচার্জ এপিআই
* `POST /api/salary/rechargeToDiamond`
  - **Headers:** `key: <API_KEY>`, `Authorization: Bearer <TOKEN>`
  - **Body:** `{ "packageId": "pkg_10", "dollarAmount": 10, "diamondCoins": 100000 }`
  - **রেসপন্স:**
    ```json
    {
      "status": true,
      "message": "Salary recharged to Diamonds successfully",
      "data": {
        "newDiamond": 105200,
        "remainingRCoin": 2600,
        "transactionId": "TXN_99812456"
      }
    }
    ```

### ৫.৩. ক্যাশ উইথড্রয়াল (Redeem) এপিআই
* `POST /api/redeem/apply`
  - **Body:** `{ "paymentGateway": "BKASH", "accountNumber": "01700000000", "rCoin": 10500, "amount": 1 }`
  - **ভ্যালিডেশন:** `rCoin >= 10500` এবং ইউজার অ্যাকাউন্ট ব্যান বা রেস্ট্রিক্টেড নয়।

---

## ৬. সিকিউরিটি এবং ডাবল-স্পেন্ডিং প্রিভেনশন (Security & Anti-Fraud)

1. **অ্যাটমিক ট্রানজেকশন (Atomic Balance Decrement):**
   কখনোই মেমোরিতে ক্যালকুলেট করে সেভ করা হবে না। সরাসরি MongoDB `$inc` এবং কন্ডিশন ব্যবহার করা হয়:
   ```javascript
   const user = await User.findOneAndUpdate(
     { _id: userId, rCoin: { $gte: requiredRCoin } },
     { $inc: { rCoin: -requiredRCoin, diamond: diamondAmount } },
     { new: true }
   );
   if (!user) throw new Error("অপর্যাপ্ত ব্যালেন্স বা ডাবল স্পেন্ডিং প্রতিরোধ!");
   ```
2. **Idempotency Keys:** রিচার্জ এবং উইথড্রয়াল রিকোয়েস্টে ইউনিক ক্লায়েন্ট কী ব্যবহার করা হবে যাতে একই বাটন দুইবার চাপলে দুইবার টাকা না কাটে।
3. **Socket.io Connection Authenticator:** প্রতিটি সকেট মেসেজে JWT টোকেন ভ্যালিডেট করা হয় যাতে অননুমোদিত ইউজার অন্য কারও হয়ে মেসেজ দিতে না পারে।

---

## ৭. বর্তমান বিল্ড ও ডেপ্লয়মেন্ট স্ট্যাটাস (Build Status)

- **Android App:** সমস্ত নতুন ৯টি স্ক্রিন ও ড্রয়েবলস সম্পূর্ণভাবে ইমপ্লিমেন্ট করা হয়েছে।
- **Gradle Verification:** কোড কম্পাইলেশন সফল হয়েছে (`BUILD SUCCESSFUL`)।
- **রিলিজ প্যাকেজ:** রিলিজ কী দিয়ে সাইন করা APK প্রস্তুতির কাজ চলছে।
