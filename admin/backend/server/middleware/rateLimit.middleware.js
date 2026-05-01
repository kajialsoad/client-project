const rateLimit = require("express-rate-limit");

exports.authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,                  // max 15 login attempts per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: false, message: "Too many login attempts. Please try again after 15 minutes." },
  skip: (req) => process.env.NODE_ENV === "development", // skip in dev
});
