const { app, BrowserWindow, clipboard, components, desktopCapturer, ipcMain, Menu, safeStorage, session, shell, webContents } = require('electron');
const { autoUpdater } = require('electron-updater');
const fs = require('fs');
const path = require('path');

let mainWindow = null;
let adBlockEnabled = true;
let lastUpdaterStatus = { state: 'idle' };
const activeDownloadItems = new Map();
const pendingPermissionResolvers = new Map();
const pendingScreenShareResolvers = new Map();
const allowedUnsafeHosts = new Set();
const RISKY_EXTS = new Set(['.exe', '.msi', '.bat', '.cmd', '.ps1', '.vbs', '.scr', '.com', '.pif']);

const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

app.commandLine.appendSwitch('disable-blink-features', 'AutomationControlled');

const AD_HOSTS = [
  'doubleclick.net',
  'googlesyndication.com',
  'googleadservices.com',
  'adservice.google.com',
  'google-analytics.com',
  'googletagmanager.com',
  'ads.yahoo.com',
  'adnxs.com',
  'taboola.com',
  'outbrain.com',
  'criteo.com',
  'scorecardresearch.com',
  'quantserve.com',
  'moatads.com',
  'zedo.com',
  'hotjar.com',
  'clarity.ms',
  'mixpanel.com',
  'segment.io',
  'amplitude.com',
  'cookielaw.org',
  'onetrust.com',
  'consensu.org',
];

function mapInputToShortcut(input) {
  if (input.type !== 'keyDown') return null;
  const ctrl = input.control || input.meta;
  const shift = input.shift;
  const alt = input.alt;
  const key = (input.key || '').toLowerCase();

  if (input.key === 'F11') return { action: 'toggle-fullscreen' };
  if (input.key === 'F12' || (ctrl && shift && key === 'i')) return { action: 'toggle-devtools' };
  if (input.key === 'F5' || (ctrl && shift && key === 'r')) return { action: 'hard-reload' };
  if (ctrl && key === 'r') return { action: 'reload' };
  if (alt && input.key === 'ArrowLeft') return { action: 'go-back' };
  if (alt && input.key === 'ArrowRight') return { action: 'go-forward' };

  if (ctrl && shift && key === 't') return { action: 'reopen-closed-tab' };
  if (ctrl && shift && key === 'n') return { action: 'new-private-tab' };
  if (ctrl && shift && key === 'l') return { action: 'lock-browser' };
  if (ctrl && shift && key === 'a') return { action: 'tab-search' };
  if (ctrl && shift && key === 'b') return { action: 'toggle-bookmarks-bar' };
  if (ctrl && shift && key === 'j') return { action: 'toggle-downloads' };
  if (ctrl && shift && input.key === 'Tab') return { action: 'prev-tab' };
  if (ctrl && input.key === 'Tab') return { action: 'next-tab' };

  if (ctrl && !shift && !alt && /^[1-9]$/.test(input.key)) {
    return { action: 'jump-tab', index: Number(input.key) - 1 };
  }

  if (ctrl && !shift && !alt) {
    if (key === 't') return { action: 'new-tab' };
    if (key === 'w') return { action: 'close-tab' };
    if (key === 'k' || key === 'l') return { action: 'focus-omnibox' };
    if (key === 'f') return { action: 'find-in-page' };
    if (key === 'd') return { action: 'bookmark-page' };
    if (key === 'h') return { action: 'open-history' };
    if (key === 'p') return { action: 'print-page' };
    if (key === 'b') return { action: 'toggle-sidebar' };
    if (key === '\\') return { action: 'toggle-split' };
    if (key === 'j') return { action: 'toggle-notes' };
    if (key === 'm') return { action: 'toggle-mind' };
    if (key === ',') return { action: 'toggle-settings' };
    if (key === '/') return { action: 'toggle-shortcuts' };
    if (key === '=' || key === '+') return { action: 'zoom-in' };
    if (key === '-') return { action: 'zoom-out' };
    if (key === '0') return { action: 'zoom-reset' };
  }

  if (input.key === 'Escape') return { action: 'escape' };
  return null;
}

