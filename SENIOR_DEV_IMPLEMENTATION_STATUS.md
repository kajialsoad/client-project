# LupLive — Senior Developer Implementation Status

**Date:** 12 September 2026  
**For:** Hridoy (Software Engineer) / Senior Developer  
**Scope:** Gift API, Store/Backpack Equip, Hierarchy access, Permission architecture, P2 gamification  
**Source of truth:** current repo at `G:/Lup-main` — **not** the 10 Sep audit docs (`BANGLA_FINAL_REPORT_FOR_SENIOR_DEVELOPER.md`, `EXECUTIVE_SUMMARY_FOR_SENIOR_DEV.md`, `ROLE_PERMISSION_GIFT_ANALYSIS.md`). Those audits have several false claims (see §8).

---

## 1-minute summary

| Priority | Work | Status |
|----------|------|--------|
| **P0/P1** | HTTP `settleGift`, Fake* gifts, Equip sync, hierarchy scope, `allowAppKey` default | **Done** in this repo |
| **P2** | Daily Check-in, Lucky Wheel, Stealth, PermissionManager, Android Host Top Fans / PK History | **Not done** (multi-day; not started this pass) |
| Simulator dummy | Host missions, live schedule, PK analytics | Still **local UI only** |

**Real live / chat / call gifts were never broken.** They already settle on sockets (`normalUserGift`, `chatOrCallGiftSent`) with diamond deduct, host rCoin, agency commission, and BD/Sub/CM ledger. Do **not** move those four activities onto HTTP.

**Host does not get a hardcoded 45%.** Host rCoin = full gift coin (lucky gifts use Setting percents). Agency / BD / Sub Admin / CM take **admin-configured** percents. Defaults: agency 15%, BD/Sub/CM **0** until Admin sets them. There is no 45/15/7.5/1.5/2/29.5 closed split in code.

---

## P0 / P1 verification (this pass)

Checked for leftover bugs: broken imports, Equip not calling API, missing `addGift`, hierarchy not applied, SVGA catalog 401. **No leftover wire-up found.** Working code was not rewritten.

---

## Item-by-item status

### 1. Store / Backpack Equip

| Field | Detail |
|--------|--------|
| **Status** | **Done** (Android already; Phone Simulator wired this pass) |
| **Where** | Android: `AvatarViewModel` / `AvatarViewSpecialModel` / `SvgaViewModel` → `POST svga/select`. Store UI: `StoreActivity`, `AvatarListFragment`, `AvatarSpecialListFragment`, `SvgaListFragment`. Backend: `svga.controller.js` `select` / `purchase`. Simulator: `PhoneSimulatorUser.js` `handleEquipItem` → `svga/select`, purchase fallback, then select again. |
| **Deploy** | Backend `svga.route.js` **must** keep `allowAppKey: true` on `/all`, `/get`, `/purchase`, `/select`, `/user-purchases`. JWT-only 401s the app backpack and the public phone-panel. |

---

### 2. Gift — Fake vs Real / Commission

