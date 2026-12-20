const fs = require('node:fs');
const path = require('node:path');
const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/**
 * What a site needs to know about this version: from readme.txt, the changelog as HTML for View details. slug: Relevant's
 * centre (Plugin Monitor) knows the plugin by it; the zip's name has the version in it and is no slug.
 */
module.exports = (root, version, filename) => {
    const readme = fs.readFileSync(path.join(root, 'readme.txt'), 'utf8').replace(/\r\n/g, '\n');
    const field = name => (readme.match(new RegExp(`^${name}:\\s*(\\S+)`, 'm')) || ['', ''])[1];
    const releases = readme.split('== Changelog ==')[1].split(/^= (\S+) =$/m).slice(1);
    let changelog = '';
    for (let i = 0; i < releases.length; i += 2) {
        const items = releases[i + 1].split('\n').filter(line => line.startsWith('* ')).map(line => `<li>${escape(line.slice(2))}</li>`);
        changelog += `<h4>${releases[i]}</h4><ul>${items.join('')}</ul>`;
    }
    const repository = 'https://github.com/Andrusi4ka/WP-Animted-Counter';
    return {
        name: 'WP Animated Counter', slug: 'wp-cunter', version, download_url: `${repository}/releases/download/v${version}/${filename}`, homepage: repository,
        author: 'Relevant AS', requires: field('Requires at least'), requires_php: field('Requires PHP'), tested: field('Tested up to'), changelog,
    };
};
