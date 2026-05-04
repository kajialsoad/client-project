const { execSync } = require('child_process');

console.log('=== Finding PM2 Location ===\n');

const commands = [
    'which pm2',
    'echo "---"',
    'pm2 --version',
    'echo "---"',
    'pm2 list'
];

const sshCommand = `ssh root@admin.luplive.com "${commands.join(' ; ')}"`;

try {
    execSync(sshCommand, { stdio: 'inherit' });
} catch (error) {
    console.error('Error:', error.message);
}