| Field | Detail |
|--------|--------|
| **Status** | **Done** for Fake* HTTP path. **Already done** for real rooms (sockets). |
| **Where — HTTP settle** | `admin/backend/server/giftHistory/giftService.js` `settleGift`. `wallet.controller.js` `addGift` + `sendGiftFakeHost` both call it. Routes: `POST /history/addGift`, `GET /history/sendGiftFakeHost` (`wallet.route.js`). Alias: `POST /giftHistory/addGift`. |
| **Where — Android Fake*** | `UserApiCall.sendRealGift` → `POST /history/addGift`. Used by `FakeAudioWatchActivity`, `FakeWatchLiveActivity`, `FakeWatchPKLiveActivity`, `FakeChatActivity`, `FakeVideoCallActivity` (gifts). Fake audio maps non-ObjectId seat ids to the host id so diamonds are not deducted-to-nobody. |
| **Where — real rooms (do not change)** | `socket.js` `normalUserGift` (live/audio/PK). `socket.js` `chatOrCallGiftSent` (chat + video call). Android still emits from `WatchAudioLiveActivity`, `HostLiveAudioActivity`, `ChatActivity`, `VideoCallActivity`. |
| **Commission (same for HTTP + socket)** | Deduct sender diamond. Credit receiver rCoin (full coin, or lucky Setting share). If `receiver.isHost`: agency `agencyCommission` + `distributeGiftCommission` (BD / Sub Admin / CM from Setting). `recordRoomGift` writes GiftHistory only (does not move coins again). |
| **Fake host / no receiver** | Valid ObjectId missing → deduct sender + wallet outgoing only. No invented receiver. |
| **Call billing leftover** | `FakeVideoCallActivity.fetchUpdatedCoins` still calls `GET /history/sendGiftFakeHost` for **per-minute call charge** (empty receiver). That GET now also runs `settleGift` (deduct-only). Not a gift bug. |
| **Deploy** | Ship backend `giftService.js` + wallet controller/routes **with** the Fake* APK. Old `sendGiftFakeHost` that only deducted is gone. |

---

### 3. Hierarchy access

| Field | Detail |
|--------|--------|
| **Status** | **Partial → Done for agency + host APIs.** Not a platform-wide ACL. |
| **Where** | `admin/backend/server/middleware/hierarchyAccess.js`. Agency: `agency.controller.js` (`update`, `activeOrNot`, `index`, `agencyWiseHost`, `getAgencyProfile`, `getUserRedeem`, `agencyWiseHostHistory`, `createHost`). Host: `host.controller.js` (`getProfile`, `topCreators`, `blockUnblock`, call/live/earning history, `index`). Phone-sim BD / Agency / CM / Sub Admin pass `viewerId` + `role` so app-key lists are scoped. |
| **How identity works** | Uses `req.auth` from `checkAccess` (not `req.user.role`, which is never set). App-key-only with no `viewerId` is **unrestricted** (legacy Android / admin). JWT admin/staff unrestricted. BD / Agency / CM / Sub Admin / host portal scoped. |
| **Not covered** | `agency.getAgency` dropdown (all active agencies — host-apply needs the catalog). `managementAccount.controller.js` uses `countryDownline` helpers, not this middleware. Gift-history `broadcastData` has its own role scope. |
| **Deploy** | Backend only. Portal JWT + simulator `viewerId` required for scoping to bite. |

---

### 4. Permission architecture

| Field | Detail |
|--------|--------|
| **Status** | **Partial** — not the audit’s “dynamic PermissionManager”. |
| **What exists** | Staff admin RBAC: `staffPermission.middleware.js` + `Admin.js` `StaffPermissionRoute`. User flags: `isHost`, `isAgency`, `enableToLive`, etc. Audio-room **seat admin** permissions: Android `AdminPermissionManager` (music / kick / mute / seats) — room ops, not feature gating. Management tile flags: `managementAccount.controller.js` `DEFAULT_PERMISSIONS`. Role portals: `ProfileActivity` shows Agency/Host/BD/CM/Sub Admin only when flag + login URL exist. |
| **What does not exist** | `admin/backend/server/permission/*`. Android `utils/PermissionManager.java`. Login fetch of `canSendGift` / `canGoLive`. “Consulate System 8 Rules” — **never in this repo**. |
| **Deploy** | Do not ship a half PermissionManager. Next pass is a multi-day product. |

---

### 5. Daily Check-in

| Field | Detail |
|--------|--------|
| **Status** | **Not done** |
| **Where** | Simulator dummy only: `PhoneSimulatorUser.js` `claimedDays` local state. Claim toast does not credit diamonds. No backend check-in model/route. No Android activity. |
| **Deploy** | Do not treat simulator Claim as production. |

---

### 6. Lucky Wheel

| Field | Detail |
|--------|--------|
| **Status** | **Not done** |
| **Where** | Simulator dummy: `PhoneSimulatorUser.js` `wheelSpinning` / hardcoded `wheelHistory`. No backend. No Android wheel. (Lucky **Gift** category is a different, real feature — Setting percents on live/HTTP gifts.) |
| **Deploy** | n/a |