function attachSessionHandlers(ses) {
  if (!ses || ses.__kansoConfigured) return;
  ses.__kansoConfigured = true;
  ses.setUserAgent(CHROME_UA);

  ses.setPermissionRequestHandler((wc, permission, callback, details) => {
    if (permission === 'fullscreen') return callback(true);
    const promptable = new Set(['media', 'geolocation', 'notifications', 'clipboard-read', 'clipboard-sanitized-write']);
    if (!promptable.has(permission)) return callback(false);

    const reqUrl = details?.requestingUrl || wc?.getURL?.() || '';
    let origin = reqUrl;
    try {
      origin = new URL(reqUrl).origin;
    } catch {}

    if (!mainWindow || mainWindow.isDestroyed()) return callback(false);

    const reqId = `perm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const timer = setTimeout(() => {
      if (pendingPermissionResolvers.has(reqId)) {
        pendingPermissionResolvers.delete(reqId);
        callback(false);
      }
    }, 30000);

    pendingPermissionResolvers.set(reqId, (allowed) => {
      clearTimeout(timer);
      callback(Boolean(allowed));
    });

    mainWindow.webContents.send('kanso:permission-request', {
      id: reqId,
      origin,
      permission,
    });
  });

  if (typeof ses.setDisplayMediaRequestHandler === 'function') {
    ses.setDisplayMediaRequestHandler(async (_request, callback) => {
      try {
        const sources = await desktopCapturer.getSources({
          types: ['screen', 'window'],
          thumbnailSize: { width: 240, height: 150 },
        });
        if (!sources.length || !mainWindow || mainWindow.isDestroyed()) {
          return callback({});
        }
        const reqId = `ss-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        pendingScreenShareResolvers.set(reqId, (selectedId) => {
          const picked = sources.find((s) => s.id === selectedId);
          if (picked) callback({ video: picked, audio: 'loopback' });
          else callback({});
        });
        mainWindow.webContents.send('kanso:screen-share-request', {
          id: reqId,
          sources: sources.map((s) => ({
            id: s.id,
            name: s.name,
            thumbnail: s.thumbnail?.toDataURL?.() || '',
          })),
        });
      } catch {
        callback({});
      }
    });
  }

  // Strip Electron token from sec-ch-ua headers so sites see standard Chrome
  ses.webRequest.onBeforeSendHeaders((details, callback) => {
    const headers = { ...details.requestHeaders };
    if (headers['sec-ch-ua']) {
      headers['sec-ch-ua'] = '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"';
    }
    if (headers['User-Agent']) {
      headers['User-Agent'] = CHROME_UA;
    }
    callback({ requestHeaders: headers });
  });

  // Lightweight Ad & Tracker blocker
  ses.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (details, callback) => {
    if (!adBlockEnabled) return callback({ cancel: false });
    try {
      const hostname = new URL(details.url).hostname.toLowerCase();
      const blocked = AD_HOSTS.some((h) => hostname === h || hostname.endsWith(`.${h}`));
      return callback({ cancel: blocked });
    } catch {
      return callback({ cancel: false });
    }
  });

  // Real Chrome-style Downloads tracking with Speed, ETA, Pause/Resume/Cancel & Risky File Guard
  ses.on('will-download', (_event, item) => {
    const id = `dl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const filename = item.getFilename();
    const ext = path.extname(filename || '').toLowerCase();
    const isRisky = RISKY_EXTS.has(ext);
    const downloadsDir = app.getPath('downloads');
    const savePath = path.join(downloadsDir, filename);
    item.setSavePath(savePath);
    activeDownloadItems.set(id, item);

    let lastBytes = 0;
    let lastTime = Date.now();
    let speedBps = 0;

    const emitState = (state) => {
      const now = Date.now();
      const receivedBytes = item.getReceivedBytes();
      const totalBytes = item.getTotalBytes();
      const dt = (now - lastTime) / 1000;
      if (dt >= 0.35 && state === 'progressing') {
        speedBps = Math.max(0, Math.round((receivedBytes - lastBytes) / dt));
        lastBytes = receivedBytes;
        lastTime = now;
      }
      const etaSeconds =
        speedBps > 0 && totalBytes > receivedBytes
          ? Math.round((totalBytes - receivedBytes) / speedBps)
          : null;

      mainWindow?.webContents.send('kanso:download-update', {
        id,
        filename,
        url: item.getURL(),
        savePath: item.getSavePath(),
        receivedBytes,
        totalBytes,
        state,
        isPaused: item.isPaused(),
        speedBps,
        etaSeconds,
        isRisky,
        startedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    };

    emitState('progressing');
    item.on('updated', (_e, state) => emitState(state));
    item.once('done', (_e, state) => {
      activeDownloadItems.delete(id);
      emitState(state);
    });
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1380,
    height: 860,
    minWidth: 960,
    minHeight: 620,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#05070d',
    icon: path.join(__dirname, '../public/kanso-icon.png'),
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('maximize', () => {
    mainWindow?.webContents.send('window:maximized-change', true);
  });

  mainWindow.on('unmaximize', () => {
    mainWindow?.webContents.send('window:maximized-change', false);
  });

  mainWindow.webContents.on('before-input-event', (event, input) => {
    const shortcut = mapInputToShortcut(input);
    if (shortcut) {
      event.preventDefault();
      mainWindow?.webContents.send('kanso:shortcut', shortcut);
    }
  });

  if (!app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

// Intercept popups & global keyboard shortcuts inside EVERY <webview>
app.on('web-contents-created', (_event, contents) => {
  if (contents.getType() === 'webview') {
    contents.setWindowOpenHandler(({ url }) => {
      if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
        mainWindow?.webContents.send('kanso:open-in-new-tab', url);
      }
      return { action: 'deny' };
    });

    contents.on('before-input-event', (event, input) => {
      const shortcut = mapInputToShortcut(input);
      if (shortcut) {
        event.preventDefault();
        mainWindow?.webContents.send('kanso:shortcut', shortcut);
      }
    });

    contents.on('update-target-url', (_e, url) => {
      mainWindow?.webContents.send('kanso:target-url', { url: url || '' });
    });

    // Chrome-style right-click context menu inside webpages
    contents.on('context-menu', (_e, params) => {
      const template = [];
      if (params.linkURL) {
        template.push(
          {
            label: 'Open Link in New Kanso Tab',
            click: () => mainWindow?.webContents.send('kanso:open-in-new-tab', params.linkURL),
          },
          {
            label: 'Copy Clean Link (Strip Trackers)',
            click: () => {
              try {
                const u = new URL(params.linkURL);
                ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid', 'mc_cid', 'mc_eid'].forEach((p) => u.searchParams.delete(p));
                clipboard.writeText(u.toString());
              } catch {
                clipboard.writeText(params.linkURL);
              }
            },
          }
        );
        template.push({ type: 'separator' });
      }
      if (params.hasImageContents && params.srcURL) {
        template.push({
          label: 'Save Image As...',
          click: () => contents.downloadURL(params.srcURL),
        });
        template.push({ type: 'separator' });
      }
      if (params.isEditable) {
        template.push({ role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' });
      } else if (params.selectionText) {
        const snippet = params.selectionText.trim().slice(0, 32);
        template.push({ role: 'copy' });
        template.push({
          label: `Search Google for "${snippet}${params.selectionText.trim().length > 32 ? '...' : ''}"`,
          click: () =>
            mainWindow?.webContents.send(
              'kanso:open-in-new-tab',
              `https://www.google.com/search?q=${encodeURIComponent(params.selectionText.trim())}`
            ),
        });
      }
      template.push(
        { type: 'separator' },
        { label: 'Back', enabled: contents.canGoBack(), click: () => contents.goBack() },
        { label: 'Forward', enabled: contents.canGoForward(), click: () => contents.goForward() },
        { label: 'Reload', click: () => contents.reload() },
        {
          label: 'Open in System Browser',
          click: () => {
            const target = params.linkURL || contents.getURL();
            if (target && /^https?:\/\//i.test(target)) shell.openExternal(target);
          },
        },
        { type: 'separator' },
        { label: 'Inspect Element', click: () => contents.inspectElement(params.x, params.y) }
      );
      Menu.buildFromTemplate(template).popup({ window: mainWindow || undefined });
    });
  }
});

