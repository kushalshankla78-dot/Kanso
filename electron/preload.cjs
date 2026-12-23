const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kansoAPI', {
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),
  setFullscreen: (flag) => ipcRenderer.invoke('window:set-fullscreen', flag),
  checkForUpdates: () => ipcRenderer.invoke('updater:check'),
  getUpdaterStatus: () => ipcRenderer.invoke('updater:get-status'),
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
  pauseDownload: (id) => ipcRenderer.invoke('download:pause', id),
  resumeDownload: (id) => ipcRenderer.invoke('download:resume', id),
  cancelDownload: (id) => ipcRenderer.invoke('download:cancel', id),
  encryptVault: (plainText) => ipcRenderer.invoke('vault:encrypt', plainText),
  decryptVault: (payload) => ipcRenderer.invoke('vault:decrypt', payload),
  onPermissionRequest: (cb) => {
    const handler = (_event, req) => cb(req);
    ipcRenderer.on('kanso:permission-request', handler);
    return () => ipcRenderer.removeListener('kanso:permission-request', handler);
  },
  respondPermission: (id, allow) => ipcRenderer.invoke('permission:respond', { id, allow }),
  onScreenShareRequest: (cb) => {
    const handler = (_event, req) => cb(req);
    ipcRenderer.on('kanso:screen-share-request', handler);
    return () => ipcRenderer.removeListener('kanso:screen-share-request', handler);
  },
  respondScreenShare: (id, sourceId) => ipcRenderer.invoke('screen-share:respond', { id, sourceId }),
  onCertError: (cb) => {
    const handler = (_event, info) => cb(info);
    ipcRenderer.on('kanso:cert-error', handler);
    return () => ipcRenderer.removeListener('kanso:cert-error', handler);
  },
  allowUnsafeHost: (host) => ipcRenderer.invoke('cert:allow-host', host),
  clearSiteData: (origin) => ipcRenderer.invoke('site:clear-data', origin),
  clearAllSiteData: () => ipcRenderer.invoke('data:clear-all'),
  spotifyAuth: (authUrl, redirectUri) => ipcRenderer.invoke('spotify:auth', authUrl, redirectUri),
  clearPrivateSession: () => ipcRenderer.invoke('private:clear'),
});
