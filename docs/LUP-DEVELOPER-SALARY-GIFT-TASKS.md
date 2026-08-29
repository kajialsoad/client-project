# LupLive — Developer Task List (Salary / Gift / Payment)

**তারিখ:** ২০২৬-০৮-২৮  
**নিয়ম:** বিদ্যমান API reuse/extend। নতুন API শুধু প্রয়োজনে। Working feature ভাঙবেন না।  
**ইমপ্লিমেন্টেশন শুরু করবেন না** যতক্ষণ ক্লায়েন্ট P0/P1 ও Decision লিস্ট কনফার্ম না করে।

Reuse already live:

- `GET /salaryProgress/myProgress`
- `GET /salaryProgress/rules`
- `GET/POST/PATCH /salary/rules`
- `GET /salary/progress`
- `POST /salary/settlements/:userId`
- `PATCH /salary/settlements/:id/status`
- Socket `normalUserGift`
- `POST /kyc/submit`, `PATCH /kyc/:id/status`

---

## DEV-01 — Android Host Salary Dashboard

| | |
|--|--|
| Feature | Host দেখবে Live/Voice salary progress |
| এখন | API আছে; `LupLiveas` এ কল নেই |
| Missing | Activity/Fragment, tabs, history, eligibility badge |
| Backend | **কোনো নতুন API নয়** — `salaryProgress/myProgress` |
| Database | নেই |
| Android | `MyWalletActivity` বা নতুন `HostSalaryActivity`; Retrofit |
| Admin | নেই |
| Host panel | Phone Sim ইতিমধ্যে আছে — অ্যাপ আলাদা |
| QA | T-07 |
| Priority | **P0** |
| Dependency | — |

---

## DEV-02 — Clarify pay unit ($ vs rCoin)

| | |
|--|--|
| Feature | Admin/Host UI তে একক স্পষ্ট |
| এখন | UI `$`, payout `User.rCoin += finalSalary` |
| Missing | Client decision: ব্যাংক USD না in-app rCoin |
| Backend | যদি USD হয় — conversion `Setting.rCoinForCashOut`; যদি rCoin — সব লেবেল rCoin |
| QA | T-09 |
| Priority | **P0 / F** |
| Dependency | Client Decision #1 |

---

## DEV-03 — Admin Salary Reject + filters

| | |
|--|--|
| Feature | Reject, Agency/BD/CM filter, Eligible-only |
| এখন | `HostSalaries.js` Approve/Pay; backend REJECTED আছে |
| Missing | Reject button + reason; hierarchy query params |
| Backend | Extend `GET /salary/progress` filters (agencyId, bdId) — নতুন রিসোর্স নয় |
| Frontend | `HostSalaries.js`, `MasterAdmin.js` |
| QA | T-08 |
| Priority | **P1** |

---

## DEV-04 — Salary notifications

| | |
|--|--|
| Feature | Eligible / Generated / Approved / Rejected / Paid |
| এখন | নেই |
| Missing | FCM + optional LUP Official DM |
| Backend | `applicationStatusChat.service.js` reuse; FCM `notification.controller` |
| Android | inbox refresh already exists |
| QA | T-14 |
| Priority | **P1** |
| Dependency | DEV-01 যদি অ্যাপে টেক্সট দেখাতে হয় |

---

## DEV-05 — Host-initiated settlement request

| | |
|--|--|
| Feature | Host “Request Pay” |
| এখন | শুধু Admin `POST /salary/settlements/:userId` |
| Missing | App-key route: same controller, caller = self, only if eligible |
| Database | বিদ্যমান `SalarySettlement` |
| QA | E2E ধাপ 9 |
| Priority | **P2** |
| Dependency | Client Decision #3 |

---

## DEV-06 — Settlement snapshot refresh

| | |
|--|--|
| Feature | Generate আবার করলে latest progress |
| এখন | `$setOnInsert` — পুরনো snapshot আটকে থাকে |
| Missing | PENDING থাকলে snapshot update, বা 422 + message |
| Backend | `salary.controller.js` `createSettlement` |
| Priority | **P1** |

