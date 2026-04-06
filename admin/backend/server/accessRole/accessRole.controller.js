const AccessRole = require("./accessRole.model");
const Staff = require("../staff/staff.model");
const dayjs = require("dayjs");

// ── GET ALL ROLES ──────────────────────────────────────────────
exports.getAll = async (req, res) => {
  try {
    const { search } = req.query;
    const query = {};
    if (search && search.trim()) {
      query.name = { $regex: search.trim(), $options: "i" };
    }

    const roles = await AccessRole.find(query).sort({ createdAt: -1 });

    const formatted = roles.map((r, i) => ({
      id: r._id,
      name: r.name,
      isActive: r.isActive,
      permissions: r.permissions ? Object.fromEntries(r.permissions) : {},
      created: dayjs(r.createdAt).format("DD MMM, YYYY"),
      updated: dayjs(r.updatedAt).format("DD MMM, YYYY"),
    }));

    return res.status(200).json({ status: true, roles: formatted });
  } catch (error) {
    console.error("getAll roles error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── GET SINGLE ROLE BY ID ──────────────────────────────────────
exports.getById = async (req, res) => {
  try {
    const role = await AccessRole.findById(req.params.id);
    if (!role) return res.status(404).json({ status: false, message: "Role not found" });

    return res.status(200).json({
      status: true,
      role: {
        id: role._id,
        name: role.name,
        isActive: role.isActive,
        permissions: role.permissions ? Object.fromEntries(role.permissions) : {},
        created: dayjs(role.createdAt).format("DD MMM, YYYY"),
        updated: dayjs(role.updatedAt).format("DD MMM, YYYY"),
      },
    });
  } catch (error) {
    console.error("getById role error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── CREATE ROLE ────────────────────────────────────────────────
exports.create = async (req, res) => {
  try {
    const { name, permissions } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ status: false, message: "Role name must be at least 2 characters" });
    }

    const exists = await AccessRole.findOne({ name: name.trim() });
    if (exists) {
      return res.status(400).json({ status: false, message: "Role name already exists" });
    }

    const role = new AccessRole({
      name: name.trim(),
      permissions: permissions || {},
    });

    await role.save();

    return res.status(200).json({
      status: true,
      message: "Role created successfully!",
      role: {
        id: role._id,
        name: role.name,
        isActive: role.isActive,
        permissions: role.permissions ? Object.fromEntries(role.permissions) : {},
        created: dayjs(role.createdAt).format("DD MMM, YYYY"),
        updated: dayjs(role.updatedAt).format("DD MMM, YYYY"),
      },
    });
  } catch (error) {
    console.error("create role error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── UPDATE ROLE ────────────────────────────────────────────────
exports.update = async (req, res) => {
  try {
    const { name, permissions } = req.body;
    const role = await AccessRole.findById(req.params.id);
    if (!role) return res.status(404).json({ status: false, message: "Role not found" });

    if (name && name.trim().length < 2) {
      return res.status(400).json({ status: false, message: "Role name must be at least 2 characters" });
    }

    // check duplicate name (excluding self)
    if (name && name.trim() !== role.name) {
      const exists = await AccessRole.findOne({ name: name.trim() });
      if (exists) {
        return res.status(400).json({ status: false, message: "Role name already exists" });
      }
    }

    role.name = name ? name.trim() : role.name;
    if (permissions) role.permissions = permissions;

    await role.save();

    return res.status(200).json({
      status: true,
      message: "Role updated successfully!",
      role: {
        id: role._id,
        name: role.name,
        isActive: role.isActive,
        permissions: role.permissions ? Object.fromEntries(role.permissions) : {},
        created: dayjs(role.createdAt).format("DD MMM, YYYY"),
        updated: dayjs(role.updatedAt).format("DD MMM, YYYY"),
      },
    });
  } catch (error) {
    console.error("update role error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── TOGGLE STATUS ──────────────────────────────────────────────
exports.toggleStatus = async (req, res) => {
  try {
    const role = await AccessRole.findById(req.params.id);
    if (!role) return res.status(404).json({ status: false, message: "Role not found" });

    role.isActive = !role.isActive;
    await role.save();

    return res.status(200).json({
      status: true,
      message: `Role ${role.isActive ? "activated" : "deactivated"} successfully`,
      isActive: role.isActive,
    });
  } catch (error) {
    console.error("toggleStatus role error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── DELETE ROLE ────────────────────────────────────────────────
exports.deleteRole = async (req, res) => {
  try {
    const role = await AccessRole.findById(req.params.id);
    if (!role) return res.status(404).json({ status: false, message: "Role not found" });

    // Safety check: block delete if staff are assigned to this role
    const staffCount = await Staff.countDocuments({ role: req.params.id });
    if (staffCount > 0) {
      return res.status(400).json({
        status: false,
        message: `Cannot delete role. ${staffCount} staff member(s) are assigned to this role. Please reassign them first.`,
      });
    }

    await AccessRole.findByIdAndDelete(req.params.id);

    return res.status(200).json({ status: true, message: "Role deleted successfully" });
  } catch (error) {
    console.error("delete role error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};
