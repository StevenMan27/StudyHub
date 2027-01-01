import { execSync } from 'node:child_process';
import fs from 'node:fs';

const EXPECTED_NAME = 'Christian Steven Manurung';
const EXPECTED_EMAIL = 'stevenman727@gmail.com';

function run(cmd) {
  return execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

let actualName = '';
let actualEmail = '';
try {
  actualName = run('git config user.name');
  actualEmail = run('git config user.email');
} catch {
  console.error('ERROR: Unable to read git config user.name / user.email.');
  process.exit(1);
}

if (actualName !== EXPECTED_NAME) {
  console.error(`ERROR: git user.name mismatch. Expected "${EXPECTED_NAME}", got "${actualName}".`);
  process.exit(1);
}

if (actualEmail !== EXPECTED_EMAIL) {
  console.error(`ERROR: git user.email mismatch. Expected "${EXPECTED_EMAIL}", got "${actualEmail}".`);
  process.exit(1);
}

let hasHead = false;
try {
  run('git rev-parse --verify HEAD');
  hasHead = true;
} catch {
  hasHead = false;
}

if (hasHead) {
  const logText = run('git log --format=fuller');
  const forbidden = /(co-authored-by:|signed-off-by:.*(bot|claude|gemini|openai|gpt|copilot|antigravity)|generated with|authored by ai)/i;
  const lines = logText.split(/\r?\n/).filter((line) => forbidden.test(line));
  if (lines.length > 0) {
    console.error('ERROR: Forbidden co-author or bot trailer detected in git history:');
    for (const line of lines) console.error('  ', line);
    process.exit(1);
  }
}

for (const pkgPath of ['package.json', 'code/package.json']) {
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    if (Object.prototype.hasOwnProperty.call(pkg, 'contributors')) {
      console.error(`ERROR: contributors field found in ${pkgPath}.`);
      process.exit(1);
    }
  }
}

console.log(`PASS: Solo authorship verified for ${actualName} <${actualEmail}>.`);
