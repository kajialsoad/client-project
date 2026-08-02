const User = require("../server/user/user.model");

/**
 * Build a Mongo query that finds a user whether `uniqueId` was stored as a
 * Number or a String (legacy / imported accounts). Short IDs like 12 / 98 must
 * match the same way as long IDs like 10125369.
 */
function uniqueIdQuery(raw) {
  const text = String(raw ?? "").trim();
  if (!text) return null;

  const variants = new Set([text]);
  const num = Number(text);
  if (Number.isFinite(num) && !Number.isNaN(num)) {
    variants.add(num);
    variants.add(String(num)); // strips leading zeros: "012" -> "12"
  }

  return { $or: [...variants].map((value) => ({ uniqueId: value })) };
}

/**
 * Find an app user by the readable User ID typed in Admin / Phone panels.
 * @param {string|number} raw
 * @param {string} [select]
 * @param {{ lean?: boolean }} [options]
 */
async function findUserByUniqueId(raw, select, options = {}) {
  const queryFilter = uniqueIdQuery(raw);
  if (!queryFilter) return null;

  let query = User.findOne(queryFilter);
  if (select) query = query.select(select);
  if (options.lean) query = query.lean();
  return query;
}

module.exports = {
  uniqueIdQuery,
  findUserByUniqueId,
};
