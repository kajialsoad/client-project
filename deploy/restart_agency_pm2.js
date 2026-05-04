const { execSync } = require('child_process');

console.log('=== Restarting Agency Backend ===\n');

const commands = [
    'export PATH=$PATH:/usr/local/bin:/usr/bin',
    '/usr/local/bin/pm2 restart agency',
    '/usr/local/bin/pm2 logs agency --lines 10 --nostream'
];

const sshCommand = `ssh root@admin.luplive.com "${commands.join(' && ')}"`;

try {
    console.log('Restarting agency backend...\n');
    execSync(sshCommand, { stdio: 'inherit' });
    console.log('\n✅ Agency backend restarted successfully!');
} catch (error) {
    console.error('\n❌ Error:', error.message);
}