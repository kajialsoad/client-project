const mongoose = require("mongoose");
const SalaryRule = require("./salaryRule.model");
const SalarySettlement = require("./salarySettlement.model");
const WorkSession = require("./workSession.model");
const User = require("../user/user.model");
const {
  calculateProgress,
  endWorkSession,
  listProgress,
  parsePeriod,
  parseRoomType,
  startWorkSession,
} = require("./salary.service");
const { payoutSettlement } = require("../commission/commission.service");

const sendError = (res, error) => {
  const statusCode = error.statusCode || 500;
  return res.status(statusCode).json({
    status: false,
    message: error.message || "Internal server error",
  });
};

const numberValue = (value, fallback = 0) => {
  if (value === undefined || value === null || value === "") return fallback;
  return Number(value);
};

const normalizeRulePayload = (body, existing = {}) => ({
  roomType:
    body.roomType === undefined
      ? existing.roomType
      : parseRoomType(body.roomType),
  levelName: String(body.levelName ?? existing.levelName ?? "").trim(),
  giftTarget: numberValue(body.giftTarget ?? body.target, existing.giftTarget),
  baseSalary: numberValue(body.baseSalary ?? body.host, existing.baseSalary),
  agencyShare: numberValue(body.agencyShare, existing.agencyShare),
  bdShare: numberValue(body.bdShare, existing.bdShare),
  subAdminShare: numberValue(body.subAdminShare, existing.subAdminShare),
  countryManagerShare: numberValue(
    body.countryManagerShare ?? body.superAdminShare,
    existing.countryManagerShare
  ),
  requiredHoursPerDay: numberValue(
    body.requiredHoursPerDay,
    existing.requiredHoursPerDay
  ),
  requiredDaysPerMonth: numberValue(
    body.requiredDaysPerMonth ?? body.liveDays,
    existing.requiredDaysPerMonth
  ),
  extraHoursTarget: numberValue(
    body.extraHoursTarget,
    existing.extraHoursTarget
  ),
  extraDaysTarget: numberValue(
    body.extraDaysTarget,
    existing.extraDaysTarget
  ),
  timeCompletionBonus: numberValue(
    body.timeCompletionBonus,
    existing.timeCompletionBonus
  ),
  extraHoursBonus: numberValue(
    body.extraHoursBonus,
    existing.extraHoursBonus
  ),
  extraDaysBonus: numberValue(
    body.extraDaysBonus,
    existing.extraDaysBonus
  ),
  extraBonusMode:
    body.extraBonusMode ?? existing.extraBonusMode ?? "ONCE",
  salaryPeriod: body.salaryPeriod ?? existing.salaryPeriod ?? "MONTHLY",
  enabled:
    body.enabled === undefined
      ? existing.enabled ?? true
      : Boolean(body.enabled),
});

const validateRulePayload = (payload) => {
  if (![0, 1].includes(payload.roomType)) {
    throw Object.assign(new Error("A valid roomType is required"), {
      statusCode: 400,
    });
  }
  if (!payload.levelName) {
    throw Object.assign(new Error("levelName is required"), {
      statusCode: 400,
    });
  }

  const nonNegativeFields = [
    "giftTarget",
    "baseSalary",
    "agencyShare",
    "bdShare",
    "subAdminShare",
    "countryManagerShare",
    "requiredHoursPerDay",
    "requiredDaysPerMonth",
    "extraHoursTarget",
    "extraDaysTarget",
    "timeCompletionBonus",
    "extraHoursBonus",
    "extraDaysBonus",
  ];
  if (
    nonNegativeFields.some(
      (field) => !Number.isFinite(payload[field]) || payload[field] < 0
    )
  ) {
    throw Object.assign(
      new Error("Salary rule values must be valid non-negative numbers"),
      { statusCode: 400 }
    );
  }
  if (payload.requiredHoursPerDay > 24) {
    throw Object.assign(
      new Error("requiredHoursPerDay cannot exceed 24"),
      { statusCode: 400 }
    );
  }
  if (
    payload.requiredDaysPerMonth > 31 ||
    payload.extraDaysTarget > 31
  ) {
    throw Object.assign(new Error("Day targets cannot exceed 31"), {
      statusCode: 400,
    });
  }

  const totalShare =
    payload.agencyShare +
    payload.bdShare +
    payload.subAdminShare +
    payload.countryManagerShare;
  if (totalShare > 100) {
    throw Object.assign(
      new Error("Agency, BD, Sub Admin and Country Manager shares cannot exceed 100%"),
      { statusCode: 400 }
    );
  }
};

