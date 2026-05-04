const { execSync } = require('child_process');
const path = require('path');

console.log('=== Fixing Agency Frontend Build on Production ===');

try {
    // SSH into production server and fix agency frontend build
    const commands = [
        'cd /var/www/Lup/agency/frontend',
        'rm -rf node_modules package-lock.json',
        'npm install',
        'npm run build',
        'cd /var/www/Lup/agency/backend',
        'rm -rf public/*',
        'cp -r ../frontend/build/* public/',
        'pm2 restart agency'
    ];
    
    const sshCommand = `ssh root@admin.luplive.com "${commands.join(' && ')}"`;
    
    console.log('Executing commands on production server...');
    execSync(sshCommand, { stdio: 'inherit' });
    
    console.log('=== Agency Frontend Build Fixed Successfully ===');
    
} catch (error) {
    console.error('Error fixing agency frontend build:', error.message);
    process.exit(1);
}