ipcMain.on('window:minimize', () => mainWindow?.minimize());
ipcMain.on('window:maximize', () => {
  if (!mainWindow) return;
  if (mainWindow.isMaximized()) mainWindow.unmaximize();
  else mainWindow.maximize();
});
ipcMain.on('window:close', () => mainWindow?.close());
ipcMain.handle('window:is-maximized', () => (mainWindow ? mainWindow.isMaximized() : false));
ipcMain.handle('window:set-fullscreen', (_e, flag) => {
  if (!mainWindow) return false;
  mainWindow.setFullScreen(Boolean(flag));
  return mainWindow.isFullScreen();
});
ipcMain.handle('updater:get-status', () => lastUpdaterStatus);

ipcMain.handle('updater:check', async () => {
  if (!app.isPackaged) {
    lastUpdaterStatus = { state: 'error', message: 'Auto-update only runs in installed app' };
    mainWindow?.webContents.send('kanso:updater-status', lastUpdaterStatus);
    return lastUpdaterStatus;
  }
  try {
    lastUpdaterStatus = { state: 'checking' };
    mainWindow?.webContents.send('kanso:updater-status', lastUpdaterStatus);
    await autoUpdater.checkForUpdatesAndNotify();
    return { status: 'checking' };
  } catch (err) {
    lastUpdaterStatus = { state: 'error', message: err?.message || 'Update check failed' };
    mainWindow?.webContents.send('kanso:updater-status', lastUpdaterStatus);
    return { status: 'error' };
  }
});
ipcMain.handle('updater:install', () => {
  autoUpdater.quitAndInstall();
});
ipcMain.handle('page:capture', async (_e, wcId) => {
  try {
    const wc = wcId ? webContents.fromId(wcId) : mainWindow?.webContents;
    if (!wc) return { ok: false };
    const image = await wc.capturePage();
    const outPath = path.join(app.getPath('downloads'), `Kanso-Screenshot-${Date.now()}.png`);
    fs.writeFileSync(outPath, image.toPNG());
    shell.showItemInFolder(outPath);
    return { ok: true, path: outPath };
  } catch {
    return { ok: false };
  }
});

