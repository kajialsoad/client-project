const { Client } = require('ssh2');

const conn = new Client();

const commands = `
python3 -c '
with open("/etc/nginx/sites-available/default") as f:
    lines = f.readlines()

in_admin = False
for i, line in enumerate(lines):
    if "server_name admin.luplive.com" in line:
        in_admin = True
    if in_admin:
        print(f"{i+1}: {line}", end="")
        if "location / {" in line:
            for j in range(i+1, min(i+15, len(lines))):
                print(f"{j+1}: {lines[j]}", end="")
            break
'
`;

conn.on('ready', () => {
    conn.exec(commands, (err, stream) => {
        if (err) {
            console.error('Error:', err);
            conn.end();
            return;
        }
        
        stream.on('close', () => {
            conn.end();
        }).on('data', (data) => {
            process.stdout.write(data.toString());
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
