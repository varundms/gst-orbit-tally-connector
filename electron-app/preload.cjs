const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('tallyConnector', {
  getStoredToken: () => ipcRenderer.invoke('get-stored-token'),
  saveToken: (token) => ipcRenderer.invoke('save-token', token),
  startTunnel: () => ipcRenderer.invoke('start-tunnel'),
  stopTunnel: () => ipcRenderer.invoke('stop-tunnel'),
  openGstOrbit: (url) => ipcRenderer.invoke('open-gst-orbit', url),
  copyUrl: (text) => ipcRenderer.invoke('copy-url', text),
  getAppUrl: () => ipcRenderer.invoke('get-app-url')
});
