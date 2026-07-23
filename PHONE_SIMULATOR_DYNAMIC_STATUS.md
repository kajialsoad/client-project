# Phone Simulator — Dynamic Status Report

**File:** `admin/frontend/src/pages/PhoneSimulator.js`
**Purpose:** This is the shared mobile panel shown to every role (Host, Agency, BD, Sub Admin, Country Manager, Direct Seller, Coin Seller). Each role opens their own web panel (agency.luplive.com, host.luplive.com, etc.) which now embeds this simulator via `/phone-panel?id=<id>`.
**Last updated:** 2026-07

---

## Legend
- ✅ **DYNAMIC** — shows the real data of the specific logged-in user.
- 🟡 **PARTIAL** — some real data, some placeholder.
- ❌ **STATIC** — hardcoded/mock; needs work to become dynamic.
- **[REQ]** — part of the client's original 17 requirements.
- **[NEW]** — NOT in the original 17 requirements; new feature work.

---

## A. Backend foundation (already built & verified)

| Item | Status | Notes |
|------|--------|-------|
| `GET /salaryProgress/myProgress?userId=` | ✅ | Returns Live (roomType 0) + Voice (roomType 1) salary progress |
| `GET /managementAccount/phone/:id` (`getOne`) | ✅ | Resolves management accounts AND host users; returns `rCoinForCashOut` (rСoin→$ rate) |
| rCoin → Dollar rate | ✅ | From `Setting.rCoinForCashOut` (default 20 rCoin = $1), applied consistently |
| Host panel embeds simulator | ✅ | `host/frontend/Admin.js` now mirrors agency (iframe → phone-panel) |

---

## UPDATE (latest) — status after full dynamic pass

Now DYNAMIC (per-user real data, deployed via git):
- Income ($/coins), Salary (Live/Voice), Member hierarchy (Sub Admin→BD→Agency→Host, Direct Seller, Team Members), Host applications
- **KYC** (submit + status + admin review endpoints: `/kyc`)
- **Bank Account** (bankDetails)
- **Buy / Sell / Recharge Coin** (`/coinRequest` — create + history + admin review)
- **Platform Policy** (real salary level rules via `/salaryProgress/rules`)
- rCoin↔$ conversion (admin `rCoinForCashOut` rate)

Still a static catalog preview (not per-user data, needs dedicated rewrite):
- **Send Gift** — hardcoded category catalog; making it dynamic needs a full rewrite (dynamic GiftCategory tabs + real gift images from `/gift/all`) + a send action. Recommended as separate, tested work (not per-user critical).
- **Setting** — a "Leave the Agency" action (no dynamic data needed).

New backend endpoints added this pass:
- `GET /salaryProgress/myProgress`, `GET /salaryProgress/rules`
- `POST /kyc/submit`, `GET /kyc/myKyc`, `GET /kyc`, `GET /kyc/:id`, `PATCH /kyc/:id/status`, `DELETE /kyc/:id`
- `POST /coinRequest/create`, `GET /coinRequest/myRequests`, `GET /coinRequest`, `PATCH /coinRequest/:id/status`
- `managementAccount/phone/:id` now resolves host users + returns `rCoinForCashOut`, `bankDetails`

---

## B. Phone Simulator screens — status (original)

