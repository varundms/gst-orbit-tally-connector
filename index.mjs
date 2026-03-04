#!/usr/bin/env node
/**
 * Tally Connector - One-click gateway for GST Orbit + Tally.
 *
 * 1. Starts ngrok to expose Tally's port (default 9000). Ngrok must be installed: https://ngrok.com/download
 * 2. Opens your browser to GST Orbit Settings with the connector URL pre-filled; you click Save.
 *
 * Keep this app running while you use "Fetch from Tally" in the browser. Close with Ctrl+C.
 *
 * Usage:
 *   node index.mjs
 *   TALLY_PORT=9000 node index.mjs
 *   APP_URL=https://gstorbit.heyxia.io node index.mjs
 *
 * To build a Windows .exe (optional): npm install pkg && npm run build:exe
 *   User still needs ngrok on PATH unless you bundle it.
 */

import { spawn } from 'child_process';

const TALLY_PORT = process.env.TALLY_PORT || '9000';
const APP_URL = (process.env.APP_URL || 'https://gstorbit.heyxia.io').replace(/\/$/, '');
const NGROK_API = 'http://127.0.0.1:4040';

function log(msg) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] ${msg}`);
}

function openBrowser(url) {
  const start = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
  spawn(start, [url], { stdio: 'ignore', shell: true });
}

async function getTunnelUrl() {
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(`${NGROK_API}/api/tunnels`);
      if (!res.ok) throw new Error(`ngrok API ${res.status}`);
      const data = await res.json();
      const tunnel = data.tunnels?.find((t) => t.public_url?.startsWith('https://'));
      if (tunnel?.public_url) return tunnel.public_url;
    } catch (_) {
      // ngrok may not be ready yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return null;
}

function main() {
  log('Tally Connector starting.');
  log(`Tally port: ${TALLY_PORT}. App URL: ${APP_URL}`);
  log('Make sure Tally Prime is open with Data Synchronization on port ' + TALLY_PORT + '.');
  log('');

  const ngrok = spawn('ngrok', ['http', TALLY_PORT], {
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true
  });

  let stderr = '';
  ngrok.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });
  ngrok.on('error', (err) => {
    log('Failed to start ngrok. Is ngrok installed? Install from https://ngrok.com/download and add it to your PATH.');
    log('Error: ' + err.message);
    process.exit(1);
  });
  ngrok.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      log('ngrok exited with code ' + code);
      if (stderr) log('stderr: ' + stderr.slice(-500));
    }
    process.exit(code || 0);
  });

  process.on('SIGINT', () => {
    log('Shutting down...');
    ngrok.kill();
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    ngrok.kill();
    process.exit(0);
  });

  getTunnelUrl()
    .then((url) => {
      if (!url) {
        log('Could not get tunnel URL from ngrok. Check that ngrok started (see above).');
        return;
      }
      log('Tunnel URL: ' + url);
      const settingsUrl = `${APP_URL}/settings?tally_connector=${encodeURIComponent(url)}#preferences`;
      log('Opening GST Orbit Settings in your browser. Click Save there to use this URL.');
      openBrowser(settingsUrl);
      log('');
      log('Keep this window open while using "Fetch from Tally" in the browser. Press Ctrl+C to stop.');
    })
    .catch((err) => {
      log('Error: ' + err.message);
      ngrok.kill();
      process.exit(1);
    });
}

main();
