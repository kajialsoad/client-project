const { deployFrontends } = require('./lib/frontend_deploy');

const args = process.argv.slice(2);
const targets = args.length > 0 ? args : undefined;

console.log('=== Deploy Frontends (latest pull -> build -> upload) ===\n');

deployFrontends({ targets }).catch((error) => {
  console.error('\n❌ Frontend deploy failed:', error.message);
  process.exitCode = 1;
});
