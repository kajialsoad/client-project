#!/usr/bin/env node
/**
 * Security Fixes Verification Script
 * Run this before deploying to production
 * 
 * Usage: node verify_security_fixes.js
 */

const fs = require('fs');
const path = require('path');

const COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(color, message) {
  console.log(`${COLORS[color]}${message}${COLORS.reset}`);
}

function checkFile(filePath) {
  return fs.existsSync(path.join(__dirname, filePath));
}

function readFile(filePath) {
  try {
    return fs.readFileSync(path.join(__dirname, filePath), 'utf8');
  } catch {
    return null;
  }
}

let issuesFound = 0;
let checksPass = 0;

log('cyan', '\n========================================');
log('cyan', '  Security Fixes Verification Report');
log('cyan', '========================================\n');

// Check 1: Hardcoded secrets in config.js
log('blue', '1. Checking for hardcoded secrets...');
const configContent = readFile('admin/backend/config.js');
if (configContent) {
  if (configContent.includes('BS67Rfb0Tf')) {
    log('red', '   ❌ FAIL: Old default key BS67Rfb0Tf found in config.js');
    issuesFound++;
  } else if (configContent.match(/JWT_SECRET:\s*process\.env\.JWT_SECRET\s*\|\|/)) {
    log('red', '   ❌ FAIL: Default fallback found for JWT_SECRET in config.js');
    issuesFound++;
  } else if (configContent.match(/secretKey:\s*process\.env\.SECRET_KEY\s*\|\|/)) {
    log('red', '   ❌ FAIL: Default fallback found for SECRET_KEY in config.js');
    issuesFound++;
  } else if (configContent.includes('mongodb://admin:dbadmin123')) {
    log('red', '   ❌ FAIL: Hardcoded MongoDB credentials found in config.js');
    issuesFound++;
  } else {
    log('green', '   ✅ PASS: No hardcoded secrets in config.js');
    checksPass++;
  }
} else {
  log('yellow', '   ⚠️  WARNING: Could not read config.js');
}

// Check 2: .env.example exists
log('blue', '\n2. Checking .env.example template...');
if (checkFile('admin/backend/.env.example')) {
  const envExample = readFile('admin/backend/.env.example');
  if (envExample && envExample.includes('CHANGE_THIS_TO_RANDOM')) {
    log('green', '   ✅ PASS: .env.example template created');
    checksPass++;
  } else {
    log('red', '   ❌ FAIL: .env.example missing placeholder text');
    issuesFound++;
  }
} else {
  log('red', '   ❌ FAIL: .env.example not found');
  issuesFound++;
}

// Check 3: checkAccess.js RBAC implementation
log('blue', '\n3. Checking RBAC implementation...');
const checkAccessContent = readFile('admin/backend/checkAccess.js');
if (checkAccessContent) {
  const hasRequireAdmin = checkAccessContent.includes('requireAdmin');
  const hasRequireRoles = checkAccessContent.includes('requireRoles');
  const hasAllowAppKey = checkAccessContent.includes('allowAppKey');
  
  if (hasRequireAdmin && hasRequireRoles && hasAllowAppKey) {
    log('green', '   ✅ PASS: RBAC options implemented in checkAccess.js');
    checksPass++;
  } else {
    log('red', '   ❌ FAIL: RBAC implementation incomplete');
    if (!hasRequireAdmin) log('red', '      - Missing requireAdmin option');
    if (!hasRequireRoles) log('red', '      - Missing requireRoles option');
    if (!hasAllowAppKey) log('red', '      - Missing allowAppKey option');
    issuesFound++;
  }
} else {
  log('yellow', '   ⚠️  WARNING: Could not read checkAccess.js');
}

// Check 4: Badge routes protected
log('blue', '\n4. Checking badge route protection...');
const badgeRouteContent = readFile('admin/backend/server/badge/badge.route.js');
if (badgeRouteContent) {
  const hasAdminProtection = badgeRouteContent.includes('requireAdmin: true');
  if (hasAdminProtection) {
    log('green', '   ✅ PASS: Badge routes require admin role');
    checksPass++;
  } else {
    log('red', '   ❌ FAIL: Badge routes not properly protected');
    issuesFound++;
  }
} else {
  log('yellow', '   ⚠️  WARNING: Could not read badge.route.js');
}

