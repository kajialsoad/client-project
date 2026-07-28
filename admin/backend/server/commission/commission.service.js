const mongoose = require("mongoose");

const CommissionLedger = require("./commissionLedger.model");
const ManagementAccount = require("../managementAccount/managementAccount.model");
const Agency = require("../agency/agency.model");
const HostProfile = require("../hostProfile/hostProfile.model");
const SalaryRule = require("../salary/salaryRule.model");
const Setting = require("../setting/setting.model");
const User = require("../user/user.model");
const Wallet = require("../wallet/wallet.model");

/**
 * Resolves the earning chain above a host:
 *   host -> agency -> bd -> sub admin -> country manager
 *
 * The agency link is read from the host profile for this room type first
 * (Live/Voice are separate chains) and falls back to the legacy
 * `User.hostAgency` field for older records.
 */
const resolveChain = async (hostUserId, roomType = 0) => {
  const chain = { agency: null, bd: null, subAdmin: null, countryManager: null };
  if (!mongoose.isValidObjectId(hostUserId)) return chain;

  const profile = await HostProfile.findOne({
    user: hostUserId,
    roomType,
    isActive: true,
  })
    .select("agency")
    .lean();

  let agencyId = profile?.agency || null;
  if (!agencyId) {
    const hostUser = await User.findById(hostUserId).select("hostAgency").lean();
    agencyId = hostUser?.hostAgency || null;
  }
  if (!agencyId) return chain;

  const agency = await Agency.findById(agencyId).select("_id bd roomType").lean();
  if (!agency) return chain;
  chain.agency = agency;

  if (!agency.bd) return chain;
  const bd = await ManagementAccount.findById(agency.bd)
    .select("_id roleType parent isActive")
    .lean();
  if (!bd || bd.isActive === false || bd.roleType !== "bd") return chain;
  chain.bd = bd;

  if (!bd.parent) return chain;
  const subAdmin = await ManagementAccount.findById(bd.parent)
    .select("_id roleType parent isActive")
    .lean();
  if (!subAdmin || subAdmin.isActive === false || subAdmin.roleType !== "sub_admin") {
    return chain;
  }
  chain.subAdmin = subAdmin;

  if (!subAdmin.parent) return chain;
  const countryManager = await ManagementAccount.findById(subAdmin.parent)
    .select("_id roleType isActive")
    .lean();
  if (
    !countryManager ||
    countryManager.isActive === false ||
    countryManager.roleType !== "country_manager"
  ) {
    return chain;
  }
  chain.countryManager = countryManager;

  return chain;
};

/**
 * Credits one management account and records the ledger row.
 * Returns false when the credit was already applied (duplicate key), so the
 * caller can stay idempotent without extra bookkeeping.
 */
const creditAccount = async ({
  role,
  accountId,
  coin,
  baseAmount,
  sharePercent,
  source,
  hostUserId,
  settlementId,
  roomType,
  period,
  idempotencyKey,
  note,
}) => {
  const amount = Math.floor(Number(coin) || 0);
  if (!accountId || amount <= 0) return false;

  try {
    await CommissionLedger.create({
      role,
      account: accountId,
      source,
      hostUser: hostUserId || null,
      settlement: settlementId || null,
      roomType: Number(roomType) === 1 ? 1 : 0,
      period: period || "",
      baseAmount: Number(baseAmount) || 0,
      sharePercent: Number(sharePercent) || 0,
      coin: amount,
      idempotencyKey,
      note: note || "",
    });
  } catch (error) {
    // Duplicate idempotency key => this credit already happened.
    if (error?.code === 11000) return false;
    throw error;
  }

  await ManagementAccount.updateOne(
    { _id: accountId },
    { $inc: { walletCoin: amount } }
  );
  return true;
};

/**
 * Real-time room gift commission for the hierarchy above the host.
 *
 * The agency slice is already handled inside socket.js (legacy behaviour, kept
 * untouched). This adds the BD / Sub Admin / Country Manager slices, using the
 * admin-configurable percentages. Percentages default to 0, so nothing moves
 * until an admin sets them.
 */
const distributeGiftCommission = async ({
  hostUserId,
  roomType = 0,
  coinAmount,
  reference,
  settingJSON = null,
}) => {
  const base = Math.floor(Number(coinAmount) || 0);
  if (base <= 0 || !mongoose.isValidObjectId(hostUserId)) return [];

  const setting =
    settingJSON ||
    (await Setting.findOne()
      .select("bdCommission subAdminCommission countryManagerCommission")
      .lean());

  const percents = {
    bd: Number(setting?.bdCommission || 0),
    sub_admin: Number(setting?.subAdminCommission || 0),
    country_manager: Number(setting?.countryManagerCommission || 0),
  };
  if (!percents.bd && !percents.sub_admin && !percents.country_manager) return [];

  const chain = await resolveChain(hostUserId, roomType);
  const targets = [
    { role: "bd", account: chain.bd },
    { role: "sub_admin", account: chain.subAdmin },
    { role: "country_manager", account: chain.countryManager },
  ];

  const applied = [];
  for (const target of targets) {
    const percent = percents[target.role];
    if (!target.account || !percent) continue;
    const coin = Math.floor((base * percent) / 100);
    if (coin <= 0) continue;

    // A gift can legitimately repeat, so the reference must be unique per event.
    const key = `GIFT:${reference}:${target.role}:${target.account._id}`;
    // eslint-disable-next-line no-await-in-loop
    const ok = await creditAccount({
      role: target.role,
      accountId: target.account._id,
      coin,
      baseAmount: base,
      sharePercent: percent,
      source: "GIFT",
      hostUserId,
      roomType,
      idempotencyKey: key,
      note: "Room gift commission",
    });
    if (ok) applied.push({ role: target.role, accountId: target.account._id, coin });
  }

  return applied;
};

