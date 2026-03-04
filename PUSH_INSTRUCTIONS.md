# Push this repo to GitHub

The remote is already set to `https://github.com/varundms/gst-orbit-tally-connector.git`.

1. On GitHub: [Create a new public repository](https://github.com/new) named **gst-orbit-tally-connector** (leave "Add a README" unchecked).

2. From this folder run:

   ```bash
   git push -u origin main
   ```

3. To add a download link in GST Orbit Settings: build the Windows exe (see README), create a [GitHub Release](https://github.com/varundms/gst-orbit-tally-connector/releases/new), attach the exe or installer, then set `VITE_TALLY_CONNECTOR_DOWNLOAD_URL` in your GST Orbit app `.env` to the release asset URL (e.g. `https://github.com/varundms/gst-orbit-tally-connector/releases/download/v1.0.0/Tally.Connector-1.0.0.exe`).
