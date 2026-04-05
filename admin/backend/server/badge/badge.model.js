const mongoose = require("mongoose");
const config   = require("../../config");

/* ─────────────────────────────────────────────────────────────
   Badge schema
   ──────────────────────────────────────────────────────────── */
const badgeSchema = new mongoose.Schema(
  {
    name : {
      type    : String,
      trim    : true,
      required: true,
      unique  : true,
    },

    /* absolute URL of the PNG / JPG stored in /storage/badges/…   */
    image: {
      type   : String,
      default: `${config.baseURL}storage/badges/default.png`,
    },

    /** short marketing text shown to users */
    description: { type: String, default: "" },
  },
  {
    timestamps : true,
    versionKey : false,
  }
);

/* indexes ---------------------------------------------------- */
badgeSchema.index({ name: 1 });
badgeSchema.index({ description: "text" });

/* ─────────────────────────────────────────────────────────────
   CASCADE-DELETE
   When a badge document is deleted, remove its reference from
   every user’s  badges[]  array so no orphan remains.
   ──────────────────────────────────────────────────────────── */
badgeSchema.post("findOneAndDelete", async function (doc) {
  if (!doc) return;                            // nothing was deleted

  // We require here to avoid circular-dependency problems
  const User = require("../user/user.model");

  await User.updateMany(
    {},
    { $pull: { badges: { badge: doc._id } } }   // remove from every user
  );
});

module.exports = mongoose.model("Badge", badgeSchema);
