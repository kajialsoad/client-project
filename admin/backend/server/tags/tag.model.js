const mongoose = require("mongoose");
const config   = require("../../config");

/* ─────────────────────────────────────────────────────────────
   Tag schema
   ──────────────────────────────────────────────────────────── */
const tagSchema = new mongoose.Schema(
  {
    name : {
      type    : String,
      trim    : true,
      required: true,
      unique  : true,
    },

    image: {
      type   : String,
      default: `${config.baseURL}storage/tags/default.png`,
    },

    description: { type: String, default: "" },
  },
  {
    timestamps : true,
    versionKey : false,
  }
);

/* indexes */
tagSchema.index({ name: 1 });
tagSchema.index({ description: "text" });

/* ─────────────────────────────────────────────────────────────
   CASCADE DELETE FROM USER
   ──────────────────────────────────────────────────────────── */
tagSchema.post("findOneAndDelete", async function (doc) {
  if (!doc) return;

  const User = require("../user/user.model");
  await User.updateMany({}, { $pull: { tags: { tag: doc._id } } });
});

module.exports = mongoose.model("Tag", tagSchema);