ipcMain.handle('private:clear', async () => {
  try {
    const privSession = session.fromPartition('kanso-incognito');
    await privSession.clearStorageData();
    await privSession.clearCache();
    return true;
  } catch {
    return false;
  }
});

ipcMain.handle('adblock:set', (_event, enabled) => {
  adBlockEnabled = Boolean(enabled);
  return adBlockEnabled;
});

ipcMain.handle('download:open', async (_event, filePath) => {
  if (filePath) await shell.openPath(filePath);
});

ipcMain.handle('download:show', (_event, filePath) => {
  if (filePath) shell.showItemInFolder(filePath);
});

ipcMain.handle('download:pause', (_event, id) => {
  const item = activeDownloadItems.get(id);
  if (item && !item.isPaused()) item.pause();
  return Boolean(item?.isPaused());
});

ipcMain.handle('download:resume', (_event, id) => {
  const item = activeDownloadItems.get(id);
  if (item && item.canResume()) item.resume();
  return Boolean(item && !item.isPaused());
});

ipcMain.handle('download:cancel', (_event, id) => {
  const item = activeDownloadItems.get(id);
  if (item) {
    item.cancel();
    activeDownloadItems.delete(id);
  }
  return true;
});

ipcMain.handle('vault:encrypt', (_event, plainText) => {
  try {
    if (safeStorage.isEncryptionAvailable()) {
      const buf = safeStorage.encryptString(String(plainText));
      return { encrypted: true, data: buf.toString('base64') };
    }
  } catch {}
  return { encrypted: false, data: String(plainText) };
});

ipcMain.handle('vault:decrypt', (_event, payload) => {
  try {
    if (payload?.encrypted && safeStorage.isEncryptionAvailable()) {
      return safeStorage.decryptString(Buffer.from(payload.data, 'base64'));
    }
    return payload?.data || '';
  } catch {
    return '';
  }
});

ipcMain.handle('permission:respond', (_event, { id, allow }) => {
  const resolver = pendingPermissionResolvers.get(id);
  if (resolver) {
    pendingPermissionResolvers.delete(id);
    resolver(Boolean(allow));
  }
  return true;
});

