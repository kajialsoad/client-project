const { deployFrontends } = require('./lib/frontend_deploy');

console.log('=== Deploy Admin Frontend Only ===\n');

deployFrontends({ targets: ['Admin'] }).catch((error) => {
  console.error('\n❌ Admin frontend deploy failed:', error.message);
  process.exitCode = 1;
});
