# LupLive: ইউজার রোল প্রোগ্রেস এবং স্ট্রাকচারাল গাইড (User Role Progression & Structure)

এই ডকুমেন্টে LupLive প্ল্যাটফর্মের বিভিন্ন ইউজার রোল, তাদের দায়িত্ব এবং একজন সাধারণ ব্যবহারকারী (General User) থেকে ধাপে ধাপে প্ল্যাটফর্মের শীর্ষ প্রশাসনিক রোলে উন্নীত হওয়ার কার্যপ্রণালী সংক্ষেপে বর্ণনা করা হয়েছে।

---

## ১. ইউজার রোল হায়ারার্কি (Role Hierarchy)

LupLive-এর প্রশাসনিক এবং ইউজার কাঠামো মূলত দুটি সমান্তরাল চেইন অফ কমান্ডে কাজ করে:
১. **রুম ও রেভিনিউ ম্যানেজমেন্ট (Room & Revenue Management):**
   * **General User (সাধারণ ইউজার)** $\rightarrow$ **Host (হোস্ট)** $\rightarrow$ **Agency (এজেন্সি)** $\rightarrow$ **BD (Business Developer)** $\rightarrow$ **Sub-Admin** $\rightarrow$ **Country Manager**
২. **কয়েন সেলিং ও রিচার্জ চ্যানেল (Coin Reselling Network):**
   * **General User** $\rightarrow$ **Direct Seller / Coin Seller** $\rightarrow$ **Master Admin**

---

## ২. রোল পরিবর্তনের ধাপসমূহ (Role Upgrades & Pathways)

```mermaid
graph TD
    User[General User] -->|Host Application + NID KYC| Host[Live / Voice Host]
    User -->|Admin Promotion| CoinSeller[Coin / Direct Seller]
    User -->|Admin Dashboard Registration| Agency[Live / Voice Agency]
    Agency -->|Performance & Experience| BD[Business Developer]
    BD -->|Sub-Admin Setup| SubAdmin[Sub-Admin]
    SubAdmin -->|Auth Promotion| CountryManager[Country Manager (Super Admin)]
    
    CountryManager -->|তৈরি/নিযুক্ত করে| MasterAdmin[Master Admin (Finance Manager)]
```

### ক. সাধারণ ইউজার থেকে হোস্ট (User to Host):
* **প্রক্রিয়া:** ইউজার অ্যাপ থেকে NID কার্ড ও সেলফি সহ **Host Apply** ফর্ম সাবমিট করবেন। এজেন্সির এপ্রুভালের পর ইউজার `Host` রোলে আপগ্রেড হবেন।

### খ. হোস্ট থেকে এজেন্সি (Host to Agency):
* **প্রক্রিয়া:** কোনো হোস্ট সফলভাবে তার পারফরম্যান্স দেখিয়ে নিজের টিম তৈরি করতে চাইলে প্ল্যাটফর্ম থেকে তাকে `Agency` কোড এবং ড্যাশবোর্ড অ্যাক্সেস দেওয়া হয়।

### গ. এজেন্সি থেকে বিডি (Agency to BD Admin):
* **প্রক্রিয়া:** সফল ও অভিজ্ঞ এজেন্সিরা যখন প্ল্যাটফর্মে নতুন এজেন্সি নিয়ে আসার দায়িত্ব পান, তখন তাদের `BD (Business Developer)` রোলে উন্নীত করা হয়।

### ঘ. বিডি থেকে সাব-এডমিন (BD to Sub-Admin):
* **প্রক্রিয়া:** বিডি-দের টিম পরিচালনা ও কয়েন ডিস্ট্রিবিউশন লিমিট নিয়ন্ত্রণের জন্য কান্ট্রি ম্যানেজার বা প্ল্যাটফর্ম ওনারের মাধ্যমে তাদের `Sub-Admin` হিসেবে প্রমোট করা হয়।