---

### 7. Stealth Mode

| Field | Detail |
|--------|--------|
| **Status** | **Not done** |
| **Where** | Simulator dummy toggle: `PhoneSimulatorUser.js` `stealthEnabled`. Toast only. No user field, API, or Android anonymous-entry path. |
| **Deploy** | n/a |

---

### 8. Host Top Fans

| Field | Detail |
|--------|--------|
| **Status** | **Partial** (simulator + host APIs). **Not done** in native Android Host Center. |
| **Where** | Simulator: `PhoneSimulatorHost.js` `loadTopFans` → `GET giftHistory/broadcastData`. Backend: `host.controller.js` `topCreators` / `hostHistoryByDate` (wallet income). Android Host Center is a **WebView** to `https://host.luplive.com/` (`ProfileActivity`), not a native fans screen. |
| **Deploy** | Simulator top fans need GiftHistory rows (HTTP Fake* + socket real both write history when receiver is a real user). |

---

### 9. PK History

| Field | Detail |
|--------|--------|
| **Status** | **Partial** (live PK + `pkGiftHistory` API). **Not done** as Host Center history. Simulator PK analytics is **dummy**. |
| **Where** | Live: `HostPKLiveActivity` + sockets. Backend: `pkGiftHistory/*` `GET /pkGiftHistory`. Simulator `hostPkAnalytics` uses hardcoded 78.2% / Shadow King / Neon Knight. Host web frontend has no PK history page. |
| **Deploy** | Do not demo simulator PK numbers as real. |

---

### 10. Host missions

| Field | Detail |
|--------|--------|
| **Status** | **Not done** |
| **Where** | Simulator `hostMissions`: local `missionClaimState`, fake +50 rCoin toast. No mission model, no wallet credit, no Android missions. |
| **Deploy** | n/a |

---

### 11. Live scheduling

| Field | Detail |
|--------|--------|
| **Status** | **Not done** |
| **Where** | Simulator `hostLiveSchedule`: `scheduleList` in React state. Toast claims “push sent” — no API, no FCM, no Android schedule. |
| **Deploy** | n/a |

---

### 12. Wealth levels

| Field | Detail |
|--------|--------|
| **Status** | **Done** (catalog + spend-based level) |
| **Where** | Backend `GET /level`. Android `MyLevelListActivity` + `getLevels()`. Socket `recalculateUserLevel` after real gifts. Simulator loads `GET level`. |
| **Deploy** | Already production-shaped. |

---

### 13. Salary

| Field | Detail |
|--------|--------|
| **Status** | **Partial** |
| **Where** | Admin: `salary.route.js` rules / progress / sessions / settlements (staff RBAC). Host preview API: `GET /salaryProgress/myProgress`, `GET /salaryProgress/rules`. Simulator: `PhoneSimulator.js` calls `myProgress`. Android: **no** `salaryProgress` call. `SalaryRechargeActivity` is a dummy recharge toast, not salary. Host cannot self-request settlement. No auto-monthly job. Pay credits **rCoin**, not bank USD. |
| **Deploy** | Admin salary + `salaryProgress` can ship. Do not tell hosts the Android salary screen is live. |

---

### 14. Wallet

| Field | Detail |
|--------|--------|
| **Status** | **Done** for diamond wallet + redeem. **Partial** for rCoin→diamond convert UI. |
| **Where** | Android `MyWalletActivity` (Play Billing + Stripe), `CashOutActivity` (`POST /redeem`), history. Backend `POST /history/convertRcoinToDiamond` exists; Retrofit method exists; **no Android UI calls it**. |
| **Deploy** | Wallet/recharge/cashout OK. Convert is API-only until a screen is wired. |

---

### 15. KYC

