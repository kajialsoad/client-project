const mongoose = require("mongoose");
const SalaryRule = require("./salaryRule.model");
const SalarySettlement = require("./salarySettlement.model");
const WorkSession = require("./workSession.model");
const User = require("../user/user.model");
const Wallet = require("../wallet/wallet.model");

const ROOM_TYPES = Object.freeze({
  LIVE: 0,
  VOICE: 1,
});

const SALARY_TIMEZONE_OFFSET_MINUTES = Number(
  process.env.SALARY_TIMEZONE_OFFSET_MINUTES || 360
);
const TIMEZONE_OFFSET_MS = SALARY_TIMEZONE_OFFSET_MINUTES * 60 * 1000;

const parseRoomType = (value) => {
  const parsed = Number(value);
  if (![ROOM_TYPES.LIVE, ROOM_TYPES.VOICE].includes(parsed)) {
    const error = new Error("roomType must be 0 (Live) or 1 (Voice)");
    error.statusCode = 400;
    throw error;
  }
  return parsed;
};

const parsePeriod = (period) => {
  const normalized = period || new Date(Date.now() + TIMEZONE_OFFSET_MS).toISOString().slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(normalized)) {
    const error = new Error("period must use YYYY-MM format");
    error.statusCode = 400;
    throw error;
  }

  const [year, month] = normalized.split("-").map(Number);
  if (month < 1 || month > 12) {
    const error = new Error("period month must be between 01 and 12");
    error.statusCode = 400;
    throw error;
  }

  return {
    period: normalized,
    start: new Date(Date.UTC(year, month - 1, 1) - TIMEZONE_OFFSET_MS),
    end: new Date(Date.UTC(year, month, 1) - TIMEZONE_OFFSET_MS),
  };
};

const toLocalDayKey = (date) =>
  new Date(date.getTime() + TIMEZONE_OFFSET_MS).toISOString().slice(0, 10);

const nextLocalDayBoundary = (date) => {
  const shifted = new Date(date.getTime() + TIMEZONE_OFFSET_MS);
  return new Date(
    Date.UTC(
      shifted.getUTCFullYear(),
      shifted.getUTCMonth(),
      shifted.getUTCDate() + 1
    ) - TIMEZONE_OFFSET_MS
  );
};

const splitSessionByDay = (session, rangeStart, rangeEnd) => {
  const sessionEnd =
    session.status === "ACTIVE" || !session.endedAt
      ? new Date()
      : new Date(session.endedAt);
  let cursor = new Date(
    Math.max(new Date(session.startedAt).getTime(), rangeStart.getTime())
  );
  const end = new Date(Math.min(sessionEnd.getTime(), rangeEnd.getTime()));
  const segments = [];

  while (cursor < end) {
    const boundary = nextLocalDayBoundary(cursor);
    const segmentEnd = boundary < end ? boundary : end;
    segments.push({
      day: toLocalDayKey(cursor),
      seconds: Math.max(
        0,
        Math.floor((segmentEnd.getTime() - cursor.getTime()) / 1000)
      ),
    });
    cursor = segmentEnd;
  }

  return segments;
};

const closeSessionDocument = async (session, reason, endedAt = new Date()) => {
  if (!session || session.status !== "ACTIVE") {
    return session;
  }

  session.endedAt = endedAt;
  session.durationSeconds = Math.max(
    0,
    Math.floor((endedAt.getTime() - session.startedAt.getTime()) / 1000)
  );
  session.status = "COMPLETED";
  session.endReason = reason;
  await session.save();
  return session;
};

