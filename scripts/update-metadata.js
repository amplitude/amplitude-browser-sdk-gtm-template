const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { lint } = require('yaml-lint');

async function updateMetadata(notes) {
  if (process.argv.length !== 3 || !notes?.trim()) {
    throw new Error('Usage: pnpm update:metadata "release description"');
  }
  if (execFileSync('git', ['status', '--porcelain', '--untracked-files=no']).length) {
    throw new Error('Commit your changes before updating metadata.');
  }

  const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const metadata = fs.readFileSync('metadata.yaml', 'utf8');
  if (metadata.includes(`- sha: ${sha}`)) throw new Error(`metadata.yaml already contains ${sha}`);

  const entry = `  - sha: ${sha}\n    changeNotes: ${JSON.stringify(notes)}\n`;
  const updated = metadata.replace(/^versions:\r?\n/m, header => header + entry);
  if (updated === metadata) throw new Error('Missing versions section in metadata.yaml');

  await lint(updated);
  fs.writeFileSync('metadata.yaml', updated);
  console.log('Commit and push metadata.yaml, then open the pull request manually.');
}

updateMetadata(process.argv[2]).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