---

## DEV-07 — Gift → Agency/BD chain consistency

| | |
|--|--|
| Feature | একই host-এর agency commission ও BD chain এক রেকর্ড থেকে |
| এখন | Agency: `User.hostAgency`; BD: `HostProfile.agency` |
| Missing | এক `resolveChain` |
| Backend | `socket.js` + `commission.service.js` |
| QA | T-03, T-13 |
| Priority | **P1** |

---

## DEV-08 — Sender Wallet row for room gifts

| | |
|--|--|
| Feature | গিফট পাঠালে sender history |
| এখন | অনেক `normalUserGift` পাথে outgoing Wallet নেই |
| Backend | `socket.js` — Wallet type 0 `isIncome:false` |
| Priority | **P1** |

---

## DEV-09 — Lucky gift: salary vs actual rCoin

| | |
|--|--|
| Feature | Salary giftIncome = actually credited coins |
| এখন | Wallet income full face value; user rCoin reduced |
| Backend | `getGiftIncome` / wallet write alignment |
| Priority | **P1** |
| Dependency | F — lucky কি salary তে ফুল কাউন্ট হবে |

---

## DEV-10 — Structured Bank Details + Admin review

| | |
|--|--|
| Feature | Holder, bank, branch, account, routing, MFS |
| এখন | `bankDetails` string; no approval |
| Missing | Schema + submit + admin approve (KYC থেকে আলাদা রাখা যায়) |
| Database | User/HostProfile/Agency subdocument **বা** নতুন collection |
| API | extend user update + admin list — avoid duplicate KYC |
| Phone Sim | Bank tile editable |
| Android | optional form |
| QA | T-10 |
| Priority | **P2** |
| Dependency | Client Decision #4 |

---

## DEV-11 — Redeem transactionId

| | |
|--|--|
| Feature | Admin payment reference |
| এখন | `description` |
| Backend | `redeem.model.js` optional `transactionId`, `paidBy` |
| Frontend | PaymentApproval |
| Priority | **P2** |

---

## DEV-12 — extraBonusMode in Salary Rules UI

| | |
|--|--|
| Feature | ONCE vs PER_SLAB |
| এখন | Model/service আছে, `SalaryTargetRules.js` নেই |
| Frontend | rules form field |
| Priority | **P2** |

---

## DEV-13 — Manual salary adjustment

| | |
|--|--|
| Feature | Bonus / deduction + reason |
| এখন | শুধু legacy hostSettlement |
| Missing | Fields on `SalarySettlement` or child collection; admin UI |
| Priority | **P2** |
| Dependency | F — নতুন সিস্টেমে কি লাগবে |

---

## DEV-14 — Auto monthly settlement job

| | |
|--|--|
| Feature | মাস শেষে eligible হোস্টের PENDING রেকর্ড |
| এখন | নেই |
| Backend | cron/script calling existing `createSettlement` |
| Priority | **P3** |
| Dependency | DEV-06 |

---

## DEV-15 — Fake vs Real gift (product)

| | |
|--|--|
| Feature | Fake live কি income দেবে |
| এখন | `sendGiftFakeHost` mock |
| Priority | **P3 / F** |
| Dependency | Client Decision #5 |

---

## DEV-16 — extraBonusMode / CM cannot edit rules

ডক বলে CM request → Admin approve। এখন Admin সরাসরি CRUD।

| Priority | **P3 / F** |
| Missing | RoleApplication-style rule change requests |

---

## Implementation order (suggested)

1. Client decisions (unit, settlement system, host request, bank)  
2. DEV-01 Android dashboard  
3. DEV-02 labels  
4. DEV-06 + DEV-03 admin sheet  
5. DEV-07 + DEV-08 gift integrity  
6. DEV-04 notifications  
7. DEV-10 bank (if approved)

**Do not** create a second salary engine. Do not replace `normalUserGift`. Do not delete legacy hostSettlement until Client Decision #2.
