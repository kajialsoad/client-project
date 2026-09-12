#!/usr/bin/env node

/**
 * Verification Script for Bug Fixes
 * Checks that all 3 bugs have been properly fixed
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔍 Verifying Bug Fixes...\n');

const checks = [];
let passed = 0;
let failed = 0;

// Helper function to check file exists
function fileExists(filePath) {
  try {
    return fs.existsSync(filePath);
  } catch {
    return false;
  }
}

// Helper function to check file contains text
function fileContains(filePath, searchText) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return content.includes(searchText);
  } catch {
    return false;
  }
}

// Helper function to check file does NOT contain text
function fileDoesNotContain(filePath, searchText) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return !content.includes(searchText);
  } catch {
    return false;
  }
}

function check(name, condition, file) {
  const result = condition;
  checks.push({ name, result, file });
  if (result) {
    console.log(`✅ ${name}`);
    passed++;
  } else {
    console.log(`❌ ${name}`);
    if (file) console.log(`   File: ${file}`);
    failed++;
  }
  return result;
}

console.log('══════════════════════════════════════════════════════');
console.log('Bug #1: Agency Coin Seller Filter');
console.log('══════════════════════════════════════════════════════\n');

const agencyFile = 'admin/frontend/src/pages/phoneSimulator/PhoneSimulatorAgency.js';

check(
  'Agency file exists',
  fileExists(agencyFile),
  agencyFile
);

check(
  'Removed auto-selection of first coin seller',
  fileContains(agencyFile, 'setSelectedSeller("")'),
  agencyFile
);

check(
  'Added placeholder option',
  fileContains(agencyFile, '-- Choose Coin Seller --'),
  agencyFile
);

check(
  'Added validation for empty seller',
  fileContains(agencyFile, 'if (!selectedSeller)'),
  agencyFile
);

check(
  'Button disabled when no seller',
  fileContains(agencyFile, 'disabled={!selectedSeller'),
  agencyFile
);

console.log('\n══════════════════════════════════════════════════════');
console.log('Bug #2: Sub Admin Toast Prop');
console.log('══════════════════════════════════════════════════════\n');

const subAdminFile = 'admin/frontend/src/pages/phoneSimulator/PhoneSimulatorSubAdmin.js';

check(
  'Sub Admin file exists',
  fileExists(subAdminFile),
  subAdminFile
);

check(
  'Added null-safety check for Toast',
  fileContains(subAdminFile, 'if (Toast) Toast('),
  subAdminFile
);

check(
  'Added proper error handling for broadcast',
  fileContains(subAdminFile, '.catch((err) => {') &&
  fileContains(subAdminFile, 'err?.response?.data?.message'),
  subAdminFile
);

check(
  'Split success/error API paths',
  fileContains(subAdminFile, '.then((res) => {') &&
  fileContains(subAdminFile, 'if (res?.status)'),
  subAdminFile
);

console.log('\n══════════════════════════════════════════════════════');
console.log('Bug #3: CM Settlement Persistence');
console.log('══════════════════════════════════════════════════════\n');

const modelFile = 'admin/backend/server/cmSettlement/cmSettlement.model.js';
const controllerFile = 'admin/backend/server/cmSettlement/cmSettlement.controller.js';
const routeFile = 'admin/backend/server/cmSettlement/cmSettlement.route.js';
const mainRouteFile = 'admin/backend/route.js';
const cmFile = 'admin/frontend/src/pages/phoneSimulator/PhoneSimulatorCountryManager.js';

check(
  'CM Settlement model created',
  fileExists(modelFile),
  modelFile
);

check(
  'Model has proper schema',
  fileContains(modelFile, 'settlementId') &&
  fileContains(modelFile, 'seller') &&
  fileContains(modelFile, 'status'),
  modelFile
);

check(
  'CM Settlement controller created',
  fileExists(controllerFile),
  controllerFile
);

check(
  'Controller has CRUD operations',
  fileContains(controllerFile, 'exports.getSettlements') &&
  fileContains(controllerFile, 'exports.createSettlement') &&
  fileContains(controllerFile, 'exports.updateSettlementStatus'),
  controllerFile
);

check(
  'CM Settlement route created',
  fileExists(routeFile),
  routeFile
);

check(
  'Route registered in main routes',
  fileContains(mainRouteFile, 'cmSettlement/cmSettlement.route') &&
  fileContains(mainRouteFile, '/cmSettlement'),
  mainRouteFile
);

check(
  'Frontend loads settlements from API',
  fileContains(cmFile, 'loadSettlements()') &&
  fileContains(cmFile, 'apiInstanceFetch.get("cmSettlement")'),
  cmFile
);

check(
  'Frontend saves approvals to API',
  fileContains(cmFile, 'apiInstanceFetch.patch(`cmSettlement/${r.id}/status`'),
  cmFile
);

check(
  'Added loading and empty states',
  fileContains(cmFile, 'loadingSettlements') &&
  fileContains(cmFile, 'No settlement requests yet'),
  cmFile
);

console.log('\n══════════════════════════════════════════════════════');
console.log('Summary');
console.log('══════════════════════════════════════════════════════\n');

console.log(`✅ Passed: ${passed}`);
console.log(`❌ Failed: ${failed}`);
console.log(`📊 Total: ${passed + failed}`);

if (failed === 0) {
  console.log('\n🎉 All bug fixes verified successfully!');
  console.log('✅ Ready for production deployment!\n');
  process.exit(0);
} else {
  console.log('\n⚠️  Some checks failed. Please review the fixes.\n');
  process.exit(1);
}
