const Staff = require("./staff.model");
const AccessRole = require("../accessRole/accessRole.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("../../config");
const dayjs = require("dayjs");

// ── GET ALL STAFF ──────────────────────────────────────────────
exports.getAll = async (req, res) => {
  try {
    const { search } = req.query;
    const query = {};
    if (search && search.trim()) {
      query.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const staffList = await Staff.find(query)
      .populate("role", "name isActive")
      .sort({ createdAt: -1 });

    const formatted = staffList.map((s, i) => ({
      id: s._id,
      name: s.name,
      email: s.email,
      role: s.role ? s.role.name : "N/A",
      roleId: s.role ? s.role._id : null,
      isActive: s.isActive,
      created: dayjs(s.createdAt).format("DD MMM, YYYY"),
      updated: dayjs(s.updatedAt).format("DD MMM, YYYY"),
    }));

    return res.status(200).json({ status: true, staff: formatted });
  } catch (error) {
    console.error("getAll staff error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── CREATE STAFF ───────────────────────────────────────────────
exports.create = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ status: false, message: "Name, email, password and role are required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ status: false, message: "Invalid email format" });
    }

    // Check email uniqueness
    const exists = await Staff.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(400).json({ status: false, message: "Email already exists" });
    }

    // Validate role exists and is active
    const accessRole = await AccessRole.findById(role);
    if (!accessRole) {
      return res.status(400).json({ status: false, message: "Selected role does not exist" });
    }
    if (!accessRole.isActive) {
      return res.status(400).json({ status: false, message: "Selected role is inactive" });
    }

    const staff = new Staff({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role,
      isActive: true,
    });

    await staff.save();

    return res.status(200).json({
      status: true,
      message: "Staff created successfully!",
      staff: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: accessRole.name,
        roleId: accessRole._id,
        isActive: staff.isActive,
        created: dayjs(staff.createdAt).format("DD MMM, YYYY"),
        updated: dayjs(staff.updatedAt).format("DD MMM, YYYY"),
      },
    });
  } catch (error) {
    console.error("create staff error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── UPDATE STAFF ───────────────────────────────────────────────
exports.update = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ status: false, message: "Staff not found" });

    // Check email uniqueness (excluding self)
    if (email && email.toLowerCase().trim() !== staff.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ status: false, message: "Invalid email format" });
      }
      const exists = await Staff.findOne({ email: email.toLowerCase().trim() });
      if (exists) {
        return res.status(400).json({ status: false, message: "Email already exists" });
      }
    }

    // Validate role if provided
    if (role) {
      const accessRole = await AccessRole.findById(role);
      if (!accessRole) {
        return res.status(400).json({ status: false, message: "Selected role does not exist" });
      }
      staff.role = role;
    }

    if (name) staff.name = name.trim();
    if (email) staff.email = email.toLowerCase().trim();

    // Only update password if provided (triggers pre-save hash)
    if (password && password.trim()) {
      staff.password = password.trim();
      staff.passwordChangedAt = new Date(Date.now() - 1000);
      staff.markModified("password");
    } else {
      // Skip hashing if password not changed
      staff.$locals = { skipPasswordHash: true };
    }

    await staff.save();

    const populated = await Staff.findById(staff._id).populate("role", "name");

    return res.status(200).json({
      status: true,
      message: "Staff updated successfully!",
      staff: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: populated.role ? populated.role.name : "N/A",
        roleId: populated.role ? populated.role._id : null,
        isActive: staff.isActive,
        created: dayjs(staff.createdAt).format("DD MMM, YYYY"),
        updated: dayjs(staff.updatedAt).format("DD MMM, YYYY"),
      },
    });
  } catch (error) {
    console.error("update staff error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── TOGGLE STATUS ──────────────────────────────────────────────
exports.toggleStatus = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ status: false, message: "Staff not found" });

    staff.isActive = !staff.isActive;
    await staff.save();

    return res.status(200).json({
      status: true,
      message: `Staff ${staff.isActive ? "activated" : "deactivated"} successfully`,
      isActive: staff.isActive,
    });
  } catch (error) {
    console.error("toggleStatus staff error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── DELETE STAFF ───────────────────────────────────────────────
exports.deleteStaff = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ status: false, message: "Staff not found" });

    await Staff.findByIdAndDelete(req.params.id);

    return res.status(200).json({ status: true, message: "Staff deleted successfully" });
  } catch (error) {
    console.error("delete staff error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── STAFF LOGIN (Completely separate from Admin login) ─────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ status: false, message: "Email and password are required" });
    }

    const staff = await Staff.findOne({ email: email.toLowerCase().trim() }).populate("role");

    if (!staff) {
      return res.status(200).json({ status: false, message: "Email not found" });
    }

    if (!staff.isActive) {
      return res.status(200).json({ status: false, message: "Your account has been deactivated. Contact admin." });
    }

    if (!staff.role || !staff.role.isActive) {
      return res.status(200).json({ status: false, message: "Your assigned role is inactive. Contact admin." });
    }

    const isMatch = await bcrypt.compare(password, staff.password);
    if (!isMatch) {
      return res.status(200).json({ status: false, message: "Incorrect password" });
    }

    // Build permissions object from role
    const permissions = staff.role.permissions ? Object.fromEntries(staff.role.permissions) : {};

    const payload = {
      _id: staff._id,
      name: staff.name,
      email: staff.email,
      type: "staff",
      role: staff.role.name,
      roleId: staff.role._id,
      permissions,
    };

    const token = jwt.sign(payload, config.JWT_SECRET, { expiresIn: "30d" });


    return res.status(200).json({
      status: true,
      message: "Login successful!",
      token,
      staff: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role.name,
        permissions,
      },
    });
  } catch (error) {
    console.error("staff login error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};

// ── GET STAFF PROFILE (Real-time RBAC sync) ────────────────────
exports.getProfile = async (req, res) => {
  try {
    // req.staff is populated by StaffMiddleware
    const staff = await Staff.findById(req.staff._id).populate("role");
    
    if (!staff || !staff.isActive) {
      return res.status(200).json({ status: false, message: "Staff account is inactive" });
    }
    
    if (!staff.role || !staff.role.isActive) {
      return res.status(200).json({ status: false, message: "Assigned role is inactive" });
    }

    const permissions = staff.role.permissions ? Object.fromEntries(staff.role.permissions) : {};

    return res.status(200).json({
      status: true,
      staff: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role.name,
        permissions,
      }
    });
  } catch (error) {
    console.error("staff profile error:", error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};