| Field | Detail |
|--------|--------|
| **Status** | **Partial** |
| **Where** | Backend `POST /kyc/submit`, `GET /kyc/myKyc`, admin review in `KycReview.js`. **No Android KYC activity / Retrofit calls.** Bank details remain a free-text string, not structured + approved. |
| **Deploy** | Admin KYC review can ship. App submit is missing. |

---

### 16. Coin transfer (role wallet → user)

| Field | Detail |
|--------|--------|
| **Status** | **Done** for phone-panel / management. **Not** a user-app feature. |
| **Where** | `POST /roleEarning/transferCoin` (`commission.controller.js` `transferCoinToUser`). Simulator: `PhoneSimulator.js` `transferCoinToUniqueId`. Mounted at `/roleEarning` because `/commission` is commission **rates**. |
| **Deploy** | Backend + simulator together. |

---

### 17. `checkAccess` / app key

| Field | Detail |
|--------|--------|
| **Status** | **Done** |
| **Where** | `admin/backend/checkAccess.js`: `allowAppKey` **default true**. Android only sends the static `key` header. Admin-only routes still pass `requireAdmin` / `requireRoles` (bare key rejected). Last leftover: `svga/get`, `svga/all`, `svga/user-purchases` now `allowAppKey: true`. |
| **Deploy** | Must ship with any APK that calls those SVGA routes. |

---

## Deploy-together list

Ship these as **one backend release + one APK** (or APK after backend):

**Backend (admin/backend)**

- `server/giftHistory/giftService.js` (new)
- `server/wallet/wallet.controller.js` (`addGift` / `sendGiftFakeHost` → `settleGift`)
- `server/wallet/wallet.route.js`
- `server/giftHistory/giftHistory.route.js` (`POST /addGift` alias)
- `server/middleware/hierarchyAccess.js` (new)
- `server/agency/agency.controller.js`
- `server/host/host.controller.js`
- `checkAccess.js` (default `allowAppKey: true`)
- `server/svga/svga.route.js` (catalog + select + purchase + user-purchases app-key)

**Admin frontend**

- `pages/phoneSimulator/PhoneSimulatorUser.js` (Equip → `svga/select`)
- `pages/phoneSimulator/PhoneSimulatorAgency.js` / `Bd.js` / `CountryManager.js` / `SubAdmin.js` (`viewerId` + `role`)

**Android (LupLiveas)**

- `retrofit/RetrofitService.java` (`POST /history/addGift`)
- `retrofit/UserApiCall.java` (`sendRealGift`)
- Fake*: `FakeAudioWatchActivity`, `FakeWatchLiveActivity`, `FakeWatchPKLiveActivity`, `FakeChatActivity`, `FakeVideoCallActivity` (gifts)

**Order:** backend first, then APK. Old APK calling `sendGiftFakeHost` still works (same `settleGift`). New APK calling `addGift` against old backend will 404.

---

## Do not deploy / do not implement

1. **Do not add the audit’s 45% `addGift` wrapper.** Host already gets full rCoin (lucky = Setting). A second deduct/credit on `recordRoomGift` would **double-charge**. `recordRoomGift` is history-only.
2. **Do not rewrite** `WatchAudioLiveActivity` / `HostLiveAudioActivity` / `ChatActivity` / `VideoCallActivity` onto HTTP. Real rooms stay on sockets.
3. **Do not ship** Daily Check-in / Lucky Wheel / Stealth / PermissionManager / native Host Top Fans / PK History as “done”. Simulator screens are dummy except Equip + (Host) top-fans API + salary preview + role coin transfer.
4. **Do not treat** `BANGLA_FINAL_REPORT_FOR_SENIOR_DEVELOPER.md` / `EXECUTIVE_SUMMARY_FOR_SENIOR_DEV.md` as current status. They claim gift/commission is 100% dead; that was only Fake* HTTP, and it is fixed.

---

## Test checklist

### Gift — Fake* (HTTP)

