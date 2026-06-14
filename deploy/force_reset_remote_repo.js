const { Client } = require('ssh2');
const {
  SSH_CONFIG,
  getDeployBranch,
  buildRemoteHardSyncCommand,
} = require('./lib/remote_git_sync');

const branch = getDeployBranch();

const conn = new Client();

conn
  .on('ready', () => {
    console.log(`Force resetting remote repo to origin/${branch}\n`);
    conn.exec(buildRemoteHardSyncCommand(branch), (err, stream) => {
      if (err) {
        console.error(err);
        conn.end();
        process.exitCode = 1;
        return;
      }

      stream
        .on('close', (code) => {
          conn.end();
          process.exitCode = code || 0;
        })
        .on('data', (data) => process.stdout.write(data.toString()))
        .stderr.on('data', (data) => process.stderr.write(data.toString()));
    });
  })
  .on('error', (err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .connect(SSH_CONFIG);
