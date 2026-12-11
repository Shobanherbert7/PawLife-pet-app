const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const ExcelJS = require('exceljs');

const ROOT = path.resolve(__dirname, '../..');
const SERVER_DIR = path.join(ROOT, 'pawlife-server');
const WEB_DIR = path.join(ROOT, 'pawlife-web');

function spawnServer(port, extraEnv = {}) {
  const proc = spawn('node', ['dist/server.js'], {
    cwd: SERVER_DIR,
    env: {
      ...process.env,
      PORT: String(port),
      ENABLE_TELEMETRY_SIMULATOR: 'false',
      ...extraEnv
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  return {
    proc,
    baseUrl: `http://127.0.0.1:${port}`,
    wsUrl: `ws://127.0.0.1:${port}`,
    async waitForReady() {
      for (let i = 0; i < 40; i++) {
        try {
          const res = await fetch(`http://127.0.0.1:${port}/api/health`);
          if (res.ok) return;
        } catch {
          // retry
        }
        await new Promise((r) => setTimeout(r, 250));
      }
      throw new Error(`pawlife-server failed to start on port ${port}`);
    },
    stop() {
      if (!proc.killed) proc.kill();
    }
  };
}

function spawnWebPreview(port) {
  const viteBin = path.join(
    WEB_DIR,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'vite.cmd' : 'vite'
  );
  const proc = spawn(
    process.platform === 'win32' ? 'cmd.exe' : viteBin,
    process.platform === 'win32'
      ? ['/c', viteBin, 'preview', '--port', String(port), '--host', '127.0.0.1']
      : ['preview', '--port', String(port), '--host', '127.0.0.1'],
    {
      cwd: WEB_DIR,
      env: { ...process.env },
      stdio: ['ignore', 'pipe', 'pipe']
    }
  );

  return {
    proc,
    baseUrl: `http://127.0.0.1:${port}`,
    async waitForReady() {
      for (let i = 0; i < 40; i++) {
        try {
          const res = await fetch(`http://127.0.0.1:${port}/`);
          if (res.ok) return;
        } catch {
          // retry
        }
        await new Promise((r) => setTimeout(r, 250));
      }
      throw new Error(`pawlife-web preview failed to start on port ${port}`);
    },
    stop() {
      if (!proc.killed) proc.kill();
    }
  };
}

function collectFiles(dir, exts) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', '.git', 'dist', 'build', '.gradle', '.kotlin'].includes(entry.name)) continue;
      results.push(...collectFiles(full, exts));
    } else if (!exts || exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

module.exports = {
  ROOT,
  SERVER_DIR,
  WEB_DIR,
  spawnServer,
  spawnWebPreview,
  collectFiles,
  ExcelJS
};
