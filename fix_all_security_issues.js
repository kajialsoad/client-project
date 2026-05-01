/**
 * Fix All Security Issues Script
 * This script will automatically fix all unprotected endpoints
 */

const fs = require('fs');
const path = require('path');

console.log('🔒 FIXING ALL SECURITY ISSUES...\n');

// Files to fix
const filesToFix = [
  {
    file: 'admin/backend/server/user/user.route.js',
    fixes: [
      {
        find: 'router.post("/online", UserController.userIsOnline);',
        replace: 'router.post("/online", checkAccessWithKey(), UserController.userIsOnline);',
        description: 'Add authentication to /user/online endpoint'
      },
      {
        find: 'router.get("/getUserTags", UserController.getUserTags);',
        replace: 'router.get("/getUserTags", checkAccessWithKey(), UserController.getUserTags);',
        description: 'Add authentication to /user/getUserTags endpoint'
      },
      {
        find: 'router.get("/games", UserController.getExternalGames);',
        replace: 'router.get("/games", checkAccessWithKey(), UserController.getExternalGames);',
        description: 'Add authentication to /user/games endpoint'
      },
      {
        find: 'router.post("/user-integration", UserController.userIntegration);',
        replace: 'router.post("/user-integration", checkAccessWithKey(), UserController.userIntegration);',
        description: 'Add authentication to /user/user-integration endpoint'
      },
      {
        find: 'router.post("/external-game/verify", UserController.externalGameVerify);',
        replace: 'router.post("/external-game/verify", checkAccessWithKey(), UserController.externalGameVerify);',
        description: 'Add authentication to /user/external-game/verify endpoint'
      },
      {
        find: 'router.post("/external-game/wallet", UserController.externalGameWallet);',
        replace: 'router.post("/external-game/wallet", checkAccessWithKey(), UserController.externalGameWallet);',
        description: 'Add authentication to /user/external-game/wallet endpoint'
      },
      {
        find: 'router.get("/external-game/history", UserController.externalGameHistory);',
        replace: 'router.get("/external-game/history", checkAccessWithKey(), UserController.externalGameHistory);',
        description: 'Add authentication to /user/external-game/history endpoint'
      }
    ]
  },
  {
    file: 'admin/backend/server/vipPlan/vipPlan.route.js',
    fixes: [
      {
        find: 'router.post("/purchase/stripe", VIPPlanController.payStripe);',
        replace: 'router.post("/purchase/stripe", checkAccessWithKey(), VIPPlanController.payStripe);',
        description: 'Add authentication to /vipPlan/purchase/stripe endpoint'
      },
      {
        find: 'router.post("/purchase/googlePlay", VIPPlanController.payGooglePlay);',
        replace: 'router.post("/purchase/googlePlay", checkAccessWithKey(), VIPPlanController.payGooglePlay);',
        description: 'Add authentication to /vipPlan/purchase/googlePlay endpoint'
      }
    ]
  }
];

let totalFixes = 0;
let successfulFixes = 0;
let failedFixes = 0;

// Process each file
filesToFix.forEach(({ file, fixes }) => {
  console.log(`📝 Processing: ${file}`);
  
  const filePath = path.join(__dirname, file);
  
  // Check if file exists
  if (!fs.existsSync(filePath)) {
    console.log(`   ❌ File not found: ${file}\n`);
    return;
  }
  
  // Read file content
  let content = fs.readFileSync(filePath, 'utf8');
  let fileModified = false;
  
  // Apply each fix
  fixes.forEach(({ find, replace, description }) => {
    totalFixes++;
    
    if (content.includes(find)) {
      content = content.replace(find, replace);
      console.log(`   ✅ ${description}`);
      successfulFixes++;
      fileModified = true;
    } else if (content.includes(replace)) {
      console.log(`   ℹ️  Already fixed: ${description}`);
      successfulFixes++;
    } else {
      console.log(`   ⚠️  Not found: ${description}`);
      failedFixes++;
    }
  });
  
  // Write back to file if modified
  if (fileModified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`   💾 File saved\n`);
  } else {
    console.log(`   ℹ️  No changes needed\n`);
  }
});

// Summary
console.log('═══════════════════════════════════════════════════════════');
console.log('📊 SECURITY FIX SUMMARY');
console.log('═══════════════════════════════════════════════════════════');
console.log(`Total fixes attempted: ${totalFixes}`);
console.log(`Successful fixes: ${successfulFixes}`);
console.log(`Failed fixes: ${failedFixes}`);
console.log('═══════════════════════════════════════════════════════════\n');

if (successfulFixes === totalFixes) {
  console.log('✅ ALL SECURITY ISSUES FIXED!\n');
  console.log('Next steps:');
  console.log('1. Review the changes');
  console.log('2. Test the endpoints');
  console.log('3. Commit and deploy');
  console.log('4. Monitor for issues\n');
} else if (failedFixes > 0) {
  console.log('⚠️  SOME FIXES FAILED!\n');
  console.log('Please review the failed fixes manually.\n');
} else {
  console.log('ℹ️  All endpoints were already protected.\n');
}

console.log('📝 Additional recommendations:');
console.log('1. Change database password');
console.log('2. Implement rate limiting');
console.log('3. Add input validation');
console.log('4. Implement audit logging');
console.log('5. Add maximum transaction limits\n');

console.log('✅ Script completed!');
