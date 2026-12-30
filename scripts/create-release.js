const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const yaml = require('js-yaml');

const run = (command, args, options = {}) =>
  execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], ...options }).trim();

const metadata = yaml.load(fs.readFileSync('metadata.yaml', 'utf8'));
const version = metadata?.versions?.[0];
const sha = version?.sha;
const notes = version?.changeNotes;
if (typeof sha !== 'string' || !/^[0-9a-f]{40}$/.test(sha) ||
    typeof notes !== 'string' || !notes.trim()) {
  throw new Error('The latest metadata version needs a full SHA and change notes.');
}

run('git', ['merge-base', '--is-ancestor', sha, 'HEAD']);
const tag = run('git', ['rev-parse', '--short=5', sha]);
const assetName = `amplitude-gtm.${tag}.tpl`;

const existingTag = spawnSync('git', ['rev-parse', '--verify', `refs/tags/${tag}^{commit}`], {
  encoding: 'utf8',
});
if (existingTag.status === 0 && existingTag.stdout.trim() !== sha) {
  throw new Error(`Tag ${tag} points to another commit.`);
}

const existingRelease = spawnSync('gh', ['release', 'view', tag, '--json', 'assets,isDraft'], {
  encoding: 'utf8',
});
if (existingRelease.error) throw existingRelease.error;
const release = existingRelease.status === 0 ? JSON.parse(existingRelease.stdout) : null;
const hasAsset = release?.assets.some((asset) => asset.name === assetName);

if (!hasAsset) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'gtm-release-'));
  const asset = path.join(directory, assetName);
  try {
    fs.writeFileSync(asset, execFileSync('git', ['show', `${sha}:template.tpl`]));
    if (release) {
      run('gh', ['release', 'upload', tag, asset]);
    } else {
      run('gh', ['release', 'create', tag, '--title', `GTM Template Version: ${tag}`,
        '--notes', notes, '--target', sha, asset]);
    }
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
}

if (release?.isDraft) run('gh', ['release', 'edit', tag, '--draft=false']);
console.log(`GitHub Release ${tag} is ready for ${sha}.`);