exports.listRules = async (req, res) => {
  try {
    const query = {};
    if (req.query.roomType !== undefined) {
      query.roomType = parseRoomType(req.query.roomType);
    }
    if (req.query.enabled !== undefined) {
      query.enabled = req.query.enabled === "true";
    }
    const rules = await SalaryRule.find(query).sort({
      roomType: 1,
      giftTarget: 1,
    });
    return res.json({ status: true, data: rules });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.createRule = async (req, res) => {
  try {
    const payload = normalizeRulePayload(req.body);
    validateRulePayload(payload);
    const rule = await SalaryRule.create(payload);
    return res.status(201).json({
      status: true,
      message: "Salary rule created successfully",
      data: rule,
    });
  } catch (error) {
    if (error?.code === 11000) {
      error.statusCode = 409;
      error.message = "A rule with this level name already exists for the selected room type";
    }
    return sendError(res, error);
  }
};

exports.updateRule = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ status: false, message: "Invalid rule id" });
    }
    const rule = await SalaryRule.findById(req.params.id);
    if (!rule) {
      return res.status(404).json({ status: false, message: "Salary rule not found" });
    }
    const payload = normalizeRulePayload(req.body, rule.toObject());
    validateRulePayload(payload);
    Object.assign(rule, payload);
    await rule.save();
    return res.json({
      status: true,
      message: "Salary rule updated successfully",
      data: rule,
    });
  } catch (error) {
    if (error?.code === 11000) {
      error.statusCode = 409;
      error.message = "A rule with this level name already exists for the selected room type";
    }
    return sendError(res, error);
  }
};

exports.deleteRule = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ status: false, message: "Invalid rule id" });
    }
    const rule = await SalaryRule.findByIdAndDelete(req.params.id);
    if (!rule) {
      return res.status(404).json({ status: false, message: "Salary rule not found" });
    }
    return res.json({
      status: true,
      message: "Salary rule deleted successfully",
    });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.listHostProgress = async (req, res) => {
  try {
    const data = await listProgress({
      roomType: req.query.roomType,
      period: req.query.period,
      search: req.query.search,
      page: req.query.page,
      limit: req.query.limit,
    });
    return res.json({ status: true, data });
  } catch (error) {
    return sendError(res, error);
  }
};

// App-facing: public list of enabled salary level rules (for the level/target
// reference table shown in the phone panel). Key protected, not admin-only.
exports.publicRules = async (req, res) => {
  try {
    const query = { enabled: true };
    if (req.query.roomType !== undefined) {
      query.roomType = parseRoomType(req.query.roomType);
    }
    const rules = await SalaryRule.find(query)
      .sort({ roomType: 1, giftTarget: 1 })
      .lean();
    return res.json({ status: true, data: rules });
  } catch (error) {
    return sendError(res, error);
  }
};

