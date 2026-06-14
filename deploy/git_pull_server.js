const { Client } = require('ssh2');
const {
  SSH_CONFIG,
  getDeployBranch,
  buildRemoteHardSyncCommand,
} = require('./lib/remote_git_sync');

const branch = getDeployBranch();

const commands = [
  buildRemoteHardSyncCommand(branch),
  'git log -n 3 --oneline',
].join(' ; ');

const conn = new Client();

conn
  .on('ready', () => {
    console.log(`Connected to server. Hard syncing ${branch} from GitHub...\n`);
    conn.exec(commands, (err, stream) => {
      if (err) {
        console.error(err);
        conn.end();
        process.exitCode = 1;
        return;
      }

      stream
        .on('close', (code) => {
          console.log('\n=== SSH Command Completed ===');
          console.log('Exit code:', code);
          conn.end();
          process.exitCode = code || 0;
        })
        .on('data', (data) => process.stdout.write(data.toString()))
        .stderr.on('data', (data) => process.stderr.write(data.toString()));
    });
  })
  .on('error', (err) => {
    console.error('Connection error:', err);
    process.exitCode = 1;
  })
  .connect(SSH_CONFIG);
