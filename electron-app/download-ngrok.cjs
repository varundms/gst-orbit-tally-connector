/**
 * Downloads the Windows ngrok binary for bundling with the Electron app.
 * Run before electron-builder so ngrok.exe is included in extraResources.
 */
const https = require('https');
const fs = require('fs');
const path = require('path');

const NGROK_WIN_ZIP = 'https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-windows-amd64.zip';
const OUT_DIR = __dirname;
const ZIP_PATH = path.join(OUT_DIR, 'ngrok-win.zip');
const EXE_PATH = path.join(OUT_DIR, 'ngrok.exe');

function download(url) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(ZIP_PATH);
    https.get(url, { redirect: true }, (res) => {
      if (res.statusCode === 302 || res.statusCode === 301) {
        file.close();
        fs.unlink(ZIP_PATH, () => {});
        return download(res.headers.location).then(resolve).catch(reject);
      }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', (err) => { file.close(); fs.unlink(ZIP_PATH, () => {}); reject(err); });
  });
}

function unzip() {
  return new Promise((resolve, reject) => {
    const unzip = require('child_process').spawn(
      'powershell',
      ['-Command', `Expand-Archive -Path "${ZIP_PATH}" -DestinationPath "${OUT_DIR}" -Force`],
      { stdio: 'inherit', shell: true }
    );
    unzip.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error('Expand-Archive failed'));
    });
  });
}

async function main() {
  if (fs.existsSync(EXE_PATH)) {
    console.log('ngrok.exe already present, skip download.');
    process.exit(0);
    return;
  }
  console.log('Downloading ngrok for Windows...');
  await download(NGROK_WIN_ZIP);
  console.log('Extracting...');
  await unzip();
  function findExe(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isFile() && e.name.toLowerCase() === 'ngrok.exe') return full;
      if (e.isDirectory()) { const found = findExe(full); if (found) return found; }
    }
    return null;
  }
  const found = findExe(OUT_DIR);
  if (found && found !== EXE_PATH) fs.renameSync(found, EXE_PATH);
  try { fs.unlinkSync(ZIP_PATH); } catch (_) {}
  const dirs = fs.readdirSync(OUT_DIR, { withFileTypes: true }).filter((d) => d.isDirectory());
  for (const d of dirs) {
    try { fs.rmSync(path.join(OUT_DIR, d.name), { recursive: true }); } catch (_) {}
  }
  console.log('ngrok.exe ready.');
}

main().catch((err) => { console.error(err); process.exit(1); });
