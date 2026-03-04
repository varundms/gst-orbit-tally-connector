# Push this repo to GitHub

1. On GitHub, create a **new public repository** (no README, no .gitignore). Example name: `gst-orbit-tally-connector`.

2. From this folder run (replace `YOUR_USERNAME` and `REPO_NAME` with your GitHub username and repo name):

   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
   git branch -M main
   git push -u origin main
   ```

3. To add a download link in GST Orbit Settings: build the Windows exe (see README), create a [GitHub Release](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository), attach the exe or installer, then set `VITE_TALLY_CONNECTOR_DOWNLOAD_URL` in your GST Orbit app `.env` to the release asset URL (e.g. `https://github.com/YOUR_USERNAME/REPO_NAME/releases/download/v1.0.0/Tally.Connector.exe`).
