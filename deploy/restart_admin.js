const { Client } = require('ssh2');

const conn = new Client();

conn.on('ready', () => {
  console.log('✅ Connected to server');
  
  // Kill existing admin backend process
  conn.exec('pkill -f "admin/backend/index.js"', (err, stream) => {
    if (err) throw err;
    
    stream.on('close', (code) => {
      console.log('🔄 Killed old admin backend process');
      
      // Start new admin backend process
      conn.exec('cd /var/www/Lup/admin/backend && nohup node index.js > /tmp/admin-backend.log 2>&1 &', (err, stream) => {
        if (err) throw err;
        
        stream.on('close', (code) => {
          console.log('✅ Admin backend restarted');
          
          // Verify it's running
          setTimeout(() => {
            conn.exec('ps aux | grep "admin/backend/index.js" | grep -v grep', (err, stream) => {
              if (err) throw err;
              
              stream.on('data', (data) => {
                console.log('\n📊 Process Status:');
                console.log(data.toString());
              }).stderr.on('data', (data) => {
                console.error(data.toString());
              });
              
              stream.on('close', () => {
                conn.end();
              });
            });
          }, 2000);
        });
        
        stream.on('data', (data) => {
          console.log(data.toString());
        }).stderr.on('data', (data) => {
          console.error(data.toString());
        });
      });
    });
    
    stream.on('data', (data) => {
      console.log(data.toString());
    }).stderr.on('data', (data) => {
      console.error(data.toString());
    });
  });
}).connect({
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'LupAdmin@2024#Secure#'
});
