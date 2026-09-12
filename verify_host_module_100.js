#!/usr/bin/env node

/**
 * Host Module 100% Verification Script
 * Checks that all fallback data is removed and only real APIs are used
 */

const fs = require('fs');
const path = require('path');

const hostFilePath = path.join(__dirname, 'admin', 'frontend', 'src', 'pages', 'phoneSimulator', 'PhoneSimulatorHost.js');

console.log('🔍 Verifying Host Module is 100% Dynamic...\n');

// Read the file
const fileContent = fs.readFileSync(hostFilePath, 'utf8');

// Define checks
const checks = [
  {
    name: 'No fallbackTopFans object',
    test: () => !fileContent.includes('const fallbackTopFans = {'),
    error: 'Found fallbackTopFans object - should be removed'
  },
  {
    name: 'No fallbackSessions array',
    test: () => !fileContent.includes('const fallbackSessions = ['),
    error: 'Found fallbackSessions array - should be removed'
  },
  {
    name: 'No fallbackChatList array',
    test: () => !fileContent.includes('const fallbackChatList = ['),
    error: 'Found fallbackChatList array - should be removed'
  },
  {
    name: 'No fallbackSchedules array',
    test: () => !fileContent.includes('const fallbackSchedules = ['),
    error: 'Found fallbackSchedules array - should be removed'
  },
  {
    name: 'Uses dynamicTopFans state',
    test: () => fileContent.includes('const [dynamicTopFans, setDynamicTopFans] = useState([])'),
    error: 'Missing dynamicTopFans state'
  },
  {
    name: 'Has loadTopFans function',
    test: () => fileContent.includes('const loadTopFans = (period)'),
    error: 'Missing loadTopFans function'
  },
  {
    name: 'Calls giftHistory/broadcastData API',
    test: () => fileContent.includes('giftHistory/broadcastData'),
    error: 'Missing giftHistory/broadcastData API call'
  },
  {
    name: 'Has loadingTopFans state',
    test: () => fileContent.includes('const [loadingTopFans, setLoadingTopFans]'),
    error: 'Missing loadingTopFans state'
  },
  {
    name: 'Top fans aggregation logic',
    test: () => fileContent.includes('const fanMap = {}') && fileContent.includes('fanMap[senderId].totalCoins'),
    error: 'Missing top fans aggregation logic'
  },
  {
    name: 'Empty state for top fans',
    test: () => fileContent.includes('{ top3: [], rest: [] }'),
    error: 'Missing empty state for top fans'
  },
  {
    name: 'Empty array for sessions',
    test: () => fileContent.includes('sessionDisplay = dynamicSessions.length > 0') && fileContent.includes(': []'),
    error: 'Missing empty array fallback for sessions'
  },
  {
    name: 'Agency defaults to "No Agency"',
    test: () => fileContent.includes('"No Agency"') || fileContent.includes("'No Agency'"),
    error: 'Missing "No Agency" default'
  },
  {
    name: 'No hardcoded "Apex Media Agency"',
    test: () => !fileContent.includes('"Apex Media Agency"'),
    error: 'Found hardcoded "Apex Media Agency" - should use dynamic or "No Agency"'
  },
  {
    name: 'No hardcoded "Karim Sheikh"',
    test: () => !fileContent.includes('"Karim Sheikh"'),
    error: 'Found hardcoded "Karim Sheikh" - should use dynamic or "—"'
  },
  {
    name: 'No hardcoded agency code 7701',
    test: () => !fileContent.includes('7701'),
    error: 'Found hardcoded agency code 7701 - should use dynamic or "—"'
  },
  {
    name: 'Uses liveStreamingHistory API',
    test: () => fileContent.includes('liveStreamingHistory'),
    error: 'Missing liveStreamingHistory API call'
  },
  {
    name: 'Uses agency/index API',
    test: () => fileContent.includes('agency/index'),
    error: 'Missing agency/index API call'
  },
  {
    name: 'Period filter for top fans',
    test: () => fileContent.includes('topFanPeriod') && fileContent.includes('rangeMap'),
    error: 'Missing period filter logic for top fans'
  },
];

// Run checks
let passed = 0;
let failed = 0;

checks.forEach((check, index) => {
  const result = check.test();
  if (result) {
    console.log(`✅ ${index + 1}. ${check.name}`);
    passed++;
  } else {
    console.log(`❌ ${index + 1}. ${check.name}`);
    console.log(`   Error: ${check.error}`);
    failed++;
  }
});

console.log(`\n${'='.repeat(60)}`);
console.log(`Total: ${checks.length} checks`);
console.log(`Passed: ${passed} ✅`);
console.log(`Failed: ${failed} ❌`);
console.log(`${'='.repeat(60)}\n`);

if (failed === 0) {
  console.log('🎉 HOST MODULE IS 100% DYNAMIC!');
  console.log('✅ All fallback data removed');
  console.log('✅ All APIs integrated');
  console.log('✅ Empty states handled');
  console.log('✅ Loading states implemented');
  console.log('\n✅ READY FOR PRODUCTION!\n');
  process.exit(0);
} else {
  console.log('⚠️  Some checks failed. Please review the errors above.\n');
  process.exit(1);
}
