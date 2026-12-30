#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const description = process.argv[2];
if (process.argv.length !== 3 || !description) {
  console.error('Usage: pnpm update:metadata "release description"');
  process.exit(1);
}

process.chdir(path.join(__dirname, '..'));
if (spawnSync('git', ['diff', '--quiet']).status !== 0 ||
    spawnSync('git', ['diff', '--cached', '--quiet']).status !== 0) {
  console.error('Commit your changes before updating metadata.');
  process.exit(1);
}

const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const metadata = fs.readFileSync('metadata.yaml', 'utf8');
if (metadata.includes(`  - sha: ${sha}\n`)) {
  console.error(`metadata.yaml already contains ${sha}`);
  process.exit(1);
}
if (!/^versions:\r?$/m.test(metadata)) {
  console.error('metadata.yaml has no versions section');
  process.exit(1);
}

const version = `  - sha: ${sha}\n    changeNotes: ${JSON.stringify(description)}`;
fs.writeFileSync('metadata.yaml', metadata.replace(/^versions:\r?$/m, () => `versions:\n${version}`));
execFileSync('pnpm', ['exec', 'yamllint', 'metadata.yaml'], { stdio: 'inherit' });
console.log(`Added ${sha} to metadata.yaml. Commit and push it, then create the PR manually.`);
