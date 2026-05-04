const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('=== Copying Agency Build to Production ===');

try {
    // Create a tar file of the built files
    console.log('Creating tar file of built agency frontend...');
    
    const buildDir = 'agency/backend/public';
    if (!fs.existsSync(buildDir)) {
        console.error('Build directory does not exist:', buildDir);
        process.exit(1);
    }
    
    // Create tar file
    execSync(`tar -czf agency-build.tar.gz -C ${buildDir} .`, { stdio: 'inherit' });
    
    console.log('✅ Created agency-build.tar.gz');
    console.log('\nTo deploy to production server:');
    console.log('1. Upload agency-build.tar.gz to production server');
    console.log('2. SSH into production server');
    console.log('3. Run these commands:');
    console.log('   cd /var/www/Lup/agency/backend');
    console.log('   rm -rf public/*');
    console.log('   tar -xzf /path/to/agency-build.tar.gz -C public/');
    console.log('   pm2 restart agency');
    
    // Show file info
    const stats = fs.statSync('agency-build.tar.gz');
    console.log(`\nFile size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
    
} catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
}