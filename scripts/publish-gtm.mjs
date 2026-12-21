import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function plan(sha, notes, metadata) {
  if (!/^[a-f0-9]{40}$/.test(sha) || !notes?.trim()) throw Error('Expected a full SHA and release notes');
  if (metadata.split(/^versions:\r?$/m).length !== 2 || metadata.includes(sha)) {
    throw Error('Invalid metadata or SHA already listed');
  }
  const tag = sha.slice(0, 5);
  const entry = '  - sha: ' + sha + '\n    changeNotes: ' + JSON.stringify(notes);
  return {
    tag,
    asset: 'amplitude-gtm.' + tag + '.tpl',
    branch: 'update-metadata-' + tag,
    metadata: metadata.replace(/^versions:\r?$/m, () => 'versions:\n' + entry),
  };
}

function run(command, ...args) {
  return execFileSync(command, args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'] }).trim();
}

function main() {
  const { SOURCE_SHA: sha, RELEASE_DESCRIPTION: notes } = process.env;
  const release = plan(sha, notes, readFileSync('source/metadata.yaml', 'utf8'));
  console.log('GTM release', sha, release.asset, release.branch);
  if (process.argv[2] === 'preview') {
    writeFileSync('preview.yaml', release.metadata);
    return;
  }
  if (process.argv[2] !== 'publish') throw Error('Unknown operation');

  const repo = 'amplitude/amplitude-browser-sdk-gtm-template';
  const api = (...args) => run('gh', 'api', ...args);
  const branch = JSON.parse(api('repos/' + repo + '/branches/main'));
  if (!branch.protected || branch.commit.sha !== sha) throw Error('Expected protected main at ' + sha);

  // Reserve the tag atomically. Never overwrite an existing release or resume blindly.
  const createRef = (ref) => api('repos/' + repo + '/git/refs', '-f', 'ref=refs/' + ref, '-f', 'sha=' + sha);
  createRef('tags/' + release.tag);
  writeFileSync(release.asset, readFileSync('source/template.tpl'));
  console.log(run('gh', 'release', 'create', release.tag, '--repo', repo, '--verify-tag',
    '--title', 'GTM Template Version: ' + release.tag, '--notes=' + notes, release.asset));

  createRef('heads/' + release.branch);
  // GitHub signs the commit and checks that the new branch still points at the tested SHA.
  const input = {
    branch: { repositoryNameWithOwner: repo, branchName: release.branch },
    expectedHeadOid: sha,
    message: { headline: 'chore: update GTM metadata (' + release.tag + ')' },
    fileChanges: { additions: [{ path: 'metadata.yaml', contents: Buffer.from(release.metadata).toString('base64') }] },
  };
  execFileSync('gh', ['api', 'graphql', '--input', '-'], {
    input: JSON.stringify({
      query: 'mutation($input: CreateCommitOnBranchInput!) { createCommitOnBranch(input: $input) { commit { oid } } }',
      variables: { input },
    }),
    stdio: ['pipe', 'inherit', 'inherit'],
  });
  console.log(run('gh', 'pr', 'create', '--repo', repo, '--base', 'main', '--head', release.branch,
    '--title', 'Update metadata.yaml (' + release.tag + ')', '--body=Adds ' + sha + ' to metadata.yaml.\n\n' + notes));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