- [ ] Fake video live: send catalog gift → sender diamond down, Fake host rCoin up **if** host `_id` is a real ObjectId.
- [ ] Fake audio: gift a reserved seat with `live_10001`-style id → receiver rewritten to host id; not deduct-only.
- [ ] Fake PK / Fake chat / Fake video-call **gift** (not call tick) → `POST /history/addGift` 200, user object returned.
- [ ] Insufficient diamonds → `inSufficient diamond`, balance unchanged.
- [ ] Empty / invalid `receiverUserId` → deduct sender only, no invented credit.
- [ ] Host with agency + Setting `agencyCommission` 15 → agency `rCoin` / wallet type 17.
- [ ] Setting `bdCommission` / `subAdminCommission` / `countryManagerCommission` > 0 and chain exists → `CommissionLedger` rows + management `walletCoin`.
- [ ] Lucky-category gift → receiver share + pot increment, not 100% rCoin.

### Gift — Real rooms (sockets) — regression only

- [ ] Real audio watch + host audio: gift still socket, animation + balances.
- [ ] Real chat + real video call: `chatOrCallGiftSent`, no HTTP `addGift`.
- [ ] Confirm no new HTTP gift from those four activities.

### Store / Equip

- [ ] Android Store: buy frame/SVGA → `svga/purchase` → select → profile frame / entry ride updates.
- [ ] Phone Simulator User backpack Equip (user selected) → `svga/select` → same user in app shows frame.
- [ ] Unequipped catalog item → select fails “First purchase…” then purchase+select path.

### Hierarchy

- [ ] BD JWT / simulator `viewerId`+`role=bd` → `GET agency/index` only that BD’s agencies.
- [ ] Other BD’s `agencyWiseHost` → 403 `Unauthorized access...`.
- [ ] Admin JWT → full list.
- [ ] App key **without** `viewerId` → still full list (legacy). Expected.

### App key

- [ ] Android `GET svga/get`, `svga/all`, `svga/user-purchases` with only `key` header → 200, not 401.

### Salary / wallet / KYC / transfer (existing, not this pass)

- [ ] Admin salary generate → approve → pay → host rCoin.
- [ ] Simulator Host salary tile → `salaryProgress/myProgress`.
- [ ] Simulator BD/CM send coin → `roleEarning/transferCoin`.
- [ ] Android CashOut redeem still works.

---

## False claims in the old audit (do not plan from these)

| Audit claim | Repo fact |
|-------------|-----------|
| Android uses Fake API for **all 8** activities → zero commission | Only **Fake*** used HTTP Fake API. Real live/chat/call already socket-settle. |
| Host must get 45% | Host gets **100%** rCoin (lucky = Setting). 45% is not in `commission.service.js`. |
| `calculateCommission` hardcoded 45/15/7.5/1.5/2 | That function **does not exist**. Percents are Setting fields; BD/CM default **0**. |
| `POST /history/addGift` was unused / missing | Route existed on wallet; Fake* now call it. Real rooms still should not. |
| Permission system “does not exist at all” | Staff RBAC + role flags + audio-room admin perms exist. Missing piece is **user-feature** PermissionManager. |
| Phone Simulator is mock-only | Mixed: Equip / gifts catalog / levels / Host top fans / salary / role transfer are API. Check-in, wheel, stealth, missions, schedule, PK analytics are dummy. |
| Consulate 8 rules missing | Feature was never specified in code. Do not invent a rules engine this sprint. |

---

## Suggested next work (not this pass)

1. Native Daily Check-in + Lucky Wheel + Stealth (backend + Android) — multi-day.  
2. Host Center native Top Fans (`broadcastData` or `host/topCreators`) + PK history (`pkGiftHistory`).  
3. Host missions + live schedule APIs (replace simulator dummy).  
4. Android `salaryProgress/myProgress` screen (API already exists).  
5. Android KYC submit (`POST /kyc/submit`).  
6. Wire `convertRcoinToDiamond` in My Income if product wants it.  
7. Dynamic PermissionManager **only** if product defines the matrix — do not copy the audit’s invented schema blindly.

---

**This pass:** P0/P1 complete, leftover SVGA `allowAppKey` already in tree, no extra code change required. P2 left as Not done on purpose.