const startWorkSession = async ({ userId, roomType, roomId }) => {
  if (!mongoose.isValidObjectId(userId) || !roomId) {
    return null;
  }

  const normalizedRoomType = parseRoomType(roomType);
  const activeSession = await WorkSession.findOne({
    user: userId,
    roomType: normalizedRoomType,
    status: "ACTIVE",
  });

  if (activeSession?.roomId === String(roomId)) {
    return activeSession;
  }

  if (activeSession) {
    await closeSessionDocument(activeSession, "REPLACED");
  }

  try {
    return await WorkSession.create({
      user: userId,
      roomType: normalizedRoomType,
      roomId: String(roomId),
      startedAt: new Date(),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return WorkSession.findOne({
        user: userId,
        roomType: normalizedRoomType,
        status: "ACTIVE",
      });
    }
    throw error;
  }
};

const endWorkSession = async ({
  userId,
  roomType,
  roomId,
  reason = "MANUAL",
}) => {
  const query = { status: "ACTIVE" };
  if (mongoose.isValidObjectId(userId)) query.user = userId;
  if (roomType !== undefined && roomType !== null) {
    query.roomType = parseRoomType(roomType);
  }
  if (roomId) query.roomId = String(roomId);

  const sessions = await WorkSession.find(query);
  return Promise.all(
    sessions.map((session) => closeSessionDocument(session, reason))
  );
};

const getGiftIncome = async (userId, roomType, start, end) => {
  const result = await Wallet.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        roomType,
        type: 0,
        isIncome: true,
        createdAt: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: { $ifNull: ["$rCoin", 0] } },
      },
    },
  ]);
  return Number(result[0]?.total || 0);
};