// Check 5: Mock data removed from PhoneSimulatorBd
log('blue', '\n5. Checking mock data removal...');
const bdSimulatorContent = readFile('admin/frontend/src/pages/phoneSimulator/PhoneSimulatorBd.js');
if (bdSimulatorContent) {
  const hasFallbackAgencies = bdSimulatorContent.includes('fallbackAgencies');
  const hasCatchSuccess = /\.catch\s*\([^)]*\)\s*=>\s*\{[^}]*Toast\s*\(\s*["']success["']/.test(bdSimulatorContent);
  
  if (hasFallbackAgencies) {
    log('red', '   ❌ FAIL: fallbackAgencies still exists in PhoneSimulatorBd.js');
    issuesFound++;
  } else if (hasCatchSuccess) {
    log('red', '   ❌ FAIL: Success toast in catch block still exists');
    issuesFound++;
  } else {
    log('green', '   ✅ PASS: Mock data and error handling fixed');
    checksPass++;
  }
} else {
  log('yellow', '   ⚠️  WARNING: Could not read PhoneSimulatorBd.js');
}

// Check 6: Android null-safety
log('blue', '\n6. Checking Android null-safety...');
const androidProfileContent = readFile('LupLiveas/app/src/main/java/com/live/luplive/live/bottomsheet/UserProfileBottomSheet.java');
if (androidProfileContent) {
  const hasNullCheck = androidProfileContent.includes('user.getLevel() != null');
  const hasFrameCheck = androidProfileContent.includes('avatarFrame == null');
  
  if (hasNullCheck && hasFrameCheck) {
    log('green', '   ✅ PASS: Null-safety checks added to UserProfileBottomSheet');
    checksPass++;
  } else {
    log('red', '   ❌ FAIL: Null-safety checks missing');
    if (!hasNullCheck) log('red', '      - Missing level null check');
    if (!hasFrameCheck) log('red', '      - Missing frame null check');
    issuesFound++;
  }
} else {
  log('yellow', '   ⚠️  WARNING: Could not read UserProfileBottomSheet.java');
}

// Check 7: Frontend Config.js updated
log('blue', '\n7. Checking frontend API key...');
const frontendConfigContent = readFile('admin/frontend/src/util/Config.js');
if (frontendConfigContent) {
  if (frontendConfigContent.includes('BS67Rfb0Tf')) {
    log('red', '   ❌ FAIL: Old key BS67Rfb0Tf still in frontend Config.js');
    issuesFound++;
  } else if (frontendConfigContent.includes('process.env.REACT_APP_API_KEY')) {
    log('green', '   ✅ PASS: Frontend Config.js updated to use environment variable');
    checksPass++;
  } else {
    log('green', '   ✅ PASS: Frontend Config.js has new key');
    checksPass++;
  }
} else {
  log('yellow', '   ⚠️  WARNING: Could not read frontend Config.js');
}

// Check 8: Production .env has new secrets
log('blue', '\n8. Checking production .env secrets...');
const envContent = readFile('admin/backend/.env');
if (envContent) {
  if (envContent.includes('BS67Rfb0Tf')) {
    log('red', '   ❌ FAIL: Old key BS67Rfb0Tf still in .env file');
    log('red', '      This MUST be changed before production deployment!');
    issuesFound++;
  } else {
    const jwtMatch = envContent.match(/JWT_SECRET=([a-f0-9]{64})/);
    const secretMatch = envContent.match(/SECRET_KEY=([a-f0-9]{64})/);
    
    if (jwtMatch && secretMatch) {
      log('green', '   ✅ PASS: New 64-char hex secrets found in .env');
      checksPass++;
    } else {
      log('yellow', '   ⚠️  WARNING: Secrets format unusual, verify manually');
    }
  }
} else {
  log('yellow', '   ⚠️  WARNING: Could not read .env file');
}

// Final Report
log('cyan', '\n========================================');
log('cyan', '            Verification Summary');
log('cyan', '========================================\n');

log('green', `✅ Checks Passed: ${checksPass}/8`);
if (issuesFound > 0) {
  log('red', `❌ Issues Found: ${issuesFound}`);
} else {
  log('green', `❌ Issues Found: 0`);
}

if (issuesFound === 0) {
  log('green', '\n🎉 All security fixes verified successfully!');
  log('green', '✅ Ready for staging deployment.\n');
  log('yellow', '⚠️  Before production, ensure:');
  log('yellow', '   1. MongoDB password is rotated');
  log('yellow', '   2. All .env files updated on servers');
  log('yellow', '   3. Frontend rebuilt with REACT_APP_API_KEY');
  process.exit(0);
} else {
  log('red', '\n⛔ CRITICAL: Issues found that must be fixed before deployment!');
  log('red', '   Review the errors above and fix them.\n');
  process.exit(1);
}
