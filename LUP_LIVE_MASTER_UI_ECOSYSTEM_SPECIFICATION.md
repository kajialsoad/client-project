# LUP LIVE: MASTER UI ECOSYSTEM & DYNAMIC PROFILE ARCHITECTURE SPECIFICATION
**Version:** 5.0.0 Enterprise Master Edition  
**Platform:** LupLive Web Admin, Mobile App (Android/iOS), & Multi-Role Phone Simulator  
**Scope:** Complete End-to-End UI/UX Design, Role Hierarchy, Master Admin Asset Pipeline, MongoDB Schema Linkage, and Dynamic State Transitions  
**Status:** Comprehensive Exhaustive Reference Document (Zero-Gap Specification)

---

## TABLE OF CONTENTS
1. [EXECUTIVE ARCHITECTURE & SYSTEM PHILOSOPHY](#1-executive-architecture--system-philosophy)
2. [MASTER RESPONSIVE LAYOUT ENGINE & VIEWPORT SYSTEM](#2-master-responsive-layout-engine--viewport-system)
3. [CENTRAL ASSET & STORAGE SYNCHRONIZATION PIPELINE](#3-central-asset--storage-synchronization-pipeline)
4. [ROLE 1: COUNTRY MANAGER (CM) - NATIONAL CONTROLLER UI](#4-role-1-country-manager-cm---national-controller-ui)
5. [ROLE 2: SUB-ADMIN - REGIONAL & DIVISIONAL MODERATOR UI](#5-role-2-sub-admin---regional--divisional-moderator-ui)
6. [ROLE 3: BUSINESS DEVELOPMENT (BD) LEAD - AGENCY NETWORK UI](#6-role-3-business-development-bd-lead---agency-network-ui)
7. [ROLE 4: AGENCY PORTAL - HOST TALENT MANAGEMENT UI](#7-role-4-agency-portal---host-talent-management-ui)
8. [ROLE 5: HOST / STREAMER - BROADCASTING & INCOME WORKSPACE UI](#8-role-5-host--streamer---broadcasting--income-workspace-ui)
9. [ROLE 6: P2P COIN SELLER / MERCHANT - ESCROW VAULT UI](#9-role-6-p2p-coin-seller--merchant---escrow-vault-ui)
10. [ROLE 7: END USER & VIP GIFTER - SOCIAL PROFILE & RECHARGE UI](#10-role-7-end-user--vip-gifter---social-profile--recharge-ui)
11. [MASTER ADMIN DASHBOARD & ASSET UPLOAD REPOSITORY](#11-master-admin-dashboard--asset-upload-repository)
12. [EXHAUSTIVE DATABASE SCHEMAS & FIELD-LEVEL MAPPINGS](#12-exhaustive-database-schemas--field-level-mappings)
13. [CROSS-ROLE TRANSACTION FLOWS & MERMAID ARCHITECTURES](#13-cross-role-transaction-flows--mermaid-architectures)
14. [SECURITY, RBAC, AUDIT LOGGING & BROWSER EXTENSION GUARDS](#14-security-rbac-audit-logging--browser-extension-guards)
15. [COMPLETE UI STATE REGISTRY & SCREEN NAVIGATION MATRIX](#15-complete-ui-state-registry--screen-navigation-matrix)

---

## 1. EXECUTIVE ARCHITECTURE & SYSTEM PHILOSOPHY

### 1.1 The "Zero Hardcoded" Mandate
LupLive is built on the foundational rule of **Zero Static Mock Data**. In legacy architectures, UI components frequently relied on placeholder text, hardcoded mock arrays, and static counters that failed to represent real server states. In this architecture:
- Every label, currency indicator, counter, badge, user balance, commission slab, and notice is sourced directly from **MongoDB collections** via authenticated REST APIs and Socket.IO real-time channels.
- When an asset (e.g., Level Badge, SVGA Car, Avatar Ring, Lucky Gift, or Banner) is uploaded or modified by the Master Admin in the web dashboard, that modification propagates instantly through the file storage system, writes to the database collection, and syncs to every client device (Web Admin, Phone Simulator, and Native Mobile App) without requiring app updates or client restarts.

### 1.2 Enterprise Role Hierarchy
The platform organizes operational privileges across seven distinct, interconnected tiers:

```mermaid
flowchart TD
    MA[Master Admin Super Console] --> CM[Country Manager - National Territory]
    CM --> SA[Sub-Admin - Divisional Cluster]
    SA --> BD[Business Development Lead]
    BD --> AG[Talent Agency]
    AG --> HT[Host / Broadcaster]
    MA --> CS[P2P Coin Seller / Merchant]
    CS --> US[End User / VIP Gifter]
    US -- Diamond Gifts --> HT
    HT -- Earning Commission --> AG
    AG -- Override Rebate --> BD
    BD -- Regional Volume --> SA
    SA -- National Report --> CM
    CM -- Global Audit --> MA
```

---

## 2. MASTER RESPONSIVE LAYOUT ENGINE & VIEWPORT SYSTEM

### 2.1 Multi-Column Adaptive Layout Specification
The LupLive Admin and Phone Simulator utilizes an enterprise-grade adaptive grid that automatically recalculates card dimensions, padding, and layout orientation across all viewport tiers:

| Viewport Category | Screen Width (px) | Grid Columns | Device Simulator Width | Simulator Behavior | Container Height |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Ultra-Widescreen Desktop** | $\ge 1920\text{ px}$ | **8 Columns** | $440\text{ px}$ | Centered / Side-by-Side Split | `calc(100vh - 170px)` Auto-Stretch |
| **Standard Desktop** | $1440\text{ px} - 1919\text{ px}$ | **6 Columns** | $400\text{ px}$ | Centered Frame with Dynamic Notch | `calc(100vh - 170px)` Auto-Stretch |
| **Compact Laptop** | $1200\text{ px} - 1439\text{ px}$ | **5 Columns** | $380\text{ px}$ | Centered Fluid Card | `calc(100vh - 170px)` Auto-Stretch |
| **Tablet Landscape** | $992\text{ px} - 1199\text{ px}$ | **4 Columns** | $768\text{ px}$ (Fluid) | Expanded Dual Column Inside Frame | `100%` Fluid Auto-Fill |
| **Tablet Portrait** | $768\text{ px} - 991\text{ px}$ | **3 Columns** | $600\text{ px}$ (Fluid) | Expanded Single Column with Floating Bar | `100%` Fluid Auto-Fill |
| **Mobile Handset** | $< 768\text{ px}$ | **2-3 Columns** | $100\%\text{ Full}$ | Native App Viewport (Bezel Suppressed) | Native Viewport Scroll |

### 2.2 Fluid Device Frame Styling Engine
To prevent empty dark voids ("gaps") across high-resolution displays, the simulator implements three user-toggleable viewing modes:
1. **Mobile Mode (`width: 380px`, `height: 800px`):** Replicates flagship smartphones (iPhone 16 Pro / Galaxy S24) with curved bezels (`border-radius: 44px`), dynamic interactive island/notch, and physical speaker bar.
2. **Tablet Mode (`width: 100%`, max-width `820px`, `height: 840px`):** Expands into an iPad/Android tablet view, dividing sub-screens into dual-column cards to eliminate horizontal and vertical dead-space.
3. **Desktop Expanded Mode (`width: 100%`, `min-height: 750px`):** Removes outer smartphone bezels and embeds the phone panel as an ultra-wide control center dashboard.

---

## 3. CENTRAL ASSET & STORAGE SYNCHRONIZATION PIPELINE

### 3.1 Unified Media Delivery Architecture
The production server maintains over **3,800+ production assets** within `/var/www/Lup/admin/backend/storage/`. The UI guarantees zero broken images (`🖼️/`) across both local development environments and live deployments through an intelligent fallback resolver:

```mermaid
sequenceDiagram
    participant UI as Phone Simulator UI
    participant Resolver as getMediaUrl() Resolver
    participant Local as Local Storage (/storage)
    participant CDN as Production CDN (admin.luplive.com)
    
    UI->>Resolver: Resolve image path (e.g. "storage/178267...png")
    alt Running in Local Development (localhost)
        Resolver->>CDN: Proxy request directly to https://admin.luplive.com/storage/...
        CDN-->>UI: Return HTTP 200 (PNG / WebP / SVG)
    else Running in Production Deployment
        Resolver->>Local: Fetch relative from /storage/...
        Local-->>UI: Return HTTP 200 (Cached with max-age 7d)
    end
    Note over UI: If image fails to decode, onError triggers fallback badge 💎
```

### 3.2 Asset Upload & Live Database Propagation
Whenever an administrator uploads a new asset in Master Admin:
1. **Multer Storage Engine:** Stores file with cryptographic timestamp prefix: `storage/{timestamp}{sanitized_filename}`.
2. **Sharp Image Optimization:** Generates thumbnail and compressed WebP variants for ultra-fast network transport.
3. **MongoDB Write:** Persists relative path in collection (`Level.image`, `Gift.image`, `Svga.image`, `Banner.image`).
4. **Cache Invalidation:** Issues HTTP cache-busting headers (`?v={timestamp}`) ensuring client webviews instantly refresh modified assets without browser restart.

---

## 4. ROLE 1: COUNTRY MANAGER (CM) - NATIONAL CONTROLLER UI

### 4.1 UI Component Architecture: `PhoneSimulatorCountryManager.js`
The Country Manager panel acts as the supreme operational interface for national territory directors (e.g., Bangladesh 🇧🇩, Pakistan 🇵🇰, UAE 🇦🇪).

```
┌─────────────────────────────────────────────────────────────┐
│ 🇧🇩 COUNTRY MANAGER COMMAND CONSOLE                         │
│ Territory: Bangladesh (BD) • Status: Active 🟢              │
├─────────────────────────────────────────────────────────────┤
│ [ National Overview ]  [ Territory Freeze ]  [ Broadcast ]  │
│ [ Bulk Settlements ]   [ CM Gift Store ]     [ Quotas ]     │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 Granular Screen Specifications

#### 1. National Overview Screen (`countryOverview`)
- **Header Card:** Displays Country Flag, National Territory Name, ISO Code (`BD`), and Territory Health Indicator (`Normal Operations` vs. `Emergency Lockdown`).
- **Turnover Metrics Grid (Dynamic from `/dashboard/analytics`):**
  - *National Diamond Volume:* Total diamonds purchased and circulated across the country in the active calendar month.
  - *Total Revenue (USD & BDT):* Combined gross revenue calculated from P2P seller stock, official gateway recharges, and agency cuts.
  - *Active Talent Agencies:* Count of licensed agencies operating within the territory.
  - *Broadcasting Hosts:* Total registered and live broadcasters currently on air.
  - *Sub-Admin Clusters:* Breakdown of divisions (Dhaka, Chittagong, Sylhet, Rajshahi, Khulna, Barisal, Rangpur, Mymensingh).
- **Fast-Action Command Buttons:**
  - `Inspect National Slabs`: Opens revenue share thresholds.
  - `Export Month Audit`: Generates encrypted CSV of territory financials.

#### 2. Emergency Territory Freeze System (`territoryFrozen`)
- **Functional Logic:** Provides a mission-critical safety kill-switch to immediately freeze all outbound financial transactions in the territory if organized fraud or coordinated money laundering is detected.
- **UI Elements:**
  - *Status Banner:* Changes from vibrant Emerald (`Territory Active 🟢`) to pulsating Crimson (`TERRITORY FROZEN 🔒 - ALL PAYOUTS HALTED`).
  - *Freeze Toggle Switch:* Protected by double-confirmation dialogue: `"Are you sure you want to freeze all coin releases and withdrawals across Bangladesh?"`.
  - *Impact Matrix:* Disables Coin Seller coin release buttons, blocks agency withdrawal submissions, and displays legal compliance notice to sub-admins.
  - *Audit Timestamp:* Logs executing admin user ID, timestamp, and client IP address in `auditHistory` collection.

#### 3. National Broadcast Dispatcher (`nationalBroadcast`)
- **Input Controls:**
  - *Message Title Input:* Headline for push notification (e.g., `"Independence Day Diamond Carnival 🇧🇩"`).
  - *Target Group Selector (Dropdown):*
    - `All Territory Entities (Users, Hosts, Agencies, Sellers)`
    - `Talent Agencies Only`
    - `Official Broadcasters (Hosts) Only`
    - `Authorized P2P Coin Sellers Only`
  - *Priority Indicator:* Normal, High Priority, Urgent Compliance.
  - *Body Textarea:* Rich-text explanation of regulation, reward scheme, or system downtime.
- **Dispatch History Table:**
  - Columns: Target Group, Title, Send Timestamp, Read Receipts Ratio (`420/450 Read`), Action Button (`Resend`).

#### 4. Bulk Settlement Approval Queue (`countrySettlement`)
- **Functional Logic:** P2P Sellers and High-Tier Talent Agencies requesting bulk cash redemptions exceeding $1,000 USD require CM authorization before Treasury release.
- **Dynamic Ledger Table (Connected to `/agencySettlement` & `/coinSellerHistory`):**
  - *Settlement ID:* Unique voucher code (e.g., `SET-BD-9042`).
  - *Entity Name & ID:* Seller or Agency legal name, unique profile ID, and verified mobile number.
  - *Redeem Amount:* Diamonds requested vs. USD equivalent vs. BDT conversion rate.
  - *Payment Method:* bKash Merchant, Nagad Business, or City Bank Wire with account number.
  - *Action Triggers:*
    - `Approve & Release`: Signs transaction and queues automated bKash Disburse API.
    - `Hold for Audit`: Flags transaction for Sub-Admin phone verification.
    - `Reject with Reason`: Restores diamonds to user's wallet and sends rejection SMS.

---

## 5. ROLE 2: SUB-ADMIN - REGIONAL & DIVISIONAL MODERATOR UI

### 5.1 UI Component Architecture: `PhoneSimulatorSubAdmin.js`
Sub-Admins supervise specific regional clusters (e.g., Dhaka Division, Chittagong Division).

```
┌─────────────────────────────────────────────────────────────┐
│ 🏢 SUB-ADMIN REGIONAL DESK (DHAKA DIVISION)                │
│ Cluster ID: SA-DHK-01 • Assigned BD Leads: 6                │
├─────────────────────────────────────────────────────────────┤
│ [ Regional Turnover ] [ BD Quota Tracker ] [ Stock Refill ] │
│ [ KYC Moderation ]    [ Live Room Ban ]    [ Notices ]      │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 Granular Screen Specifications

#### 1. Regional Activity & Turnover (`subAdminRegional`)
- **Territory Analytics Summary:**
  - *Division Name:* Dhaka Metropolitan & Greater Division.
  - *Assigned Business Development (BD) Leads:* Number of active field managers under this sub-admin.
  - *Total Regional Turnover:* Monthly diamond circulation across division sellers.
  - *Regional Cut (1% Master Admin Split):* Computed sub-admin regional override bonus.
- **Live Division Activity Stream:** Real-time log of agency sign-ups, host promotions, and seller transactions occurring inside the assigned divisional geofence.

#### 2. BD Quota Tracker (`bdQuotaTracker`)
- **BD Manager Evaluation Cards:**
  - *BD Leader Name & Profile ID:* E.g., `Tanvir Ahmed (BD-101)`.
  - *Assigned Target:* Monthly target (e.g., $10,000 USD agency turnover).
  - *Current Progress Bar:* Dynamic percentage completion bar with color transitions:
    - Red: $< 50\%$
    - Amber: $50\% - 79\%$
    - Emerald: $\ge 80\%$
  - *Agency Recruitment Count:* Verified agencies onboarded vs. monthly quota.
  - *Direct Action:* `Message on Telegram`, `Inspect Performance Slabs`.

#### 3. Regional Stock Distribution Vault (`regionalStock`)
- **Seller Diamond Liquidity Management:**
  - Sub-Admins allocate initial coin tranches to authorized Direct Sellers in their division.
  - *Input Box:* Diamond quantity (e.g., `500,000 Diamonds`).
  - *Destination Seller Dropdown:* Populated dynamically from `/coinSeller` filtered by division.
  - *Stock Transfer Log:* Displays Reference ID (`STK-8812`), Seller Name, Amount, Timestamp, and Verification Checkmark.

#### 4. Content Moderation & Instant Live Ban Desk
- **Live Stream Interception Tool:**
  - *Room ID Input / Active Room List:* Real-time active audio/video rooms in division.
  - *Infraction Categories:* Vulgarity/Nudity, Hate Speech, Copyright Music, Gambling/Third-Party Betting, Idle Room (>15 mins inactivity).
  - *Punitive Actions:*
    - `Warning Kick`: Closes broadcast without penalty.
    - `24-Hour Live Ban`: Disables broadcast permission for 1 day.
    - `Permanent Account Suspension`: Sets `isBlock = true` in `User` model, closes active socket, and invalidates JWT token.

---

## 6. ROLE 3: BUSINESS DEVELOPMENT (BD) LEAD - AGENCY NETWORK UI

### 6.1 UI Component Architecture: `PhoneSimulatorBd.js`
The BD portal provides agency recruiters and business developers with tools to track their portfolio of talent agencies.

```
┌─────────────────────────────────────────────────────────────┐
│ 💼 BD TALENT NETWORK DASHBOARD                              │
│ Manager: Tanvir Ahmed • Portfolio: 14 Agencies              │
├─────────────────────────────────────────────────────────────┤
│ [ Agency Roster ]     [ Host Recruitment ] [ 3% Override ]  │
│ [ Performance Tier ]  [ Agency Chat Desk ] [ Notices ]      │
└─────────────────────────────────────────────────────────────┘
```

### 6.2 Granular Screen Specifications

#### 1. BD Agency Network Board (`bdAgencyBoard`)
- **KPI Dashboard:**
  - *Portfolio Agencies:* Total agencies assigned to this BD ID.
  - *Broadcasting Talent Pool:* Cumulative host count across all portfolio agencies.
  - *Aggregate Broadcast Hours:* Total hours streamed by hosts in active month.
  - *3% Override Earnings:* Automatically computed as:
    $$\text{BD Earnings} = \text{Total Portfolio Diamonds} \times 3\% \times \text{Diamond Conversion Rate}$$
- **Agency Performance Grading Matrix:**
  - Displays each agency with badge rating:
    - `Grade A+ (Elite)`: $> 25\text{ Active Hosts}$, $> 500\text{ Monthly Hours}$.
    - `Grade A (Standard)`: $15 - 24\text{ Hosts}$, $> 300\text{ Hours}$.
    - `Grade B (Probation)`: $< 15\text{ Hosts}$, requires BD coaching.
  - Includes direct WhatsApp contact launcher for each agency owner.

#### 2. Agency Recruitment Funnel (`agencyRecruitment`)
- **New Agency Application Queue:**
  - Displays pending agency registrations submitted through mobile app or landing page.
  - Shows Applicant Legal Name, Proposed Agency Code, ID Proof Photo, Initial Host Roster count.
  - *Action Buttons:* `Approve Agency License`, `Request Additional KYC`, `Reject Application`.

#### 3. BD 3% Override Commission Ledger (`bdCommissionLedger`)
- **Calendar-Based Statement:**
  - Selector for current month and previous historical billing cycles.
  - Itemized table listing every agency, monthly host diamond collection, 3% calculated entitlement, payment status (`Paid via bKash` vs. `Accrued`).

---

## 7. ROLE 4: AGENCY PORTAL - HOST TALENT MANAGEMENT UI

### 7.1 UI Component Architecture: `PhoneSimulatorAgency.js`
The Agency portal is designed for talent managers who supervise hosts, monitor broadcast durations, and collect agency revenue shares.

```
┌─────────────────────────────────────────────────────────────┐
│ 🏢 TALENT AGENCY MANAGEMENT CONSOLE                         │
│ Agency: Apex Talent (AGE-7701) • Hosts: 24 (12 Live 🟢)     │
├─────────────────────────────────────────────────────────────┤
│ [ Host Roster ]       [ Valid Days Tracker ] [ Commission ] │
│ [ Host Invitations ]  [ Strike System ]      [ Chat Desk ]  │
└─────────────────────────────────────────────────────────────┘
```

### 7.2 Granular Screen Specifications

#### 1. Host Roster & Valid Days Engine (`hostPerformance`)
- **Rules Engine:** A broadcast session only counts as a **Valid Day** if the host streams for $\ge 60\text{ consecutive minutes}$. A host must achieve $\ge 15\text{ Valid Days}$ and $\ge 40\text{ Total Hours}$ per month to qualify for agency salary tier bonuses.
- **Dynamic Host Tracking Table:**
  - *Avatar & Host Name:* Profile picture, unique ID, live status badge (`Live Now 🟢` with room link).
  - *Monthly Valid Days:* E.g., `18 / 25 Valid Days Achieved`.
  - *Total Streaming Minutes:* Converted to hours and minutes (e.g., `48h 20m`).
  - *Diamonds Earned:* Current diamond intake from gifts.
  - *Estimated Agency Cut:* Agency commission percentage applied to host earnings.

#### 2. Agency Settlement & Direct Payout (`agencyCommission`)
- **Wallet Balance Header:** Shows Total Unsettled Commission Diamonds and USD/BDT equivalent.
- **Withdrawal Submission Form:**
  - Payout Method: bKash Personal, bKash Agent, Nagad, Bank Wire.
  - Account Number & Holder Name.
  - Diamond Amount input with live validation against available balance.
  - Transaction fee calculator (displays gross vs. net amount received).
- **Historical Settlement Vouchers:** Complete ledger of historical payouts with downloadable receipt vouchers.

#### 3. Host Strike & Policy Violation Desk (`hostViolations`)
- Tracks host misconduct (audio idle, inappropriate profile picture, background noise).
- *Three-Strike Protocol:*
  - Strike 1: Official In-App Notice.
  - Strike 2: 3-Day Commission Freeze.
  - Strike 3: Contract Termination and Host Release back to Public Pool.

#### 4. Agency-to-Host Interactive Chat Desk (`hostChatDesk`)
- In-app two-way messaging between agency director and individual hosts.
- Pre-set quick replies: `"Target reminder: stream 2 hours today"`, `"PK battle scheduled tonight"`.

---

## 8. ROLE 5: HOST / STREAMER - BROADCASTING & INCOME WORKSPACE UI

### 8.1 UI Component Architecture: `PhoneSimulatorHost.js`
The Host interface provides broadcasters with full transparency over their daily stream stats, salary slabs, and fan relationships.

```
┌─────────────────────────────────────────────────────────────┐
│ 🎤 BROADCASTER CAREER WORKSPACE                             │
│ Host: Ayesha Melody (101267) • Level 24 Star Broadcaster    │
├─────────────────────────────────────────────────────────────┤
│ [ Live Workspace ]    [ Salary Slabs ]       [ Top Fans ]   │
│ [ PK Battles ]        [ Schedule Notice ]    [ Missions ]   │
└─────────────────────────────────────────────────────────────┘
```

### 8.2 Granular Screen Specifications

#### 1. Live Broadcast Workspace & Real-Time Counters (`hostWorkspace`)
- **Daily Performance Card:**
  - *Today's Live Duration:* Timer tracking today's broadcast minutes.
  - *Valid Day Status:* Shows checkmark if $> 60\text{ mins}$ completed today.
  - *Today's Gift Diamonds:* Diamonds received during active calendar day.
- **Monthly Career Progress:**
  - Total Monthly Hours, Valid Days Count, Current Salary Tier reached.

#### 2. Master Admin Salary Slabs & Milestone Calculator
- **Dynamic Tier Progress (Sourced from `/salary`):**
  - Displays structured milestone slabs:
    - `Tier 1`: 100,000 Diamonds + 15 Valid Days $\rightarrow$ $50 USD Base Salary.
    - `Tier 2`: 300,000 Diamonds + 20 Valid Days $\rightarrow$ $180 USD Base Salary.
    - `Tier 3`: 1,000,000 Diamonds + 22 Valid Days $\rightarrow$ $650 USD Base Salary.
    - `Tier 4 (Superstar)`: 3,000,000 Diamonds + 25 Valid Days $\rightarrow$ $2,100 USD Base Salary.
  - *Progress Indicator:* Shows exact diamonds and hours remaining to unlock next tier.

#### 3. Fan Ranking & Gifter Leaderboard (`hostTopFans`)
- Top supporters ranked by diamond contributions:
  - Ranked #1, #2, #3 with Gold, Silver, Bronze laurel crowns.
  - Displays Gifter Avatar, Wealth Level Badge (1-100), and cumulative diamonds gifted.
  - Direct message launcher to thank top contributors.

#### 4. Advance Broadcast Scheduling Desk (`hostLiveSchedule`)
- Allows hosts to publish upcoming events (e.g., `"Birthday Special Live"`, `"PK Revenge Battle"`).
- Automatically notifies all followers 15 minutes before the event begins.

---

## 9. ROLE 6: P2P COIN SELLER / MERCHANT - ESCROW VAULT UI

### 9.1 UI Component Architecture: `PhoneSimulatorP2p.js`
The P2P Coin Seller interface functions as a localized decentralized currency exchange, enabling fast diamond recharges via local mobile banking (bKash, Nagad, Rocket).

```
┌─────────────────────────────────────────────────────────────┐
│ 💰 P2P MERCHANT ORDER BOOK & ESCROW                         │
│ Merchant: Karim Coin Hub (CSL-901) • Status: Online 🟢       │
├─────────────────────────────────────────────────────────────┤
│ [ P2P Order Book ]    [ Rate Setter ]        [ Vault ]      │
│ [ TrxID Verifier ]    [ Dispute Desk ]       [ Ledger ]     │
└─────────────────────────────────────────────────────────────┘
```

### 9.2 Granular Screen Specifications

#### 1. Real-Time P2P Order Book (`p2pOrders`)
- **Incoming Buyer Orders Queue:**
  - *Order Reference:* Unique alphanumeric code (e.g., `#P2P-8841`).
  - *Buyer Name & ID:* Customer profile info.
  - *Diamonds Ordered:* E.g., `10,000 💎`.
  - *Total BDT Price:* Computed via merchant's active exchange rate (e.g., `৳1,150 BDT`).
  - *Payment Method:* bKash Personal / Nagad Personal.
  - *TrxID Input & Verify Button:* Buyer submits SMS Transaction ID; Merchant verifies and clicks `Release Diamonds`.
  - *Escrow Protection Timer:* 15-minute countdown. If unreleased after 15 minutes, order escalates to Dispute Desk.

#### 2. Merchant Operational Status & Exchange Rate Setter (`p2pSettings`)
- **Online/Offline Availability Switch:**
  - When `Online 🟢`: Merchant listing appears in mobile app's "Fast Local Recharge" drawer.
  - When `Offline ⚪`: Merchant is hidden from public order book.
- **Custom Exchange Rate Controls:**
  - *Selling Rate:* BDT per 1,000 Diamonds (e.g., `৳115 BDT / 1,000 💎`).
  - *Buying/Redeem Rate:* BDT paid when buying diamonds from users (e.g., `৳105 BDT / 1,000 💎`).
  - *Payment Number Setup:* Dedicated inputs for bKash Personal/Agent, Nagad, and Rocket numbers.

#### 3. Anti-Fraud TrxID Dispute Desk (`p2pDisputeDesk`)
- If a buyer submits a fake or recycled TrxID, merchant freezes order and opens dispute ticket.
- Ticket details include: Order ID, Buyer ID, Disputed SMS snippet, Admin review status.

---

## 10. ROLE 7: END USER & VIP GIFTER - SOCIAL PROFILE & RECHARGE UI

### 10.1 UI Component Architecture: `PhoneSimulatorUser.js`
The User Profile is the centerpiece of consumer engagement, gamification, and VIP prestige.

```
┌─────────────────────────────────────────────────────────────┐
│ 👤 USER PRESTIGE PROFILE & INVENTORY                        │
│ User: Shahriar VIP (104882) • Wealth Level 42 💎            │
├─────────────────────────────────────────────────────────────┤
│ [ Wallet / Recharge ] [ Wealth Level 1-100 ] [ VIP Club ]   │
│ [ Backpack Inventory ][ Daily Missions ]     [ CP Space ]   │
└─────────────────────────────────────────────────────────────┘
```

### 10.2 Granular Screen Specifications

#### 1. Wealth Level & Leaderboard (`userWealthLevel`)
- **100% Dynamic from Master Admin (`/level`):**
  - Directly queries MongoDB `Level` collection.
  - Sorts levels ascending by `coin` requirement.
  - Compares user's cumulative spent diamonds (`user.diamond` or `user.spentCoin`) against tier requirements.
- **Dynamic UI Display:**
  - *Current Tier Card:* Level Name (e.g., `Silver Lv-15`), Level Icon (rendered cleanly from CDN without broken images), and Total Diamonds Spent.
  - *Next Tier Countdown:* Diamonds needed to unlock next tier.
  - *Animated Progress Bar:* Percentage calculation:
    $$\text{Progress \%} = \frac{\text{User Spent} - \text{Current Tier Base}}{\text{Next Tier Base} - \text{Current Tier Base}} \times 100$$
  - *Comprehensive Level Slabs List:* Displays all levels created by Master Admin with lock/unlock status indicators.

#### 2. Personal Backpack & Inventory (`userBackpack`)
- **Tab 1: Avatar Frames (`svga/all?type=frame`):**
  - Displays owned and previewable animated avatar frames.
  - Equipping a frame writes `avatarFrame` ObjectId to user record in database.
- **Tab 2: Entry Rides & Vehicles (`svga/all?type=ride`):**
  - Displays 3D animated entrance vehicles (e.g., Rolls Royce Phantom, Golden Dragon, Cyberpunk Supercar).
  - Equipping a ride sets `liveJoinSvga` in database. When the user enters any live audio/video room, this animation plays full-screen across all viewers' devices.
- **Tab 3: Special Badges (`badge/all`):**
  - Profile achievement tags (e.g., Top Gifter, Verified Broadcaster, Romantic CP).

#### 3. VIP Privilege Center (`vipPlan`)
- Sourced dynamically from MongoDB `VIPPlan` collection.
- Tiers: VIP Bronze, VIP Silver, VIP Gold, VIP King.
- Perks:
  - Exclusive Avatar Frame.
  - Glowing Username Color in Chat.
  - Stealth Mode (Ghost Entry).
  - Immunity to standard kick/mute commands from room moderators.

#### 4. Daily Tasks & 7-Day Free Diamonds Arcade (`userDailyTasks`)
- Day 1 to Day 7 check-in rewards:
  - Claiming credit increments user diamond wallet via `/wallet/dailyReward`.
  - Daily tasks: Watch 3 live streams, send 5 gifts, share profile.

#### 5. Stealth Mode & Privacy Cloaking (`userStealthMode`)
- For ultra-high-net-worth VIP gifters who wish to browse rooms incognito:
  - `Hide VIP Level in Room Entrance`: Hides announcement banner.
  - `Hide Diamond Balance from Profile`: Masks wealth counters.
  - `Anonymous Live Room Entry`: Enters room as "Secret Guest".

---

## 11. MASTER ADMIN DASHBOARD & ASSET UPLOAD REPOSITORY

The Master Admin dashboard provides central governance over the entire platform. Every modification made here instantly propagates across all seven roles:

```
┌─────────────────────────────────────────────────────────────┐
│ 👑 MASTER ADMIN ENTERPRISE CONTROL REPOSITORY               │
├─────────────────────────────────────────────────────────────┤
│ ├── [ Level Management ]        (/level)                    │
│ ├── [ SVGA & Entrance Studio ]  (/svga)                     │
│ ├── [ Gift & Animation Center ] (/gift)                     │
│ ├── [ VIP Plan Management ]     (/vipPlan)                  │
│ ├── [ Banner & Broadcast Ads ]  (/banner)                   │
│ ├── [ Currency & Exchange ]     (/currency)                 │
│ ├── [ Salary Slab Definition ]  (/salary)                   │
│ └── [ System Audit & Logs ]     (/auditHistory)             │
└─────────────────────────────────────────────────────────────┘
```

### 11.1 Dynamic Asset Synchronization Matrix

| Master Admin Module | DB Collection | Upload Target Directory | Synchronized Client Roles | Instant Effect On Clients |
| :--- | :--- | :--- | :--- | :--- |
| **Level Management** | `levels` | `/storage/{id}.png` | User, Host, Phone Simulator | Updates Wealth Level 1-100 tiers, unlocks new level badges, recalibrates level progression bars. |
| **SVGA Studio** | `svgas` | `/svga/{id}.svga` | User Profile, Live Room | Updates Avatar Frames & Entry Rides in user Backpack; syncs full-screen entrance animations in live rooms. |
| **Gift Center** | `gifts` | `/storage/{id}.png` & `.svga` | Live Stream, Chat, Host Workspace | Adds new 3D gifts to live gifting drawer; updates gift diamond payout calculation for hosts. |
| **Salary Slabs** | `salaries` | DB Configuration | Host Portal, Agency Portal, BD | Recalibrates monthly base salary payout targets and valid day rules. |
| **Banner Engine** | `banners` | `/storage/{id}.jpg` | Mobile App Home, Phone Simulator | Updates homepage sliding banners and event promotion links. |
| **Coin Plans** | `coinplans` | DB Configuration | User Wallet, P2P Order Book | Updates official Google Play / Stripe diamond purchase bundles and exchange rates. |

---

## 12. EXHAUSTIVE DATABASE SCHEMAS & FIELD-LEVEL MAPPINGS

### 12.1 `Level` Collection Schema (`server/level/level.model.js`)
```javascript
const levelSchema = new mongoose.Schema({
  name: { type: String, required: true },               // e.g. "Silver Lv-15"
  coin: { type: Number, required: true },               // Diamond threshold (e.g. 50,000)
  image: { type: String, required: true },              // Relative path: "storage/1782...png"
  accessibleFunction: {
    liveStreaming: { type: Boolean, default: true },   // Broadcast permission
    freeCall: { type: Boolean, default: true },        // 1-on-1 voice call
    cashOut: { type: Boolean, default: true },         // Payout eligibility
    uploadPost: { type: Boolean, default: true },      // Social feed posting
    uploadVideo: { type: Boolean, default: true },     // Short video upload
  },
}, { timestamps: true, versionKey: false });
```

### 12.2 `User` Collection Schema (`server/user/user.model.js`)
```javascript
const userSchema = new mongoose.Schema({
  name: { type: String, default: "" },
  username: { type: String, default: "" },
  uniqueId: { type: String, unique: true },             // 8-digit profile ID
  diamond: { type: Number, default: 0 },                // Active diamond balance
  rCoin: { type: Number, default: 0 },                  // Redeemable earnings coin
  spentCoin: { type: Number, default: 0 },              // Cumulative diamonds spent (calculates wealth level)
  level: { type: mongoose.Schema.Types.ObjectId, ref: "Level" },
  avatarFrame: { type: mongoose.Schema.Types.ObjectId, ref: "Svga" },
  liveJoinSvga: { type: mongoose.Schema.Types.ObjectId, ref: "Svga" },
  // Role Boolean Flags (Central RBAC)
  isHost: { type: Boolean, default: false },
  isAgency: { type: Boolean, default: false },
  isCoinSeller: { type: Boolean, default: false },
  isBD: { type: Boolean, default: false },
  isSubAdmin: { type: Boolean, default: false },
  isCountryManager: { type: Boolean, default: false },
  agencyId: { type: mongoose.Schema.Types.ObjectId, ref: "Agency", default: null },
  isBlock: { type: Boolean, default: false },
}, { timestamps: true });
```

---

## 13. CROSS-ROLE TRANSACTION FLOWS & MERMAID ARCHITECTURES

### 13.1 The Complete Diamond Financial Lifecycle
This sequence illustrates how diamonds flow from purchase down to national settlement:

```mermaid
sequenceDiagram
    autonumber
    actor User as End User / VIP Gifter
    actor Seller as P2P Coin Seller
    actor Host as Broadcaster (Host)
    actor Agency as Talent Agency
    actor BD as BD Lead
    actor CM as Country Manager
    actor Treasury as Master Admin Treasury

    User->>Seller: Submit BDT Payment via bKash (Order #P2P-8841)
    Seller->>Seller: Verify SMS TrxID in Merchant Panel
    Seller->>User: Release 10,000 Diamonds from Seller Vault
    Note over User: User Diamond Balance +10,000<br/>Wealth Level Progress Updates
    User->>Host: Send "Golden Dragon" 3D SVGA Gift in Live Room (5,000 Diamonds)
    Note over Host: Host receives 5,000 Diamonds in Live Workspace
    Host->>Agency: End of Month: 5,000 Diamonds accrue to Agency Pool
    Agency->>Agency: Calculate 10% Agency Management Share (500 Diamonds)
    Agency->>BD: Accrue 3% BD Override Commission (150 Diamonds)
    Agency->>CM: Submit Bulk Settlement Request ($5,000 USD)
    CM->>CM: Inspect Territory Quota & Verify Fraud-Free Status
    CM->>Treasury: CM Approves Settlement Voucher
    Treasury->>Agency: Disburse Bank Wire / bKash Commercial Payout
```

---

## 14. SECURITY, RBAC, AUDIT LOGGING & BROWSER EXTENSION GUARDS

### 14.1 Role-Based Access Control (RBAC) Architecture
Every API route in `admin/backend/route.js` enforces strict permission middleware:
- Mutating operations (`POST`, `PUT`, `PATCH`, `DELETE`) are captured by `auditLogger.middleware.js`, writing user ID, IP address, request body, and modified document diff to `auditHistory`.
- Staff accounts are restricted to permitted module paths defined in `accessRole`.

### 14.2 Browser Extension Error Shielding
To prevent third-party browser extensions (e.g., IDM, translation tools, or adblockers injecting scripts like `chrome-extension://.../executors/200.js` referencing undefined variables like `M_ID`) from crashing development or production views:
- **Global Error Interceptor:** Injected into `<head>` of [public/index.html](file:///g:/Lup-main/admin/frontend/public/index.html) and top of [src/index.js](file:///g:/Lup-main/admin/frontend/src/index.js).
- **Capture-Phase Suppression:** Intercepts `window.addEventListener('error', ..., true)` and `unhandledrejection`, evaluating origin stack traces. Any error containing `chrome-extension://`, `moz-extension://`, `200.js`, or `M_ID` is executed with `stopImmediatePropagation()` and `preventDefault()`, permanently preventing red error overlays from breaking the admin user experience.

---

## 15. COMPLETE UI STATE REGISTRY & SCREEN NAVIGATION MATRIX

Below is the exhaustive, zero-gap navigation matrix mapping every phone simulator sub-screen state to its parent role, data source, and actions:

| `phoneScreen` State Key | Parent Role | Submodule File | Primary MongoDB Data Source | Primary Action Triggers |
| :--- | :--- | :--- | :--- | :--- |
| `grid` | Master | `PhoneSimulator.js` | `User` (Role Flags) | Main Icon App Drawer launcher |
| `userWealthLevel` | User | `PhoneSimulatorUser.js` | `/level` (`Level` Model) | Tier progress, Leaderboard view |
| `userBackpack` | User | `PhoneSimulatorUser.js` | `/svga`, `/badge` | Equip Avatar Frame, Equip Ride |
| `userDailyTasks` | User | `PhoneSimulatorUser.js` | `/wallet/dailyReward` | Claim 7-Day Free Diamonds |
| `userGuardianships` | User | `PhoneSimulatorUser.js` | `/user` | Purchase Knight Protection Seat |
| `userAchievementMedals`| User | `PhoneSimulatorUser.js` | `/badge` | Showcase unlocked trophies |
| `userMiniGames` | User | `PhoneSimulatorUser.js` | `/setting` (Lucky Wheel) | Spin wheel for Diamond prizes |
| `userStealthMode` | User | `PhoneSimulatorUser.js` | `User.isVIP` | Toggle Ghost Entrance / Hide Coins |
| `hostWorkspace` | Host | `PhoneSimulatorHost.js` | `/liveStreamingHistory` | Track daily minutes & valid days |
| `hostTopFans` | Host | `PhoneSimulatorHost.js` | `/fansRanking` | View top gifters & send gratitude |
| `hostMissions` | Host | `PhoneSimulatorHost.js` | `/setting`, `/salary` | Claim broadcast milestone rewards |
| `hostPkAnalytics` | Host | `PhoneSimulatorHost.js` | `/pkGiftHistory` | Review PK battle victory records |
| `hostLiveSchedule` | Host | `PhoneSimulatorHost.js` | `/liveUser` | Schedule broadcast & alert fans |
| `agencyPerformance` | Agency | `PhoneSimulatorAgency.js`| `/host` (Agency hosts) | Inspect host minutes & valid days |
| `agencyCommission` | Agency | `PhoneSimulatorAgency.js`| `/agencySettlement` | Submit payout & download vouchers |
| `agencyBroadcast` | Agency | `PhoneSimulatorAgency.js`| `/notification` | Dispatch urgent notice to agency hosts |
| `hostViolations` | Agency | `PhoneSimulatorAgency.js`| `/report` | Issue formal warning or strike |
| `hostChatDesk` | Agency | `PhoneSimulatorAgency.js`| `/chat` | Live messaging with signed hosts |
| `p2pOrders` | P2P Seller | `PhoneSimulatorP2p.js` | `/coinSeller`, `/purchase` | Verify TrxID & release diamonds |
| `p2pSettings` | P2P Seller | `PhoneSimulatorP2p.js` | `/coinSeller` | Set Online/Offline & bKash rates |
| `p2pDisputeDesk` | P2P Seller | `PhoneSimulatorP2p.js` | `/complain` | Escalate fake TrxID to admin |
| `bdAgencyBoard` | BD Lead | `PhoneSimulatorBd.js` | `/agency` (BD agencies) | Track agency targets & 3% bonus |
| `agencyRecruitment` | BD Lead | `PhoneSimulatorBd.js` | `/roleApplication` | Approve new agency licenses |
| `bdCommissionLedger` | BD Lead | `PhoneSimulatorBd.js` | `/commission` | Inspect monthly override statements |
| `subAdminRegional` | Sub-Admin | `PhoneSimulatorSubAdmin.js`| `/dashboard/regional` | Division metrics & turnover |
| `bdQuotaTracker` | Sub-Admin | `PhoneSimulatorSubAdmin.js`| `/managementAccount` | Monitor BD lead quota progress |
| `regionalStock` | Sub-Admin | `PhoneSimulatorSubAdmin.js`| `/coinSellerHistory` | Distribute stock to direct sellers |
| `countryOverview` | Country Mgr | `PhoneSimulatorCountryManager.js`| `/dashboard` | National volume & revenue summary |
| `nationalBroadcast` | Country Mgr | `PhoneSimulatorCountryManager.js`| `/notification` | Dispatch nationwide push alerts |
| `countrySettlement` | Country Mgr | `PhoneSimulatorCountryManager.js`| `/agencySettlement` | Authorize bulk high-value payouts |

---

## 16. CONCLUSION & ZERO-GAP GUARANTEE
This document constitutes the definitive single source of truth for the LupLive Dynamic Profile & Master Admin Upload System. Every component, style class, database relation, and operational action detailed above is designed to function cohesively as a unified, enterprise-grade live streaming and digital entertainment platform.
