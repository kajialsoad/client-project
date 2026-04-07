const AuditHistory = require("./auditHistory.model");

// GET /auditHistory/all
exports.index = async (req, res) => {
  try {
    const { module, action, search, fromDate, toDate, page = 1, limit = 200 } = req.query;

    const filter = {};

    if (module) filter.module = module;
    if (action) filter.action = action;

    if (fromDate || toDate) {
      filter.createdAt = {};
      if (fromDate) filter.createdAt.$gte = new Date(fromDate);
      if (toDate) {
        const to = new Date(toDate);
        to.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = to;
      }
    }

    if (search) {
      const regex = new RegExp(search, "i");
      filter.$or = [
        { "user.name": regex },
        { "user.email": regex },
        { route: regex },
        { module: regex },
      ];
    }

    const logs = await AuditHistory.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .lean();

    const total = await AuditHistory.countDocuments(filter);

    return res.status(200).json({ status: true, logs, total });
  } catch (error) {
    console.error("auditHistory.index error:", error);
    return res.status(500).json({ status: false, error: error.message });
  }
};

// GET /auditHistory/modules  — returns distinct module names for dropdown
exports.getModules = async (req, res) => {
  try {
    const modules = await AuditHistory.distinct("module");
    return res.status(200).json({ status: true, modules: modules.sort() });
  } catch (error) {
    return res.status(500).json({ status: false, error: error.message });
  }
};
