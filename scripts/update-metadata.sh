#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 || -z "$1" ]]; then
  echo 'Usage: scripts/update-metadata.sh "release description"' >&2
  exit 1
fi

cd "$(dirname "$0")/.."

if ! git diff --quiet || ! git diff --cached --quiet; then
  echo 'Commit your changes before creating a release.' >&2
  exit 1
fi

branch=$(git branch --show-current)
if [[ -z "$branch" ]]; then
  echo 'Check out a branch before creating a release.' >&2
  exit 1
fi

release_description=$1
sha=$(git rev-parse HEAD)
short_sha=$(git rev-parse --short=5 HEAD)

pnpm install --frozen-lockfile
pnpm build
pnpm test --watchman=false

if ! git diff --quiet || ! git diff --cached --quiet; then
  echo 'The build changed tracked files. Commit the generated template and rerun.' >&2
  exit 1
fi

RELEASE_DESCRIPTION="$release_description" node <<'JS'
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const newVersion = `  - sha: ${sha}\n    changeNotes: ${JSON.stringify(process.env.RELEASE_DESCRIPTION)}`;
const metadata = fs.readFileSync('metadata.yaml', 'utf8');
if (metadata.includes(`  - sha: ${sha}\n`)) {
  console.error(`metadata.yaml already contains ${sha}`);
  process.exit(1);
}
if (!/^versions:\r?$/m.test(metadata)) {
  console.error('metadata.yaml has no versions section');
  process.exit(1);
}
fs.writeFileSync('metadata.yaml', metadata.replace(/^versions:\r?$/m, () => `versions:\n${newVersion}`));
console.log(`New version info added:\n${newVersion}`);
JS

pnpm exec yamllint metadata.yaml

asset_dir=$(mktemp -d)
trap 'rm -rf "$asset_dir"' EXIT
asset="$asset_dir/amplitude-gtm.$short_sha.tpl"
cp template.tpl "$asset"

release_args=()
if [[ "$branch" != main ]]; then
  release_args+=(--draft)
fi

gh release create "$short_sha" \
  --title "GTM Template Version: $short_sha" \
  --notes "$release_description" \
  --target "$sha" \
  "${release_args[@]}" \
  "$asset"

echo 'Commit and push metadata.yaml, then create the metadata PR manually.'
