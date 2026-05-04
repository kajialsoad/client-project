const { execSync } = require('child_process');

console.log('=== Properly Restarting Agency Backend ===\n');

const commands = [
    'source ~/.bashrc',
    '/root/.nvm/versions/node/v18.20.2/bin/pm2 stop agency',
    'sleep 2',
    '/root/.nvm/versions/node/v18.20.2/bin/pm2 start agency',
    '/root/.nvm/versions/node/v18.20.2/bin/pm2 logs agency --lines 10 --nostream'
];

const sshCommand = `ssh root@admin.luplive.com "${commands.join(' && ')}"`;

try {
    console.log('Stopping and starting agency backend...\n');
    execSync(sshCommand, { stdio: 'inherit' });
    console.log('\n✅ Agency backend restarted successfully!');
} catch (error) {
    console.error('\n❌ Error:', error.message);
}