ipcMain.handle('screen-share:respond', (_event, { id, sourceId }) => {
  const resolver = pendingScreenShareResolvers.get(id);
  if (resolver) {
    pendingScreenShareResolvers.delete(id);
    resolver(sourceId || null);
  }
  return true;
});

ipcMain.handle('cert:allow-host', (_event, host) => {
  if (host) allowedUnsafeHosts.add(String(host).toLowerCase());
  return true;
});

ipcMain.handle('site:clear-data', async (_event, origin) => {
  try {
    const ses = session.fromPartition('persist:kanso');
    if (origin) await ses.clearStorageData({ origin });
    return true;
  } catch {
    return false;
  }
});

ipcMain.handle('data:clear-all', async () => {
  try {
    const ses = session.fromPartition('persist:kanso');
    await ses.clearStorageData();
    await ses.clearCache();
    return true;
  } catch {
    return false;
  }
});

app.on('certificate-error', (event, wc, url, error, certificate, callback) => {
  let host = '';
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {}
  if (host && allowedUnsafeHosts.has(host)) {
    event.preventDefault();
    return callback(true);
  }
  event.preventDefault();
  callback(false);
  mainWindow?.webContents.send('kanso:cert-error', {
    webContentsId: wc?.id,
    url,
    host,
    error,
    issuer: certificate?.issuerName || 'Unknown Issuer',
  });
});

// Handle Spotify OAuth PKCE popup inside Electron
ipcMain.handle('spotify:auth', async (_event, authUrl, redirectUri) => {
  return new Promise((resolve) => {
    const authWin = new BrowserWindow({
      width: 500,
      height: 700,
      parent: mainWindow || undefined,
      modal: true,
      autoHideMenuBar: true,
      backgroundColor: '#09090b',
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
      },
    });

    let settled = false;
    const checkUrl = (url) => {
      if (settled || !url.startsWith(redirectUri)) return;
      settled = true;
      try {
        const parsed = new URL(url);
        const code = parsed.searchParams.get('code');
        const error = parsed.searchParams.get('error');
        authWin.close();
        resolve({ code, error });
      } catch {
        authWin.close();
        resolve({ error: 'Invalid callback URL' });
      }
    };

    authWin.webContents.on('will-redirect', (_e, url) => checkUrl(url));
    authWin.webContents.on('will-navigate', (_e, url) => checkUrl(url));
    authWin.on('closed', () => {
      if (!settled) {
        settled = true;
        resolve({ error: 'Cancelled' });
      }
    });

    authWin.loadURL(authUrl);
  });
});

app.whenReady().then(async () => {
  if (components && typeof components.whenReady === 'function') {
    await components.whenReady().catch(() => {});
  }
  attachSessionHandlers(session.fromPartition('persist:kanso'));
  attachSessionHandlers(session.fromPartition('kanso-incognito'));
  createWindow();

  if (app.isPackaged) {
    const sendUpdater = (payload) => {
      lastUpdaterStatus = payload;
      mainWindow?.webContents.send('kanso:updater-status', payload);
    };
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.on('checking-for-update', () => sendUpdater({ state: 'checking' }));
    autoUpdater.on('update-available', (info) =>
      sendUpdater({ state: 'downloading', version: info?.version || '', percent: 0 })
    );
    autoUpdater.on('update-not-available', () =>
      sendUpdater({ state: 'up-to-date', version: app.getVersion() })
    );
    autoUpdater.on('download-progress', (p) =>
      sendUpdater({
        state: 'downloading',
        percent: Math.round(p?.percent || 0),
        bytesPerSecond: p?.bytesPerSecond || 0,
      })
    );
    autoUpdater.on('update-downloaded', (info) =>
      sendUpdater({ state: 'ready', version: info?.version || '', percent: 100 })
    );
    autoUpdater.on('error', (err) =>
      sendUpdater({ state: 'error', message: err?.message || 'Update check failed' })
    );

    mainWindow?.webContents.once('did-finish-load', () => {
      setTimeout(() => {
        autoUpdater.checkForUpdatesAndNotify().catch(() => {});
      }, 1500);
    });
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
