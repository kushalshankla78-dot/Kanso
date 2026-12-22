const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kansoAPI', {
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),
  setFullscreen: (flag) => ipcRenderer.invoke('window:set-fullscreen', flag),
  checkForUpdates: () => ipcRenderer.invoke('updater:check'),
  installUpdate: () => ipcRenderer.invoke('updater:install'),
  onUpdaterStatus: (cb) => {
    const handler = (_event, payload) => cb(payload);
    ipcRenderer.on('kanso:updater-status', handler);
    return () => ipcRenderer.removeListener('kanso:updater-status', handler);
  },
  isMaximized: () => ipcRenderer.invoke('window:is-maximized'),
  onMaximizedChange: (cb) => {
    const handler = (_event, isMax) => cb(isMax);
    ipcRenderer.on('window:maximized-change', handler);
    return () => ipcRenderer.removeListener('window:maximized-change', handler);
  },
  onOpenInNewTab: (cb) => {
    const handler = (_event, url) => cb(url);
    ipcRenderer.on('kanso:open-in-new-tab', handler);
    return () => ipcRenderer.removeListener('kanso:open-in-new-tab', handler);
  },
  onShortcut: (cb) => {
    const handler = (_event, payload) => cb(payload);
    ipcRenderer.on('kanso:shortcut', handler);
    return () => ipcRenderer.removeListener('kanso:shortcut', handler);
  },
  onDownloadUpdate: (cb) => {
    const handler = (_event, item) => cb(item);
    ipcRenderer.on('kanso:download-update', handler);
    return () => ipcRenderer.removeListener('kanso:download-update', handler);
  },
  onTargetUrl: (cb) => {
    const handler = (_event, payload) => cb(payload);
    ipcRenderer.on('kanso:target-url', handler);
    return () => ipcRenderer.removeListener('kanso:target-url', handler);
  },
  capturePage: (webContentsId) => ipcRenderer.invoke('page:capture', webContentsId),
  setAdBlock: (enabled) => ipcRenderer.invoke('adblock:set', enabled),
  openDownload: (filePath) => ipcRenderer.invoke('download:open', filePath),
  showDownloadInFolder: (filePath) => ipcRenderer.invoke('download:show', filePath),
  spotifyAuth: (authUrl, redirectUri) => ipcRenderer.invoke('spotify:auth', authUrl, redirectUri),
  clearPrivateSession: () => ipcRenderer.invoke('private:clear'),
});
