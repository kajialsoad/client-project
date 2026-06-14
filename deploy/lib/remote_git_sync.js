const { execSync } = require('child_process');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const REMOTE_ROOT = '/var/www/Lup';

const SSH_CONFIG = {
  host: '72.61.242.35',
  port: 22,
  username: 'root',
  password: 'Munna@301Vps',
};

function getDeployBranch() {
  return execSync('git branch --show-current', { cwd: ROOT_DIR, encoding: 'utf8' }).trim();
}

function quoteRemote(value) {
  return `'${String(value).replace(/'/g, `'\\''`)}'`;
}

/** Normalize GitHub remote to the deploy key alias used on the VPS. */
const NORMALIZE_REMOTE_ORIGIN_COMMAND =
  'CURRENT_REMOTE_URL=$(git remote get-url origin); ' +
  'if printf "%s" "$CURRENT_REMOTE_URL" | grep -Eq \'^https://([^@/]+@)?github.com/\'; then ' +
  'FIXED_REMOTE_URL=$(printf "%s" "$CURRENT_REMOTE_URL" | sed -E \'s#^https://([^@/]+@)?github.com/(.+)$#git@github-lup:\\2#\'); ' +
  'git remote set-url origin "$FIXED_REMOTE_URL"; ' +
  'elif printf "%s" "$CURRENT_REMOTE_URL" | grep -Eq \'^git@github.com:\'; then ' +
  'FIXED_REMOTE_URL=$(printf "%s" "$CURRENT_REMOTE_URL" | sed -E \'s#^git@github.com:(.+)$#git@github-lup:\\1#\'); ' +
  'git remote set-url origin "$FIXED_REMOTE_URL"; ' +
  'fi';

/**
 * Force the VPS repo to exactly match origin/<branch>.
 * Never uses stash — stash was causing old code to reappear after redeploy.
 */
function buildRemoteHardSyncCommand(branch = getDeployBranch()) {
  const remoteBranchRef = `origin/${branch}`;

  return [
    `cd ${quoteRemote(REMOTE_ROOT)}`,
    NORMALIZE_REMOTE_ORIGIN_COMMAND,
    'git stash clear || true',
    `git fetch origin ${quoteRemote(branch)}`,
    `git checkout ${quoteRemote(branch)} || git checkout -b ${quoteRemote(branch)} ${quoteRemote(remoteBranchRef)}`,
    `git reset --hard ${quoteRemote(remoteBranchRef)}`,
    // Keep server secrets/uploads; drop stale deploy artifacts and local edits.
    'git clean -fd -e admin/backend/.env -e agency/backend/.env -e host/backend/.env -e admin/backend/storage -e agency/backend/storage -e host/backend/storage',
    'echo "=== Remote sync complete ==="',
    'git log -1 --oneline',
    'git status --short --branch',
  ].join(' && ');
}

/** Ensure local machine is synced before building/uploading frontends. */
function ensureLocalBranchSynced(branch = getDeployBranch()) {
  execSync('git fetch origin', { cwd: ROOT_DIR, stdio: 'inherit' });

  const localHead = execSync('git rev-parse HEAD', { cwd: ROOT_DIR, encoding: 'utf8' }).trim();
  const remoteHead = execSync(`git rev-parse origin/${branch}`, { cwd: ROOT_DIR, encoding: 'utf8' }).trim();

  if (localHead !== remoteHead) {
    throw new Error(
      `Local branch "${branch}" is not synced with origin/${branch}.\n` +
      `Run: git pull origin ${branch}\n` +
      `Then push your changes before deploying.`
    );
  }
}

function pullLocalBranch(branch = getDeployBranch()) {
  execSync(`git pull origin ${branch}`, { cwd: ROOT_DIR, stdio: 'inherit' });
}

module.exports = {
  ROOT_DIR,
  REMOTE_ROOT,
  SSH_CONFIG,
  getDeployBranch,
  quoteRemote,
  buildRemoteHardSyncCommand,
  ensureLocalBranchSynced,
  pullLocalBranch,
};
