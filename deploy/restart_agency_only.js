const { execSync } = require('child_process');

console.log('=== Restarting Agency Backend Only ===');

try {
    // Just restart the agency backend to serve latest files
    console.log('Restarting agency backend...');
    
    const sshCommand = 'ssh root@admin.luplive.com "pm2 restart agency"';
    execSync(sshCommand, { stdio: 'inherit' });
    
    console.log('✅ Agency backend restarted');
    console.log('Agency Center should now work with proper API routing');
    
} catch (error) {
    console.error('Error restarting agency backend:', error.message);
    
    // Alternative approach - show manual commands
    console.log('\nManual restart commands:');
    console.log('ssh root@admin.luplive.com');
    console.log('pm2 restart agency');
    console.log('pm2 logs agency --lines 20');
}