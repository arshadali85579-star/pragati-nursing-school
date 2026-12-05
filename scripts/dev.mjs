import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';

const serverProc = spawn('node', ['--watch', 'server/index.mjs'], {
  stdio: 'inherit',
  shell: isWindows,
});

const clientProc = spawn(isWindows ? 'npx.cmd' : 'npx', ['vite'], {
  stdio: 'inherit',
  shell: isWindows,
});

function shutdown() {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