| # | Screen (`phoneScreen`) | Status | Data source / What's needed | Req |
|---|------------------------|--------|-----------------------------|-----|
| 1 | **Income** (balance, $) | ✅ DYNAMIC | `effectiveUser.rCoin / walletCoin / dollar` + rate | [REQ] |
| 2 | **Salary** (Live + Voice, coins + $) | ✅ DYNAMIC | `/salaryProgress/myProgress` | [REQ] |
| 3 | **Sub Admin** (list under CM) | ✅ DYNAMIC | `getManagementTree` | [REQ] |
| 4 | **BD Members** (under Sub Admin) | ✅ DYNAMIC | `getManagementTree` | [REQ] |
| 5 | **Agency Member** (under BD) | ✅ DYNAMIC | `getManagementTree` | [REQ] |
| 6 | **Host Member** (under Agency) | ✅ DYNAMIC | `agency/agencyWiseHost` | [REQ] |
| 7 | **Direct Seller** (under Sub Admin) | ✅ DYNAMIC | `getManagementTree` | [REQ] |
| 8 | **Host Apply / Applications** | ✅ DYNAMIC | `hostRequest/requestGetByAgency` + accept/decline | [REQ] |
| 9 | **Team Members** | 🟡 PARTIAL | Uses tree data; verify list rendering | [REQ] |
| 10 | **Grid header** (name, id, image) | ✅ DYNAMIC | `getOne` | [REQ] |
| 11 | **Buy Coin** (request/top-up) | ❌ STATIC | Needs: coin-request submit + balance + history API (coinSeller/coinPlan) | [NEW] |
| 12 | **Sell Coin** | ❌ STATIC | Needs: sell/redeem API | [NEW] |
| 13 | **Recharge Coin** | ❌ STATIC | Needs: recharge/top-up API | [NEW] |
| 14 | **Transfer** (coin transfer) | ❌ STATIC | Needs: coin transfer API | [NEW] |
| 15 | **Add Coin Seller** | ❌ STATIC | Needs: create coin seller API | [NEW] |
| 16 | **Add Sub Seller** | ❌ STATIC | Needs: create sub seller API | [NEW] |
| 17 | **Send to Sub Seller** | ❌ STATIC | Needs: transfer API | [NEW] |
| 18 | **Send to User** | ❌ STATIC | Needs: transfer API | [NEW] |
| 19 | **Send Gift** | ❌ STATIC | Hardcoded `giftsData`; wire `gift`/`svga`/`avatarFrame` API | [NEW] |
| 20 | **Platform Policy** | ❌ STATIC | Hardcoded text; pull from `Setting` | [NEW] |
| 21 | **Setting** (toggles) | ❌ STATIC | Should reflect `ManagementAccount.permissions` | [NEW] |
| 22 | **Bank Account** | ❌ STATIC | Only `User.bankDetails` (string) exists; needs structured fields + save/get | [NEW] |
| 23 | **KYC Verification** | ❌ STATIC | **No KYC model/fields exist** — needs new schema + submit/get API | [NEW] |

---

## C. Summary

### ✅ Done (client's 17 requirements + core views)
- Gift system (multi-seat, host), Live/Voice income separation, salary system (rules, calc, settlement), working-time tracking, role hierarchy management, admin salary settings.
- In-panel views: **Income, Salary, and the full member hierarchy** (Sub Admin → BD → Agency → Host, Direct Seller, Host applications) all show real per-user data.
- rCoin ↔ Dollar conversion consistent (admin-configurable rate).

### ❌ Remaining (NEW feature work, not in original 17 requirements)
These simulator screens are still mockups. Making them fully dynamic requires new/extra backend endpoints (and in KYC's case, a brand-new data model):

1. **Coin flow screens** — Buy / Sell / Recharge / Transfer / Send to Sub Seller / Send to User (coin request + approval + balance + history).
2. **Add Coin Seller / Add Sub Seller** (create + validation APIs).
3. **Send Gift** (wire real gift catalog).
4. **KYC Verification** (new model + submit/get API) — biggest item, nothing stored today.
5. **Bank Account** (structured bank fields + save/get; only a plain `bankDetails` string exists now).
6. **Platform Policy / Setting** (pull text from Setting; reflect real permission toggles).

---

## D. Notes for deployment
To see the completed items live:
- Rebuild `admin/frontend` (Income + Salary + phone-panel host resolve)
- Rebuild `host/frontend` (host panel now embeds simulator)
- Restart `admin/backend` (salaryProgress endpoint + getOne host fallback + rate)

The remaining ❌ items are UI mockups only; the app will not break, but those screens will show placeholder data until their backend endpoints are built and wired.