const getTimeProgress = async (userId, roomType, start, end, requiredHours) => {
  const sessions = await WorkSession.find({
    user: userId,
    roomType,
    startedAt: { $lt: end },
    $or: [{ endedAt: { $gt: start } }, { status: "ACTIVE" }],
  }).lean();

  const dailySeconds = new Map();
  for (const session of sessions) {
    for (const segment of splitSessionByDay(session, start, end)) {
      dailySeconds.set(
        segment.day,
        (dailySeconds.get(segment.day) || 0) + segment.seconds
      );
    }
  }

  const requiredSeconds = requiredHours * 3600;
  const daily = Array.from(dailySeconds.entries())
    .map(([date, seconds]) => ({
      date,
      seconds,
      hours: Number((seconds / 3600).toFixed(2)),
      completed: requiredSeconds === 0 ? seconds > 0 : seconds >= requiredSeconds,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const totalSeconds = daily.reduce((total, day) => total + day.seconds, 0);
  const completedDays = daily.filter((day) => day.completed).length;
  const todayKey = toLocalDayKey(new Date());
  const today = daily.find((day) => day.date === todayKey);

  return {
    daily,
    todayHours: Number(((today?.seconds || 0) / 3600).toFixed(2)),
    totalHours: Number((totalSeconds / 3600).toFixed(2)),
    completedDays,
  };
};

const selectRule = async (roomType, giftIncome) => {
  const rules = await SalaryRule.find({ roomType, enabled: true })
    .sort({ giftTarget: 1 })
    .lean();
  if (!rules.length) return { rule: null, targetMet: false };

  const achieved = rules.filter((rule) => giftIncome >= rule.giftTarget);
  if (achieved.length) {
    return { rule: achieved[achieved.length - 1], targetMet: true };
  }
  return { rule: rules[0], targetMet: false };
};

const calculateBonus = (value, target, amount, mode) => {
  if (target <= 0 || value < target) return 0;
  const multiplier = mode === "PER_SLAB" ? Math.floor(value / target) : 1;
  return Number((amount * multiplier).toFixed(2));
};

const calculateProgress = async ({ userId, roomType, period }) => {
  const normalizedRoomType = parseRoomType(roomType);
  const range = parsePeriod(period);
  const giftIncome = await getGiftIncome(
    userId,
    normalizedRoomType,
    range.start,
    range.end
  );
  const { rule, targetMet } = await selectRule(normalizedRoomType, giftIncome);
  const requiredHoursPerDay = Number(rule?.requiredHoursPerDay || 0);
  const time = await getTimeProgress(
    userId,
    normalizedRoomType,
    range.start,
    range.end,
    requiredHoursPerDay
  );

  const requiredDaysPerMonth = Number(rule?.requiredDaysPerMonth || 0);
  const timeRequirementMet =
    requiredDaysPerMonth === 0 ||
    time.completedDays >= requiredDaysPerMonth;
  const extraHours = Math.max(
    0,
    Number(
      (
        time.totalHours -
        requiredHoursPerDay * requiredDaysPerMonth
      ).toFixed(2)
    )
  );
  const extraDays = Math.max(0, time.completedDays - requiredDaysPerMonth);
  const timeCompletionBonus =
    targetMet && timeRequirementMet
      ? Number(rule?.timeCompletionBonus || 0)
      : 0;
  const extraHoursBonus =
    targetMet && timeRequirementMet
      ? calculateBonus(
          extraHours,
          Number(rule?.extraHoursTarget || 0),
          Number(rule?.extraHoursBonus || 0),
          rule?.extraBonusMode
        )
      : 0;
  const extraDaysBonus =
    targetMet && timeRequirementMet
      ? calculateBonus(
          extraDays,
          Number(rule?.extraDaysTarget || 0),
          Number(rule?.extraDaysBonus || 0),
          rule?.extraBonusMode
        )
      : 0;
  const baseSalary =
    targetMet && timeRequirementMet ? Number(rule?.baseSalary || 0) : 0;
  const finalSalary = Number(
    (
      baseSalary +
      timeCompletionBonus +
      extraHoursBonus +
      extraDaysBonus
    ).toFixed(2)
  );
  const settlement = await SalarySettlement.findOne({
    user: userId,
    roomType: normalizedRoomType,
    period: range.period,
  }).lean();

  return {
    userId: String(userId),
    roomType: normalizedRoomType,
    period: range.period,
    giftIncome,
    giftTarget: Number(rule?.giftTarget || 0),
    giftProgressPercent: rule?.giftTarget
      ? Math.min(100, Number(((giftIncome / rule.giftTarget) * 100).toFixed(2)))
      : 0,
    targetMet,
    todayHours: time.todayHours,
    totalHours: time.totalHours,
    requiredHoursPerDay,
    completedDays: time.completedDays,
    requiredDaysPerMonth,
    timeRequirementMet,
    extraHours,
    extraDays,
    timeCompletionBonus,
    extraHoursBonus,
    extraDaysBonus,
    baseSalary,
    estimatedSalary: finalSalary,
    eligible: Boolean(rule && targetMet && timeRequirementMet),
    rule,
    settlementStatus: settlement?.status || "NOT_CREATED",
    paymentReference: settlement?.paymentReference || "",
    daily: time.daily,
  };
};

const listProgress = async ({
  roomType,
  period,
  search = "",
  page = 1,
  limit = 20,
}) => {
  const normalizedPage = Math.max(1, Number(page) || 1);
  const normalizedLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const match = { isHost: true, isFake: false };
  if (search && search !== "ALL") {
    const numericSearch = Number(search);
    match.$or = [
      { name: { $regex: search, $options: "i" } },
      { username: { $regex: search, $options: "i" } },
      ...(Number.isFinite(numericSearch) ? [{ uniqueId: numericSearch }] : []),
    ];
  }

  const [users, total] = await Promise.all([
    User.find(match)
      .select("name username uniqueId image hostAgency")
      .populate("hostAgency", "name agencyCode")
      .sort({ createdAt: -1 })
      .skip((normalizedPage - 1) * normalizedLimit)
      .limit(normalizedLimit)
      .lean(),
    User.countDocuments(match),
  ]);

  const rows = await Promise.all(
    users.map(async (user) => ({
      user,
      ...(await calculateProgress({
        userId: user._id,
        roomType,
        period,
      })),
    }))
  );

  return {
    rows,
    pagination: {
      page: normalizedPage,
      limit: normalizedLimit,
      total,
      pages: Math.ceil(total / normalizedLimit),
    },
  };
};

module.exports = {
  ROOM_TYPES,
  calculateProgress,
  endWorkSession,
  listProgress,
  parsePeriod,
  parseRoomType,
  startWorkSession,
};
