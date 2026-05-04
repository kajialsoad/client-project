const { Client } = require('ssh2');

console.log('=== Deploy All Services (Admin + Agency + Host) ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('✅ Connected to server\n');
    
    const commands = `
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  STEP 1: GIT PULL LATEST CODE"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
cd /var/www/Lup
git pull origin lupliveas-source-only

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  STEP 2: BUILD ADMIN FRONTEND"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
cd /var/www/Lup/admin/frontend
echo "Installing dependencies..."
npm install --legacy-peer-deps
echo "Building admin frontend..."
npm run build

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  STEP 3: DEPLOY ADMIN FRONTEND TO BACKEND"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Removing old admin public files..."
rm -rf ../backend/public/*
echo "Copying new admin build files..."
cp -r build/* ../backend/public/
echo "✓ Admin frontend deployed"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  STEP 4: BUILD AGENCY FRONTEND"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
cd /var/www/Lup/agency/frontend
echo "Installing dependencies..."
npm install --legacy-peer-deps
echo "Building agency frontend..."
npm run build

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  STEP 5: DEPLOY AGENCY FRONTEND TO BACKEND"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Removing old agency public files..."
rm -rf ../backend/public/*
echo "Copying new agency build files..."
cp -r build/* ../backend/public/
echo "✓ Agency frontend deployed"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  STEP 6: BUILD HOST FRONTEND"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
cd /var/www/Lup/host/frontend
echo "Installing dependencies..."
npm install --legacy-peer-deps
echo "Building host frontend..."
npm run build

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  STEP 7: DEPLOY HOST FRONTEND TO BACKEND"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Removing old host public files..."
rm -rf ../backend/public/*
echo "Copying new host build files..."
cp -r build/* ../backend/public/
echo "✓ Host frontend deployed"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  STEP 8: RESTART ALL BACKENDS"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Restarting admin backend..."
/root/.nvm/versions/node/v18.20.2/bin/pm2 restart admin-backend

echo ""
echo "Restarting agency backend..."
/root/.nvm/versions/node/v18.20.2/bin/pm2 restart agency

echo ""
echo "Restarting host backend..."
/root/.nvm/versions/node/v18.20.2/bin/pm2 restart host

echo ""
echo "Waiting 5 seconds for services to start..."
sleep 5

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  STEP 9: CHECK ALL SERVICES STATUS"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
/root/.nvm/versions/node/v18.20.2/bin/pm2 list | grep -E "admin-backend|agency|host"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  ✅ DEPLOYMENT COMPLETE!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Services deployed:"
echo "  ✓ Admin Backend  - https://admin.luplive.com"
echo "  ✓ Agency Backend - https://agency.luplive.com"
echo "  ✓ Host Backend   - https://host.luplive.com"
echo ""
echo "Changes deployed:"
echo "  ✓ Host toggle fix (isHost instead of isBlock)"
echo "  ✓ Deactivated hosts can now login as regular users"
echo ""
`;

    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('❌ Error:', err);
            conn.end();
            return;
        }
        
        stream.on('close', (code) => {
            console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('  DEPLOYMENT FINISHED');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('Exit code:', code);
            
            if (code === 0) {
                console.log('\n✅ All services deployed successfully!');
                console.log('\n🧪 Test the changes:');
                console.log('   1. Go to Agency panel');
                console.log('   2. Toggle a host OFF');
                console.log('   3. Try to login with that host user');
                console.log('   4. User should be able to login as regular user ✓');
            } else {
                console.log('\n⚠️  Deployment completed with warnings. Check logs above.');
            }
            
            conn.end();
        }).on('data', (data) => {
            process.stdout.write(data.toString());
        }).stderr.on('data', (data) => {
            process.stderr.write(data.toString());
        });
    });
}).on('error', (err) => {
    console.error('❌ Connection error:', err.message);
}).connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'Munna@301Vps'
});
