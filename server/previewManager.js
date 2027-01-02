import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { findChildViteProject, findEnclosingViteProject, toRelativePosix } from './scanner.js';

const activeServers = new Map();
let nextPortCursor = 4173;

function isPortFree(port) {
  return new Promise((resolve) => {
    const tester = net
      .createServer()
      .once('error', () => resolve(false))
      .once('listening', () => {
        tester.close(() => resolve(true));
      })
      .listen(port, '127.0.0.1');
  });
}

async function allocatePort() {
  for (let i = 0; i < 60; i++) {
    const candidate = nextPortCursor++;
    if (nextPortCursor > 4300) nextPortCursor = 4173;
    const inUse = Array.from(activeServers.values()).some((s) => s.port === candidate);
    if (!inUse && (await isPortFree(candidate))) return candidate;
  }
  throw new Error('Could not find a free local port for the React preview server.');
}

function waitForServer(port, child, timeoutMs = 15000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = async () => {
      if (child.exitCode !== null) {
        return reject(new Error('The preview Vite server exited before becoming ready.'));
      }
      try {
        const res = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(800) });
        if (res.ok || res.status === 304) return resolve();
      } catch {}
      if (Date.now() - start > timeoutMs) {
        return reject(new Error('Timed out waiting for the React project preview to start.'));
      }
      setTimeout(check, 250);
    };
    check();
  });
}

export async function startProjectPreview(targetAbsolutePath) {
  const projectDir =
    findEnclosingViteProject(targetAbsolutePath) || findChildViteProject(targetAbsolutePath);
  if (!projectDir) {
    throw new Error('This file or folder is not inside a runnable React/Vite project.');
  }
  const relativeProject = toRelativePosix(projectDir);

  const existing = activeServers.get(relativeProject);
  if (existing && existing.child.exitCode === null) {
    return {
      url: `http://127.0.0.1:${existing.port}/`,
      project: relativeProject,
      port: existing.port,
      reused: true,
    };
  }
  if (existing) activeServers.delete(relativeProject);

  const viteBin = path.join(projectDir, 'node_modules', 'vite', 'bin', 'vite.js');
  if (!fs.existsSync(viteBin)) {
    throw new Error(
      `Dependencies are not installed inside ${relativeProject}. Run "npm install" in that folder to enable live preview.`
    );
  }

  const port = await allocatePort();
  const child = spawn(
    process.execPath,
    [viteBin, '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
    {
      cwd: projectDir,
      windowsHide: true,
      stdio: ['ignore', 'ignore', 'pipe'],
    }
  );

  let stderrBuf = '';
  child.stderr.on('data', (chunk) => {
    stderrBuf = (stderrBuf + chunk.toString()).slice(-2000);
  });
  child.on('exit', () => {
    const entry = activeServers.get(relativeProject);
    if (entry && entry.child === child) activeServers.delete(relativeProject);
  });

  try {
    await waitForServer(port, child);
    activeServers.set(relativeProject, {
      child,
      port,
      project: relativeProject,
      startedAt: new Date().toISOString(),
    });
    return {
      url: `http://127.0.0.1:${port}/`,
      project: relativeProject,
      port,
      reused: false,
    };
  } catch (err) {
    try {
      child.kill();
    } catch {}
    throw new Error(stderrBuf.trim() || err.message);
  }
}

export function stopProjectPreview(relativeProject) {
  const entry = activeServers.get(relativeProject);
  if (!entry) return false;
  try {
    entry.child.kill();
  } catch {}
  activeServers.delete(relativeProject);
  return true;
}

export function listActivePreviews() {
  return Array.from(activeServers.values()).map((entry) => ({
    project: entry.project,
    port: entry.port,
    url: `http://127.0.0.1:${entry.port}/`,
    startedAt: entry.startedAt,
  }));
}

export function stopAllPreviews() {
  for (const entry of activeServers.values()) {
    try {
      entry.child.kill();
    } catch {}
  }
  activeServers.clear();
}
