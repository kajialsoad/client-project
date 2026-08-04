const { Client } = require('ssh2');
const conn = new Client();

const commands = `
echo "=== Updating Game URLs to HTTPS in Database ==="

cd /var/www/Lup/admin/backend

# Create a Node.js script to update URLs
cat > update_game_urls.js << 'EOFJS'
const mongoose = require('mongoose');
const Setting = require('./server/setting/setting.model');

mongoose.connect('mongodb://127.0.0.1:27017/luplive', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log('✅ Connected to MongoDB');
  
  try {
    const setting = await Setting.findOne();
    
    if (!setting) {
      console.log('❌ No setting found');
      process.exit(1);
    }
    
    console.log('\\n📊 Current Game URLs:');
    setting.game.forEach((game, index) => {
      console.log(\`\${index + 1}. \${game.name}: \${game.link}\`);
    });
    
    // Update URLs to HTTPS
    let updated = false;
    setting.game.forEach((game) => {
      if (game.link && game.link.startsWith('http://')) {
        const oldLink = game.link;
        game.link = game.link.replace('http://', 'https://');
        console.log(\`\\n✅ Updated: \${game.name}\`);
        console.log(\`   Old: \${oldLink}\`);
        console.log(\`   New: \${game.link}\`);
        updated = true;
      }
    });
    
    if (updated) {
      await setting.save();
      console.log('\\n✅ Game URLs updated successfully!');
      
      // Update global settingJSON
      global.settingJSON = setting;
      
      console.log('\\n📊 Updated Game URLs:');
      setting.game.forEach((game, index) => {
        console.log(\`\${index + 1}. \${game.name}: \${game.link}\`);
      });
    } else {
      console.log('\\n✅ All game URLs are already HTTPS');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}).catch(err => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});
EOFJS

# Run the update script
/root/.nvm/versions/node/v18.20.2/bin/node update_game_urls.js

# Clean up
rm update_game_urls.js

echo ""
echo "=== Restarting Admin Backend to reload settings ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 restart admin-backend

echo ""
echo "✅ Done! Game URLs updated to HTTPS"
`;

conn.on('ready', () => {
  console.log('✅ Connected to server...\n');
  conn.exec(commands, (err, stream) => {
    if (err) {
      console.error('❌ Error:', err);
      throw err;
    }
    stream.on('close', (code, signal) => {
      console.log('\n✅ Update completed');
      conn.end();
    })
    .on('data', (data) => {
      process.stdout.write(data.toString());
    })
    .stderr.on('data', (data) => {
      process.stderr.write(data.toString());
    });
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#'
});

conn.on('error', (err) => {
  console.error('❌ Connection Error:', err.message);
});
