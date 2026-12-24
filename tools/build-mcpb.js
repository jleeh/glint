// Stages the MCP bundle and fills in server.json for a release (the committed files carry version 0.0.0).
//   node tools/build-mcpb.js stage <version> <dir>            copy mcpb/ + icon to <dir>, ready to zip
//   node tools/build-mcpb.js server <version> <bundle> <out>  write server.json with the version, URL and SHA-256
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.join(__dirname, '..');
const [cmd, version, a, b] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version || '')) throw new Error('version must be x.y.z');
const read = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const write = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 2) + '\n');

if (cmd === 'stage') {
  fs.cpSync(path.join(root, 'mcpb'), a, { recursive: true });
  fs.copyFileSync(path.join(root, 'docs/brand/logo-512.png'), path.join(a, 'icon.png'));
  fs.copyFileSync(path.join(root, 'LICENSE'), path.join(a, 'LICENSE'));
  write(path.join(a, 'manifest.json'), { ...read('mcpb/manifest.json'), version });
} else if (cmd === 'server') {
  const s = read('server.json');
  s.version = version;
  s.packages[0].identifier = `https://github.com/jleeh/glint/releases/download/v${version}/Glint-${version}.mcpb`;
  s.packages[0].fileSha256 = crypto.createHash('sha256').update(fs.readFileSync(a)).digest('hex');
  write(b, s);
} else throw new Error('usage: build-mcpb.js stage|server ...');
