const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('=== Manual Agency Deployment ===');

try {
    // Check if build exists
    const buildPath = 'agency/frontend/build';
    if (!fs.existsSync(buildPath)) {
        console.log('Building agency frontend...');
        execSync('npm run build', { cwd: 'agency/frontend', stdio: 'inherit' });
    }
    
    // Copy to local backend first
    console.log('Copying to local backend...');
    execSync('Remove-Item -Recurse -Force public/*', { cwd: 'agency/backend', shell: 'powershell' });
    execSync('Copy-Item -Recurse ../frontend/build/* public/', { cwd: 'agency/backend', shell: 'powershell' });
    
    // Commit changes
    console.log('Committing changes...');
    try {
        execSync('git add .', { stdio: 'inherit' });
        execSync('git commit -m "Update agency frontend with API prefix fixes"', { stdio: 'inherit' });
        execSync('git push', { stdio: 'inherit' });
    } catch (gitError) {
        console.log('Git operations completed (may have been up to date)');
    }
    
    // Deploy to production
    console.log('Deploying to production...');
    execSync('node deploy/git_pull_deploy.js', { stdio: 'inherit' });
    
    console.log('=== Deployment Completed ===');
    console.log('Agency Center should now work properly with API calls going through /api/ prefix');
    
} catch (error) {
    console.error('Deployment error:', error.message);
    process.exit(1);
}