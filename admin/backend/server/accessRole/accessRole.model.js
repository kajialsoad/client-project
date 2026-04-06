const mongoose = require("mongoose");

const accessRoleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // permissions stored as: { "admin/banner": { List: true, Create: true, Edit: true, Delete: false }, ... }
    permissions: {
      type: Map,
      of: new mongoose.Schema(
        {
          List: { type: Boolean, default: false },
          Create: { type: Boolean, default: false },
          Edit: { type: Boolean, default: false },
          Delete: { type: Boolean, default: false },
        },
        { _id: false }
      ),
      default: {},
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("AccessRole", accessRoleSchema);
