const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const Store = require('electron-store');

const store = new Store({ name: 'tally-connector' });
const TALLY_PORT = process.env.TALLY_PORT || '9000';
const APP_URL = (process.env.APP_URL || 'https://gstorbit.heyxia.io').replace(/\/$/, '');
const NGROK_API = 'http://127.0.0.1:4040';

let mainWindow = null;
let ngrokProcess = null;

function getNgrokPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'ngrok.exe');
  }
  return path.join(__dirname, 'ngrok.exe');
}

async function getTunnelUrl() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`${NGROK_API}/api/tunnels`);
      if (!res.ok) continue;
      const data = await res.json();
      const tunnel = data.tunnels?.find((t) => t.public_url?.startsWith('https://'));
      if (tunnel?.public_url) return tunnel.public_url;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 500));
  }
  return null;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 480,
    height: 520,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false
    },
    title: 'Tally Connector'
  });
  mainWindow.loadFile('index.html');
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(() => {
  createWindow();
});

app.on('window-all-closed', () => {
  if (ngrokProcess) {
    ngrokProcess.kill();
    ngrokProcess = null;
  }
  app.quit();
});

ipcMain.handle('get-stored-token', () => store.get('ngrokAuthtoken', ''));

ipcMain.handle('save-token', (_e, token) => {
  store.set('ngrokAuthtoken', (token || '').trim());
  return true;
});

ipcMain.handle('start-tunnel', async () => {
  if (ngrokProcess) return { ok: false, error: 'Tunnel already running.' };
  const authtoken = store.get('ngrokAuthtoken', '');
  if (!authtoken) return { ok: false, error: 'Enter your ngrok authtoken in Settings (get it from dashboard.ngrok.com).' };

  const exe = getNgrokPath();
  const fs = require('fs');
  if (!fs.existsSync(exe)) {
    return { ok: false, error: 'ngrok.exe not found. Run "npm run build" to download it.' };
  }

  return new Promise((resolve) => {
    ngrokProcess = spawn(exe, ['http', TALLY_PORT, '--log=stdout'], {
      env: { ...process.env, NGROK_AUTHTOKEN: authtoken },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let stderr = '';
    ngrokProcess.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
    ngrokProcess.on('error', (err) => {
      ngrokProcess = null;
      resolve({ ok: false, error: err.message });
    });
    ngrokProcess.on('exit', (code) => {
      if (code !== 0 && code !== null && !ngrokProcess) return;
      ngrokProcess = null;
      if (code !== 0) resolve({ ok: false, error: stderr.slice(-300) || 'ngrok exited.' });
    });

    getTunnelUrl()
      .then((url) => {
        if (url) resolve({ ok: true, url });
        else {
          if (ngrokProcess) ngrokProcess.kill();
          ngrokProcess = null;
          resolve({ ok: false, error: 'Could not get tunnel URL. Check authtoken and port ' + TALLY_PORT + '.' });
        }
      })
      .catch((err) => {
        if (ngrokProcess) ngrokProcess.kill();
        ngrokProcess = null;
        resolve({ ok: false, error: err.message });
      });
  });
});

ipcMain.handle('stop-tunnel', () => {
  if (ngrokProcess) {
    ngrokProcess.kill();
    ngrokProcess = null;
  }
  return true;
});

ipcMain.handle('open-gst-orbit', (_e, tunnelUrl) => {
  const url = `${APP_URL}/settings?tally_connector=${encodeURIComponent(tunnelUrl)}#preferences`;
  shell.openExternal(url);
});

ipcMain.handle('copy-url', (_e, text) => {
  const { clipboard } = require('electron');
  clipboard.writeText(text);
});

ipcMain.handle('get-app-url', () => APP_URL);
