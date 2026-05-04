const { execSync } = require('child_process');

console.log('=== Fixing Agency Frontend on Production Server ===\n');

const commands = [
    'cd /var/www/Lup/agency/frontend',
    'echo "Step 1: Cleaning dependencies..."',
    'rm -rf node_modules package-lock.json',
    'echo "Step 2: Installing dependencies..."',
    'npm install',
    'echo "Step 3: Building frontend..."',
    'npm run build',
    'echo "Step 4: Copying to backend..."',
    'cd /var/www/Lup/agency/backend',
    'rm -rf public/*',
    'cp -r ../frontend/build/* public/',
    'echo "Step 5: Restarting agency..."',
    'pm2 restart agency',
    'echo "=== Done ==="'
];

const sshCommand = `ssh root@admin.luplive.com "${commands.join(' && ')}"`;

try {
    console.log('Connecting to production server...\n');
    execSync(sshCommand, { stdio: 'inherit' });
    console.log('\n✅ Agency Frontend fixed successfully!');
    console.log('Agency Center should now work properly with API routing.');
} catch (error) {
    console.error('\n❌ Error:', error.message);
    console.log('\nPlease run these commands manually on production server:');
    commands.forEach(cmd => console.log('  ' + cmd));
}