// App-facing: a host fetches their OWN Live + Voice salary progress in one call.
// Used by the in-app Host Salary dashboard (coins + $ side by side, Live/Voice split).
exports.getMyProgress = async (req, res) => {
  try {
    const userId = req.query.userId || req.body.userId;
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ status: false, message: "Invalid user id" });
    }
    const user = await User.findById(userId)
      .select("name username uniqueId image rCoin isHost hostAgency")
      .lean();
    if (!user) {
      return res.status(404).json({ status: false, message: "User not found" });
    }

    const period = req.query.period;
    const [live, voice] = await Promise.all([
      calculateProgress({ userId, roomType: 0, period }),
      calculateProgress({ userId, roomType: 1, period }),
    ]);

    return res.json({
      status: true,
      data: {
        user,
        live,
        voice,
      },
    });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.getHostProgress = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.userId)) {
      return res.status(400).json({ status: false, message: "Invalid user id" });
    }
    const user = await User.findById(req.params.userId)
      .select("name username uniqueId image hostAgency")
      .populate("hostAgency", "name agencyCode")
      .lean();
    if (!user) {
      return res.status(404).json({ status: false, message: "User not found" });
    }
    const progress = await calculateProgress({
      userId: user._id,
      roomType: req.query.roomType,
      period: req.query.period,
    });
    return res.json({ status: true, data: { user, ...progress } });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.listSessions = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const query = {};
    if (req.query.roomType !== undefined) {
      query.roomType = parseRoomType(req.query.roomType);
    }
    if (mongoose.isValidObjectId(req.query.userId)) {
      query.user = req.query.userId;
    }
    if (req.query.period) {
      const range = parsePeriod(req.query.period);
      query.startedAt = { $lt: range.end };
      query.$or = [{ endedAt: { $gt: range.start } }, { status: "ACTIVE" }];
    }

    const [sessions, total] = await Promise.all([
      WorkSession.find(query)
        .populate("user", "name username uniqueId image")
        .sort({ startedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      WorkSession.countDocuments(query),
    ]);
    return res.json({
      status: true,
      data: sessions,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.startSession = async (req, res) => {
  try {
    const session = await startWorkSession({
      userId: req.body.userId,
      roomType: req.body.roomType,
      roomId: req.body.roomId,
    });
    if (!session) {
      return res.status(400).json({
        status: false,
        message: "Valid userId, roomType and roomId are required",
      });
    }
    return res.status(201).json({ status: true, data: session });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.endSession = async (req, res) => {
  try {
    const sessions = await endWorkSession({
      userId: req.body.userId,
      roomType: req.body.roomType,
      roomId: req.body.roomId,
      reason: "MANUAL",
    });
    return res.json({ status: true, data: sessions });
  } catch (error) {
    return sendError(res, error);
  }
};

const settlementSnapshot = (progress) => ({
  giftIncome: progress.giftIncome,
  giftTarget: progress.giftTarget,
  totalHours: progress.totalHours,
  completedDays: progress.completedDays,
  extraHours: progress.extraHours,
  extraDays: progress.extraDays,
  baseSalary: progress.baseSalary,
  timeCompletionBonus: progress.timeCompletionBonus,
  extraHoursBonus: progress.extraHoursBonus,
  extraDaysBonus: progress.extraDaysBonus,
  finalSalary: progress.estimatedSalary,
});

exports.createSettlement = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.userId)) {
      return res.status(400).json({ status: false, message: "Invalid user id" });
    }
    const roomType = parseRoomType(req.body.roomType);
    const { period } = parsePeriod(req.body.period);
    const progress = await calculateProgress({
      userId: req.params.userId,
      roomType,
      period,
    });
    if (!progress.eligible) {
      return res.status(422).json({
        status: false,
        message: "Host has not completed the gift and working-time requirements",
        data: progress,
      });
    }

    const settlement = await SalarySettlement.findOneAndUpdate(
      { user: req.params.userId, roomType, period },
      {
        $setOnInsert: {
          rule: progress.rule?._id || null,
          snapshot: settlementSnapshot(progress),
          status: "PENDING",
        },
      },
      { new: true, upsert: true, runValidators: true }
    ).populate("user", "name username uniqueId image");

    return res.status(201).json({
      status: true,
      message: "Salary settlement created",
      data: settlement,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.listSettlements = async (req, res) => {
  try {
    const query = {};
    if (req.query.roomType !== undefined) {
      query.roomType = parseRoomType(req.query.roomType);
    }
    if (req.query.period) query.period = parsePeriod(req.query.period).period;
    if (req.query.status) query.status = req.query.status;
    const data = await SalarySettlement.find(query)
      .populate("user", "name username uniqueId image hostAgency")
      .populate("rule")
      .sort({ createdAt: -1 });
    return res.json({ status: true, data });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.updateSettlementStatus = async (req, res) => {
  try {
    const allowedTransitions = {
      PENDING: ["APPROVED", "REJECTED"],
      APPROVED: ["PAID", "REJECTED"],
      PAID: [],
      REJECTED: [],
    };
    const settlement = await SalarySettlement.findById(req.params.id);
    if (!settlement) {
      return res.status(404).json({ status: false, message: "Settlement not found" });
    }
    const nextStatus = String(req.body.status || "").toUpperCase();
    if (!allowedTransitions[settlement.status]?.includes(nextStatus)) {
      return res.status(409).json({
        status: false,
        message: `Cannot move settlement from ${settlement.status} to ${nextStatus}`,
      });
    }
    settlement.note = req.body.note ?? settlement.note;
    settlement.paymentReference =
      req.body.paymentReference ?? settlement.paymentReference;
    if (nextStatus === "APPROVED") settlement.approvedAt = new Date();

    // Marking PAID must actually move the money. The payout runs first so a
    // failure leaves the settlement in APPROVED instead of being flagged paid
    // with nothing credited. Each credit is idempotent, so a retry is safe.
    let payout = null;
    if (nextStatus === "PAID") {
      try {
        payout = await payoutSettlement(settlement);
      } catch (payoutError) {
        console.error("salary.payoutSettlement", payoutError);
        return res.status(500).json({
          status: false,
          message:
            "Could not credit the salary payout, so the settlement was left unpaid: " +
            (payoutError.message || "unknown error"),
        });
      }
      settlement.paidAt = new Date();
    }

    settlement.status = nextStatus;
    await settlement.save();
    return res.json({
      status: true,
      message: `Settlement marked as ${nextStatus}`,
      data: settlement,
      payout,
    });
  } catch (error) {
    return sendError(res, error);
  }
};
