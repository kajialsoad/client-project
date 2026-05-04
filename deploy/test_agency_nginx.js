const { execSync } = require('child_process');

console.log('=== Testing Agency Nginx Configuration ===\n');

const commands = [
    'echo "=== Checking Nginx Config File ==="',
    'cat /etc/nginx/sites-available/agency | grep -A 5 "location /api/"',
    'echo ""',
    'echo "=== Testing Nginx Syntax ==="',
    'nginx -t',
    'echo ""',
    'echo "=== Checking Nginx Status ==="',
    'systemctl status nginx --no-pager | head -10'
];

const sshCommand = `ssh root@admin.luplive.com "${commands.join(' && ')}"`;

try {
    execSync(sshCommand, { stdio: 'inherit' });
} catch (error) {
    console.error('Error:', error.message);
}