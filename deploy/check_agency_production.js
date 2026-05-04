const { execSync } = require('child_process');

console.log('=== Checking Agency Production Status ===');

try {
    // Check if we can access the production files
    console.log('Checking production agency files...');
    
    // For now, let's check what we have locally and what needs to be deployed
    console.log('Local agency frontend API calls status:');
    
    // Check if our local files have the correct API prefix
    const fs = require('fs');
    const path = require('path');
    
    const adminActionPath = 'agency/frontend/src/store/admin/action.js';
    const userActionPath = 'agency/frontend/src/store/user/action.js';
    
    if (fs.existsSync(adminActionPath)) {
        const adminContent = fs.readFileSync(adminActionPath, 'utf8');
        const hasBaseURL = adminContent.includes('${baseURL}');
        console.log(`Admin action file has baseURL prefix: ${hasBaseURL}`);
        
        if (hasBaseURL) {
            console.log('✅ Admin action file is correctly configured');
        } else {
            console.log('❌ Admin action file needs baseURL prefix');
        }
    }
    
    if (fs.existsSync(userActionPath)) {
        const userContent = fs.readFileSync(userActionPath, 'utf8');
        const hasBaseURL = userContent.includes('${baseURL}');
        console.log(`User action file has baseURL prefix: ${hasBaseURL}`);
        
        if (hasBaseURL) {
            console.log('✅ User action file is correctly configured');
        } else {
            console.log('❌ User action file needs baseURL prefix');
        }
    }
    
    // Check if build exists
    const buildPath = 'agency/frontend/build';
    if (fs.existsSync(buildPath)) {
        console.log('✅ Local build exists');
        
        // Check build files
        const buildFiles = fs.readdirSync(buildPath);
        console.log('Build files:', buildFiles.slice(0, 5).join(', '), '...');
    } else {
        console.log('❌ Local build does not exist');
    }
    
    console.log('\n=== Next Steps ===');
    console.log('1. Build agency frontend locally: npm run build (in agency/frontend)');
    console.log('2. Copy build files to agency backend: cp -r build/* ../backend/public/');
    console.log('3. Commit and push changes');
    console.log('4. Deploy to production');
    
} catch (error) {
    console.error('Error:', error.message);
}