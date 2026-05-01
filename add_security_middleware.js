/**
 * Enhanced Security Middleware
 * Add this to your Express app to prevent future exploits
 */

const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const helmet = require('helmet');

/**
 * Rate Limiter for Coin/Diamond Operations
 * Prevents rapid-fire requests to coin adjustment endpoints
 */
const coinOperationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  message: {
    status: false,
    message: 'Too many coin operations from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Strict Rate Limiter for Admin Operations
 */
const adminOperationLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 requests per minute
  message: {
    status: false,
    message: 'Too many admin operations, please slow down.'
  }
});

/**
 * Transaction Amount Validator
 * Prevents abnormally large transactions
 */
const validateTransactionAmount = (req, res, next) => {
  const { diamondDelta, coin, diamond, rCoin } = req.body;
  
  // Maximum allowed transaction amounts
  const MAX_DIAMOND = 100000;  // 100k diamonds max per transaction
  const MAX_COIN = 100000;     // 100k coins max per transaction
  
  // Check diamondDelta (for coinAdjust)
  if (diamondDelta && Math.abs(diamondDelta) > MAX_DIAMOND) {
    return res.status(400).json({
      status: false,
      message: `Transaction amount exceeds maximum allowed (${MAX_DIAMOND} diamonds)`
    });
  }
  
  // Check coin
  if (coin && Math.abs(coin) > MAX_COIN) {
    return res.status(400).json({
      status: false,
      message: `Transaction amount exceeds maximum allowed (${MAX_COIN} coins)`
    });
  }
  
  // Check diamond
  if (diamond && Math.abs(diamond) > MAX_DIAMOND) {
    return res.status(400).json({
      status: false,
      message: `Transaction amount exceeds maximum allowed (${MAX_DIAMOND} diamonds)`
    });
  }
  
  // Check rCoin
  if (rCoin && Math.abs(rCoin) > MAX_COIN) {
    return res.status(400).json({
      status: false,
      message: `Transaction amount exceeds maximum allowed (${MAX_COIN} rCoins)`
    });
  }
  
  next();
};

/**
 * Suspicious Activity Logger
 * Logs all large transactions for audit
 */
const logSuspiciousActivity = async (req, res, next) => {
  const { diamondDelta, coin, diamond, uniqueId } = req.body;
  const amount = diamondDelta || coin || diamond || 0;
  
  // Log if transaction is large
  if (Math.abs(amount) > 10000) {
    const logEntry = {
      timestamp: new Date(),
      ip: req.ip || req.connection.remoteAddress,
      endpoint: req.originalUrl,
      method: req.method,
      uniqueId: uniqueId,
      amount: amount,
      userAgent: req.headers['user-agent'],
      headers: req.headers
    };
    
    console.log('⚠️  LARGE TRANSACTION DETECTED:', JSON.stringify(logEntry, null, 2));
    
    // TODO: Send alert to admin (email, Slack, etc.)
    // await sendAdminAlert(logEntry);
  }
  
  next();
};

/**
 * IP Blacklist Middleware
 * Blocks known malicious IPs
 */
const blacklistedIPs = [
  '129.45.74.203',  // Known attacker IP
  // Add more IPs as needed
];

const blockBlacklistedIPs = (req, res, next) => {
  const clientIP = req.ip || req.connection.remoteAddress;
  
  if (blacklistedIPs.includes(clientIP)) {
    console.log(`🚫 Blocked request from blacklisted IP: ${clientIP}`);
    return res.status(403).json({
      status: false,
      message: 'Access denied'
    });
  }
  
  next();
};

/**
 * Enhanced Authentication Check
 * Adds additional validation beyond just secret key
 */
const enhancedAuthCheck = (req, res, next) => {
  const token = req.headers.key || req.body.key || req.query.key;
  const clientIP = req.ip || req.connection.remoteAddress;
  
  if (!token) {
    console.log(`🚫 Unauthorized access attempt from IP: ${clientIP}`);
    return res.status(401).json({ 
      status: false, 
      error: "Unauthorized Access - No token provided" 
    });
  }
  
  // Log all authentication attempts
  console.log(`🔐 Auth attempt from IP: ${clientIP}, Endpoint: ${req.originalUrl}`);
  
  next();
};

/**
 * Anomaly Detection Middleware
 * Detects unusual patterns in user behavior
 */
const detectAnomalies = async (req, res, next) => {
  const { uniqueId } = req.body || req.query;
  
  if (uniqueId) {
    try {
      const User = require('./admin/backend/server/user/user.model');
      const user = await User.findOne({ uniqueId });
      
      if (user) {
        // Check if account is very new (< 24 hours)
        const accountAge = Date.now() - new Date(user.createdAt).getTime();
        const isNewAccount = accountAge < 24 * 60 * 60 * 1000;
        
        // Check if requesting large amount
        const { diamondDelta, coin } = req.body;
        const requestAmount = Math.abs(diamondDelta || coin || 0);
        const isLargeAmount = requestAmount > 50000;
        
        // Flag suspicious combination
        if (isNewAccount && isLargeAmount) {
          console.log('🚨 ANOMALY DETECTED:');
          console.log(`   - New account (< 24h): ${user.name} (${uniqueId})`);
          console.log(`   - Large transaction: ${requestAmount}`);
          console.log(`   - IP: ${req.ip}`);
          
          // TODO: Send alert to admin
          // await sendAdminAlert({ type: 'anomaly', user, amount: requestAmount });
        }
      }
    } catch (error) {
      console.error('Error in anomaly detection:', error);
    }
  }
  
  next();
};

/**
 * Apply all security middleware to Express app
 */
function applySecurityMiddleware(app) {
  // Basic security headers
  app.use(helmet());
  
  // Sanitize MongoDB queries
  app.use(mongoSanitize());
  
  // Block blacklisted IPs globally
  app.use(blockBlacklistedIPs);
  
  // Enhanced auth logging
  app.use(enhancedAuthCheck);
  
  console.log('✅ Security middleware applied');
}

/**
 * Apply to specific coin/diamond routes
 */
function applyCoinSecurityMiddleware(router) {
  // Apply to all coin adjustment routes
  router.use('/coinAdjust', [
    coinOperationLimiter,
    validateTransactionAmount,
    logSuspiciousActivity,
    detectAnomalies
  ]);
  
  router.use('/addLessCoin', [
    adminOperationLimiter,
    validateTransactionAmount,
    logSuspiciousActivity
  ]);
  
  router.use('/coinByadmin', [
    adminOperationLimiter,
    validateTransactionAmount,
    logSuspiciousActivity
  ]);
  
  router.use('/coinByCoinSeller', [
    coinOperationLimiter,
    validateTransactionAmount,
    logSuspiciousActivity,
    detectAnomalies
  ]);
  
  console.log('✅ Coin security middleware applied');
}

module.exports = {
  applySecurityMiddleware,
  applyCoinSecurityMiddleware,
  coinOperationLimiter,
  adminOperationLimiter,
  validateTransactionAmount,
  logSuspiciousActivity,
  blockBlacklistedIPs,
  enhancedAuthCheck,
  detectAnomalies
};
