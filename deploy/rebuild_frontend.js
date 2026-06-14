const { deployFrontends } = require('./lib/frontend_deploy');

console.log('=== Rebuild Admin Frontend on Server Path ===\n');
console.log('Uses latest git pull -> local build -> upload. Do not edit files directly on VPS.\n');

deployFrontends({ targets: ['Admin'], syncBackend: true }).catch((error) => {
  console.error('\n❌ Rebuild failed:', error.message);
  process.exitCode = 1;
});
