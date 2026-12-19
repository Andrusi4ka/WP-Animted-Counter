const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const root = path.join(__dirname, '..');
const version = require('../package.json').version;
const production = ['wp-cunter.php', 'uninstall.php', 'includes', 'beacon', 'assets', 'README.md', 'readme.txt', 'LICENSE', 'THIRD-PARTY-NOTICES.md', 'CHANGELOG.md'];
// Build exactly the reviewed commit, excluding tests, development tools and node_modules.
execFileSync('git', ['diff', '--exit-code', 'HEAD', '--', ...production], {cwd: root, stdio: 'pipe'});
const archive = execFileSync('git', ['archive', '--format=zip', '--prefix=wp-cunter/', 'HEAD', ...production], {cwd: root, maxBuffer: 20 * 1024 * 1024});
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, {recursive: true});
const filename = `wp-animated-counter-${version}.zip`;
// The same file twice: sites ask for the versioned name, the centre (beacon/) for slug.zip.
const names = [filename, 'wp-cunter.zip'];
for (const name of names) fs.writeFileSync(path.join(dist, name), archive);
const hash = crypto.createHash('sha256').update(archive).digest('hex');
fs.writeFileSync(path.join(dist, 'SHA256SUMS.txt'), names.map(name => `${hash}  ${name}\n`).join(''));
// What the sites read to see the update (includes/updates.php), instead of GitHub's API.
fs.writeFileSync(path.join(dist, 'update.json'), JSON.stringify(require('./update-json.cjs')(root, version, filename), null, 2));
console.log(`Built ${filename} (${archive.length} bytes)\nSHA256 ${hash}`);
