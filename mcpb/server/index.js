// MCP bundle launcher: starts the MCP server that is built into the installed Glint and passes stdio through.
'use strict';
const { spawn } = require('node:child_process');
const { existsSync } = require('node:fs');
const path = require('node:path');

const exe = path.join(process.env.ProgramW6432 || process.env.ProgramFiles || 'C:\\Program Files', 'Glint', 'Glint.exe');
if (!existsSync(exe)) {
  console.error(`Glint is not installed (${exe} not found). Get it from https://github.com/jleeh/glint/releases`);
  process.exit(1);
}

const child = spawn(exe, ['mcp'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
process.stdin.pipe(child.stdin);
child.stdout.pipe(process.stdout);
child.stderr.pipe(process.stderr);
child.stdin.on('error', () => {}); // the server went away; 'close' below reports it
child.on('error', e => { console.error(`Could not start Glint: ${e.message}`); process.exitCode = 1; });
child.on('close', code => { process.stdin.destroy(); process.exitCode = code ?? 1; });
