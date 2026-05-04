const { execSync } = require('child_process');

console.log('=== Restarting Agency Backend ===\n');

const commands = [
    'source ~/.bashrc',
    '/root/.nvm/versions/node/v18.20.2/bin/pm2 restart agency',
    '/root/.nvm/versions/node/v18.20.2/bin/pm2 logs agency --lines 20 --nostream'
];

const sshCommand = `ssh root@admin.luplive.com "${commands.join(' && ')}"`;

try {
    console.log('Restarting agency backend...\n');
    execSync(sshCommand, { stdio: 'inherit' });
    console.log('\n✅ Agency backend restarted successfully!');
    console.log('Agency Center should now work properly.');
} catch (error) {
    console.error('\n❌ Error:', error.message);
}