/**
 * Pays a salary settlement: credits the host's own wallet and every upline
 * share defined on the salary rule. Safe to call twice — each credit carries an
 * idempotency key built from the settlement id and role.
 */
const payoutSettlement = async (settlement) => {
  if (!settlement) throw new Error("Settlement is required");

  const finalSalary = Math.floor(Number(settlement.snapshot?.finalSalary) || 0);
  const roomType = Number(settlement.roomType) === 1 ? 1 : 0;
  const result = { host: 0, credits: [] };
  if (finalSalary <= 0) return result;

  // Host payout
  const hostKey = `SETTLEMENT:${settlement._id}:host`;
  let hostCredited = false;
  try {
    await CommissionLedger.create({
      role: "host",
      user: settlement.user,
      source: "SETTLEMENT",
      hostUser: settlement.user,
      settlement: settlement._id,
      roomType,
      period: settlement.period,
      baseAmount: finalSalary,
      sharePercent: 100,
      coin: finalSalary,
      idempotencyKey: hostKey,
      note: "Salary payout",
    });
    hostCredited = true;
  } catch (error) {
    if (error?.code !== 11000) throw error;
  }

  if (hostCredited) {
    await User.updateOne({ _id: settlement.user }, { $inc: { rCoin: finalSalary } });
    await Wallet.create({
      userId: settlement.user,
      rCoin: finalSalary,
      type: 8, // admin credit
      isIncome: true,
      roomType,
      date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    });
    result.host = finalSalary;
  }

  // Upline shares come from the rule the settlement was generated with.
  const rule = settlement.rule
    ? await SalaryRule.findById(settlement.rule)
        .select("agencyShare bdShare subAdminShare countryManagerShare")
        .lean()
    : null;
  if (!rule) return result;

  const chain = await resolveChain(settlement.user, roomType);

  // Agency lives in its own collection, so it is credited directly.
  const agencyShare = Number(rule.agencyShare || 0);
  if (chain.agency && agencyShare > 0) {
    const coin = Math.floor((finalSalary * agencyShare) / 100);
    if (coin > 0) {
      const key = `SETTLEMENT:${settlement._id}:agency`;
      let created = false;
      try {
        await CommissionLedger.create({
          role: "agency",
          agency: chain.agency._id,
          source: "SETTLEMENT",
          hostUser: settlement.user,
          settlement: settlement._id,
          roomType,
          period: settlement.period,
          baseAmount: finalSalary,
          sharePercent: agencyShare,
          coin,
          idempotencyKey: key,
          note: "Salary share",
        });
        created = true;
      } catch (error) {
        if (error?.code !== 11000) throw error;
      }
      if (created) {
        await Agency.updateOne(
          { _id: chain.agency._id },
          { $inc: { rCoin: coin, currentCoin: coin } }
        );
        await Wallet.create({
          agencyId: chain.agency._id,
          otherUserId: settlement.user,
          rCoin: coin,
          type: 17,
          isIncome: true,
          roomType,
          date: new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
        });
        result.credits.push({ role: "agency", coin });
      }
    }
  }

  const managementTargets = [
    { role: "bd", account: chain.bd, percent: Number(rule.bdShare || 0) },
    {
      role: "sub_admin",
      account: chain.subAdmin,
      percent: Number(rule.subAdminShare || 0),
    },
    {
      role: "country_manager",
      account: chain.countryManager,
      percent: Number(rule.countryManagerShare || 0),
    },
  ];

  for (const target of managementTargets) {
    if (!target.account || target.percent <= 0) continue;
    const coin = Math.floor((finalSalary * target.percent) / 100);
    if (coin <= 0) continue;
    // eslint-disable-next-line no-await-in-loop
    const ok = await creditAccount({
      role: target.role,
      accountId: target.account._id,
      coin,
      baseAmount: finalSalary,
      sharePercent: target.percent,
      source: "SETTLEMENT",
      hostUserId: settlement.user,
      settlementId: settlement._id,
      roomType,
      period: settlement.period,
      idempotencyKey: `SETTLEMENT:${settlement._id}:${target.role}`,
      note: "Salary share",
    });
    if (ok) result.credits.push({ role: target.role, coin });
  }

  return result;
};

module.exports = {
  resolveChain,
  creditAccount,
  distributeGiftCommission,
  payoutSettlement,
};