### ঙ. সাব-এডমিন থেকে কান্ট্রি ম্যানেজার (Sub-Admin to Country Manager):
* **প্রক্রিয়া:** সাব-এডমিনরা যখন প্ল্যাটফর্মের সর্বোচ্চ প্রশাসনিক দায়িত্ব পান, তখন তাদের `Country Manager` (যা পূর্বে Super Admin নামে পরিচিত ছিল) রোলে উন্নীত করা হয়।

### চ. মাস্টার এডমিন (Master Admin):
* **প্রক্রিয়া:** এটি কোনো প্রোগ্রেসিভ রোল নয়। কান্ট্রি ম্যানেজার সরাসরি এডমিন প্যানেল থেকে ফাইনান্সিয়াল অপারেশনের জন্য ডেডিকেটেড `Master Admin` নিয়োগ দিতে পারেন। মাস্টার এডমিন প্ল্যাটফর্মের লেনদেন (Recharge Coin, Sell Coin, Request Approve, Payment Approve) এপ্রুভালের কাজগুলো আলাদা প্যানেল ও স্লাইডার UI এর মাধ্যমে সম্পন্ন করেন।

---

## ৩. অনুমোদন ও প্রশাসনিক কর্তৃত্ব ম্যাট্রিক্স (Approval & Authority Matrix)

প্ল্যাটফর্মে প্রতিটি রিকুয়েস্ট কে সাবমিট করবে এবং কে অনুমোদন (Approve/Reject) করবে তার তালিকা নিচে দেওয়া হলো:

| রিকুয়েস্ট টাইপ (Request Type) | আবেদনকারী (Requester) | অনুমোদনকারী (Approver) | অনুমোদন মেকানিজম (Approval Mechanism) |
| :--- | :--- | :--- | :--- |
| **Host Application (হোস্ট যোগদান)** | General User | Live / Voice Agency Admin | এজেন্সির **Record (Record Queue)** স্ক্রিন থেকে সবুজ টিক (Accept) ও লাল ক্রস (Reject)। |
| **Agency Registration (এজেন্সি নিবন্ধন)** | Live / Voice BD Admin | Sub-Admin / Country Manager | বিডি সাবমিট করবেন এবং সাব-এডমিন বা কান্ট্রি ম্যানেজার তা রিভিউ করে ড্যাশবোর্ড থেকে এপ্রুভ করবেন। |
| **BD Admin Onboarding (বিডি ক্রিয়েশন)** | Sub-Admin | Country Manager / Platform Owner | সাব-এডমিন প্রোফাইল তৈরি করবেন এবং কান্ট্রি ম্যানেজার তা ফাইনাল এপ্রুভ করবেন। |
| **Sub-Admin Setup (সাব-এডমিন ক্রিয়েশন)** | Country Manager | Country Manager / Platform Owner | কান্ট্রি ম্যানেজার বা ওনার সরাসরি তৈরি ও কয়েন লিমিট অ্যাসাইন করবেন। |
| **Coin Recharge (কয়েন রিচার্জ)** | General User / Reseller | Master Admin | মাস্টার এডমিন ট্রানজেকশন আইডি চেক করে এপ্রুভ করবেন। |
| **Withdraw Payout (টাকা উত্তোলন)** | Host / Agency Admin | Master Admin | মাস্টার এডমিন পেমেন্ট গেটওয়ে ভেরিফাই করে এপ্রুভ করবেন। |
| **Salary Rules Config (স্যালারি সেটিংস)** | Country Manager | Country Manager / Platform Owner | কান্ট্রি ম্যানেজার বা ওনার কনফিগারেশন সেট করবেন। |

---

## ৪. ক্লায়েন্ট রিভিউ ও ফিডব্যাক প্যানেল (Client Review & Comments)

> [!IMPORTANT]
> প্রিয় ক্লায়েন্ট, অনুগ্রহ করে এই রোল প্রোগ্রেস এবং অনুমোদন ম্যাট্রিক্সটি পর্যালোচনা করে টিক দিন এবং মতামত লিখুন:

* [ ] **অনুমোদিত (Approved)**
* [ ] **সংশোধন প্রয়োজন (Revision Required):** __________________________________________________
