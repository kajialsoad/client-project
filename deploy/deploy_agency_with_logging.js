const { Client } = require('ssh2');
const fs = require('fs');
const path = require('path');

console.log('=== Deploying Agency Frontend with Logging ===\n');

const conn = new Client();

conn.on('ready', () => {
    console.log('Connected to server\n');
    
    const commands = `
echo "=== Stopping agency backend ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 stop agency

echo ""
echo "=== Backing up old files ==="
cp -r /var/www/Lup/agency/backend/public /var/www/Lup/agency/backend/public.backup.$(date +%s)

echo ""
echo "=== Removing old files ==="
rm -rf /var/www/Lup/agency/backend/public/*

echo ""
echo "=== Uploading new files ==="
# Files will be uploaded via SCP

echo ""
echo "=== Starting agency backend ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 start agency

echo ""
echo "=== Checking agency backend status ==="
/root/.nvm/versions/node/v18.20.2/bin/pm2 info agency | grep -A 3 "status"

echo ""
echo "✓ Deployment complete!"
`;

    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('Error:', err);
            conn.end();
            return;
        }
        
        stream.on('close', () => {
            console.log('\n=== Uploading build files ===');
            
            // Upload build files
            conn.sftp((err, sftp) => {
                if (err) {
                    console.error('SFTP error:', err);
                    conn.end();
                    return;
                }
                
                const localBuildPath = path.join(__dirname, '../agency/frontend/build');
                const remotePath = '/var/www/Lup/agency/backend/public';
                
                // Upload directory recursively
                uploadDirectory(sftp, localBuildPath, remotePath, () => {
                    console.log('\n✓ All files uploaded successfully!');
                    conn.end();
                });
            });
        }).on('data', (data) => {
            process.stdout.write(data.toString());
        }).stderr.on('data', (data) => {
            process.stderr.write(data.toString());
        });
    });
}).on('error', (err) => {
    console.error('Connection error:', err.message);
}).connect({
    host: '72.61.242.35',
    port: 22,
    username: 'root',
    password: 'LupAdmin@2024#Secure#'
});

function uploadDirectory(sftp, localPath, remotePath, callback) {
    const files = fs.readdirSync(localPath);
    let pending = files.length;
    
    if (pending === 0) {
        callback();
        return;
    }
    
    files.forEach(file => {
        const localFilePath = path.join(localPath, file);
        const remoteFilePath = path.posix.join(remotePath, file);
        const stats = fs.statSync(localFilePath);
        
        if (stats.isDirectory()) {
            sftp.mkdir(remoteFilePath, { recursive: true }, (err) => {
                if (err && err.code !== 4) { // 4 = file already exists
                    console.error(`Error creating directory ${remoteFilePath}:`, err.message);
                }
                uploadDirectory(sftp, localFilePath, remoteFilePath, () => {
                    if (--pending === 0) callback();
                });
            });
        } else {
            sftp.fastPut(localFilePath, remoteFilePath, (err) => {
                if (err) {
                    console.error(`Error uploading ${file}:`, err.message);
                } else {
                    console.log(`✓ Uploaded: ${file}`);
                }
                if (--pending === 0) callback();
            });
        }
    });
}
