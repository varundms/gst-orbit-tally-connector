# Tally Connector

Runs a tunnel to Tally on your PC and opens GST Orbit Settings with the connector URL pre-filled. One-time setup: run the app, click Save in the browser, then use "Fetch from Tally" anytime while the connector is running.

## Option A: Electron app (recommended – self-contained .exe)

The Electron app **bundles the ngrok binary** so users do not need to install ngrok separately. They only need a free ngrok authtoken (one-time signup at dashboard.ngrok.com).

### Build the Windows .exe

Build on **Windows** (PowerShell or Command Prompt). From the repo root:

```bash
cd electron-app
npm install
node download-ngrok.cjs
npm run build:dir
```

The first run of `node download-ngrok.cjs` downloads the Windows ngrok binary (requires PowerShell). The unpacked app (no installer) is in `electron-app/dist/win-unpacked/` – run **Tally Connector.exe** from there. To build the NSIS installer instead, run `npm run build` (if code signing fails with symlink errors, set `CSC_IDENTITY_AUTO_DISCOVERY=false` and run again).

**Releases:** Attach the built exe or installer to a [GitHub Release](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository) so users can download it. Then set `VITE_TALLY_CONNECTOR_DOWNLOAD_URL` in your GST Orbit app `.env` to the release asset URL.

### Run the app (development)

```bash
cd electron-app
npm install
node download-ngrok.cjs
npm start
```

### End-user flow (Electron app)

1. Download the **Tally Connector** app from the latest [Releases](https://github.com/varundms/gst-orbit-tally-connector/releases) (or run the built exe).
2. Get a free **ngrok authtoken** at [dashboard.ngrok.com](https://dashboard.ngrok.com/signup) (sign up once).
3. Open **Tally Prime**, load your company, go to **Exchange > Data Synchronization**, set to **Server**, port **9000**. Save.
4. Open **Tally Connector**, paste your authtoken, click **Save token**, then **Start tunnel**.
5. Click **Open GST Orbit Settings** (or copy the URL and paste in GST Orbit Settings). In the browser, click **Save** and **Test connection**.
6. Keep Tally Connector running and use **Fetch from Tally** in GST Orbit.

---

## Option B: Node script (no installer)

If you have Node.js and ngrok installed on your machine:

```bash
node index.mjs
```

**Prerequisites:** Node.js 18+, ngrok on PATH (install from [ngrok.com/download](https://ngrok.com/download)).

**Optional env vars:** `TALLY_PORT=9000`, `APP_URL=https://gstorbit.heyxia.io`

The script starts ngrok and opens the browser to GST Orbit Settings with the URL pre-filled. Click **Save** and **Test connection**. Keep the terminal open while using "Fetch from Tally".

### Build a standalone Node exe (ngrok still required on PATH)

```bash
npm install pkg --save-dev
npx pkg . --targets node18-win-x64 --output dist/TallyConnector.exe
```
