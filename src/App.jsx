import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Minimize2 } from 'lucide-react';
import {
  THEMES,
  ACCENTS,
  FONTS,
  WALLPAPERS,
  DEFAULT_WORKSPACES,
  DEFAULT_SHORTCUTS,
  normalizeUrl,
} from './data/defaults';
import {
  getBackendWs,
  getAuthToken,
  setAuthToken,
  authMe,
  fetchPairingInfo,
  fetchDropItems,
  fetchCloudBookmarks,
  saveCloudBookmarks,
  uploadDropFile,
  sendDropNote,
  deleteDropItem,
  recordHistory,
} from './utils/backend';
import LiquidCanvas from './components/LiquidCanvas';
import OpeningAnimation from './components/OpeningAnimation';
import TopBar from './components/TopBar';
import Sidebar from './components/Sidebar';
import FloatingDock from './components/FloatingDock';
import NewTabPage from './components/NewTabPage';
import CommandPalette from './components/CommandPalette';
import AICopilotDrawer from './components/AICopilotDrawer';
import DropZoneDrawer from './components/DropZoneDrawer';
import FocusDrawer from './components/FocusDrawer';
import NotesDrawer from './components/NotesDrawer';
import DownloadsDrawer from './components/DownloadsDrawer';
import SpotifyPlayer from './components/SpotifyPlayer';
import FindBar from './components/FindBar';
import BookmarksBar from './components/BookmarksBar';
import HistoryModal from './components/HistoryModal';
import SettingsModal from './components/SettingsModal';
import ShortcutsModal from './components/ShortcutsModal';
import ReaderModal from './components/ReaderModal';
import PasswordModal from './components/PasswordModal';
import TabSearchModal from './components/TabSearchModal';
import PageToolsModal from './components/PageToolsModal';
import OfflineDinoGame from './components/OfflineDinoGame';
import HorizontalTabBar from './components/HorizontalTabBar';
import AuthModal from './components/AuthModal';
import AdminModal from './components/AdminModal';
import {
  SPOTIFY_REDIRECT_URI,
  PRESET_PLAYLISTS,
  generateCodeVerifier,
  buildSpotifyAuthUrl,
  exchangeSpotifyCode,
  refreshSpotifyToken,
  fetchSpotifyPlayback,
  controlSpotifyPlayback,
} from './utils/spotify';

function makeTab(workspaceId, url = 'kanso://newtab', isPrivate = false) {
  return {
    id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    workspaceId,
    url,
    title: isPrivate && url === 'kanso://newtab' ? 'Private Tab' : url === 'kanso://newtab' ? 'New Tab' : url,
    favicon: '',
    isPrivate,
    loading: false,
    canGoBack: false,
    canGoForward: false,
  };
}

export default function App() {
  const [themeId, setThemeId] = useState(() => localStorage.getItem('kanso_theme') || 'liquidLight');
  const [accentId, setAccentId] = useState(() => localStorage.getItem('kanso_accent') || 'blue');
  const [fontId, setFontId] = useState(() => localStorage.getItem('kanso_font') || 'outfit');
  const [wallpaperId, setWallpaperId] = useState(
    () =>
      localStorage.getItem('kanso_wallpaper') ||
      WALLPAPERS.find((w) => w.name === 'Charcoal Velvet')?.id ||
      WALLPAPERS[0].id
  );
  const [customWallpaperUrl, setCustomWallpaperUrl] = useState(() => localStorage.getItem('kanso_custom_wp') || '');
  const [glassOpacity, setGlassOpacity] = useState(() => Number(localStorage.getItem('kanso_glass_opacity') || 90));
  const [ambientGlow, setAmbientGlow] = useState(() => localStorage.getItem('kanso_ambient') !== 'false');
  const [showDock, setShowDock] = useState(() => localStorage.getItem('kanso_show_dock') === 'true');
  const [searchEngineId, setSearchEngineId] = useState(() => localStorage.getItem('kanso_search_engine') || 'google');
  const [musicWidgetMode, setMusicWidgetMode] = useState(() => localStorage.getItem('kanso_music_widget') || 'spotify');
  const [tabLayout, setTabLayout] = useState(() => localStorage.getItem('kanso_tab_layout') || 'vertical');
  const [zenFullscreen, setZenFullscreen] = useState(false);
  const [updateStatus, setUpdateStatus] = useState({ state: 'idle' });
  const [clockConfig, setClockConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('kanso_clock_config');
      return saved ? JSON.parse(saved) : { size: 68, font: 'Outfit', liquidness: 60, showStatusPill: true, showGreeting: true, showShortcuts: true };
    } catch {
      return { size: 68, font: 'Outfit', liquidness: 60, showStatusPill: true, showGreeting: true, showShortcuts: true };
    }
  });
  const [sleepingTabs, setSleepingTabs] = useState(() => localStorage.getItem('kanso_sleeping_tabs') !== 'false');
  const [antiFingerprint, setAntiFingerprint] = useState(() => localStorage.getItem('kanso_anti_fp') !== 'false');
  const [cookieBlocker, setCookieBlocker] = useState(() => localStorage.getItem('kanso_cookie_block') !== 'false');
  const [readerOpen, setReaderOpen] = useState(false);
  const [readerArticle, setReaderArticle] = useState({ title: '', content: '', url: '' });
  const [passwordsOpen, setPasswordsOpen] = useState(false);
  const [passwords, setPasswords] = useState(() => {
    try {
      const saved = localStorage.getItem('kanso_passwords');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [tabSearchOpen, setTabSearchOpen] = useState(false);
  const [pageToolsOpen, setPageToolsOpen] = useState(false);
  const [hoverTargetUrl, setHoverTargetUrl] = useState('');
  const [clipboardHistory, setClipboardHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('kanso_clipboard');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem('kanso_gemini_key') || '');

  const [shortcuts, setShortcuts] = useState(() => {
    try {
      const saved = localStorage.getItem('kanso_shortcuts');
      return saved ? JSON.parse(saved) : DEFAULT_SHORTCUTS;
    } catch {
      return DEFAULT_SHORTCUTS;
    }
  });

  const [workspaces, setWorkspaces] = useState(DEFAULT_WORKSPACES);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(DEFAULT_WORKSPACES[0].id);
  const [workspaceSeconds, setWorkspaceSeconds] = useState(() =>
    Object.fromEntries(DEFAULT_WORKSPACES.map((w) => [w.id, 0]))
  );

  const [tabs, setTabs] = useState(() => {
    try {
      const saved = localStorage.getItem('kanso_session_tabs');
      const parsed = saved ? JSON.parse(saved) : null;
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((t) => ({ ...makeTab(t.workspaceId, t.url, false), ...t, loading: false, sleeping: false }));
      }
    } catch {}
    return [makeTab(DEFAULT_WORKSPACES[0].id, 'kanso://newtab')];
  });
  const [closedTabs, setClosedTabs] = useState([]);
  const [activeTabId, setActiveTabId] = useState(() => tabs[0]?.id);
  const [splitTabId, setSplitTabId] = useState(null);

  // Chrome-Grade Browser Essentials
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const saved = localStorage.getItem('kanso_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [bookmarksBarOpen, setBookmarksBarOpen] = useState(() => localStorage.getItem('kanso_bm_bar') === 'true');
  const [adBlock, setAdBlock] = useState(() => localStorage.getItem('kanso_adblock') !== 'false');
  const [localHistory, setLocalHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('kanso_local_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [downloads, setDownloads] = useState([]);
  const [findOpen, setFindOpen] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [findMatches, setFindMatches] = useState({ activeMatchOrdinal: 0, matches: 0 });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [zoomMap, setZoomMap] = useState({});
  const shortcutHandlerRef = useRef(null);

  const [sidebarPinned, setSidebarPinned] = useState(false);
  const [sidebarHover, setSidebarHover] = useState(false);
  const [dockHover, setDockHover] = useState(false);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [rightPanel, setRightPanel] = useState(null); // 'ai' | 'drop' | 'focus' | 'notes' | 'spotify' | null
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [showOpening, setShowOpening] = useState(true);

  // Cloud Account & Sync State
  const [authToken, setAuthTokenState] = useState(() => getAuthToken());
  const [currentUser, setCurrentUser] = useState(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [mobileCount, setMobileCount] = useState(0);
  const [pairingInfo, setPairingInfo] = useState(null);
  const [dropItems, setDropItems] = useState([]);
  const wsRef = useRef(null);
  const remoteActionRef = useRef(null);

  // Spotify Sync State
  const [spotifyClientId, setSpotifyClientId] = useState(() => localStorage.getItem('kanso_sp_client_id') || '');
  const [spotifyTokens, setSpotifyTokens] = useState(() => {
    try {
      const saved = localStorage.getItem('kanso_sp_tokens');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [spotifyEmbedUrl, setSpotifyEmbedUrl] = useState(
    () => localStorage.getItem('kanso_sp_embed') || PRESET_PLAYLISTS[0].url
  );
  const [spotifyPlayback, setSpotifyPlayback] = useState(null);

  const webviewRefs = useRef({});
  const tabsRef = useRef(tabs);
  tabsRef.current = tabs;
  const theme = THEMES[themeId] || THEMES.liquidDark;
  const accent = ACCENTS.find((a) => a.id === accentId) || ACCENTS[0];
  const activeWallpaper = WALLPAPERS.find((w) => w.id === wallpaperId) || WALLPAPERS[0];

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0];
  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const isNewTab = !activeTab || activeTab.url === 'kanso://newtab';
  const isBookmarked = Boolean(
    activeTab && !isNewTab && bookmarks.some((b) => b.url === activeTab.url)
  );
  const activeZoom = zoomMap[activeTab?.id] || 1.0;

  useEffect(() => {
    localStorage.setItem('kanso_bookmarks', JSON.stringify(bookmarks));
    if (authToken && backendOnline) {
      saveCloudBookmarks(bookmarks).catch(() => {});
    }
  }, [bookmarks, authToken, backendOnline]);

  useEffect(() => {
    localStorage.setItem('kanso_bm_bar', String(bookmarksBarOpen));
  }, [bookmarksBarOpen]);

  useEffect(() => {
    localStorage.setItem('kanso_adblock', String(adBlock));
    window.kansoAPI?.setAdBlock?.(adBlock);
  }, [adBlock]);

  useEffect(() => {
    localStorage.setItem('kanso_local_history', JSON.stringify(localHistory.slice(0, 200)));
  }, [localHistory]);

  useEffect(() => {
    if (!window.kansoAPI?.onDownloadUpdate) return;
    return window.kansoAPI.onDownloadUpdate((item) => {
      setDownloads((prev) => {
        const exists = prev.some((d) => d.id === item.id);
        return exists ? prev.map((d) => (d.id === item.id ? item : d)) : [item, ...prev];
      });
    });
  }, []);

  useEffect(() => {
    localStorage.setItem('kanso_theme', themeId);
  }, [themeId]);

  useEffect(() => {
    localStorage.setItem('kanso_accent', accentId);
  }, [accentId]);

  useEffect(() => {
    localStorage.setItem('kanso_gemini_key', geminiKey);
  }, [geminiKey]);

  useEffect(() => {
    localStorage.setItem('kanso_ambient', String(ambientGlow));
  }, [ambientGlow]);

  useEffect(() => {
    localStorage.setItem('kanso_show_dock', String(showDock));
  }, [showDock]);

  useEffect(() => {
    localStorage.setItem('kanso_search_engine', searchEngineId);
  }, [searchEngineId]);

  useEffect(() => {
    localStorage.setItem('kanso_music_widget', musicWidgetMode);
  }, [musicWidgetMode]);

  useEffect(() => {
    localStorage.setItem('kanso_tab_layout', tabLayout);
  }, [tabLayout]);

  useEffect(() => {
    localStorage.setItem('kanso_clock_config', JSON.stringify(clockConfig));
  }, [clockConfig]);

  useEffect(() => {
    const off = window.kansoAPI?.onUpdaterStatus?.((payload) => {
      if (payload) setUpdateStatus(payload);
    });
    return () => off?.();
  }, []);

  useEffect(() => {
    localStorage.setItem('kanso_sleeping_tabs', String(sleepingTabs));
  }, [sleepingTabs]);

  useEffect(() => {
    localStorage.setItem('kanso_anti_fp', String(antiFingerprint));
  }, [antiFingerprint]);

  useEffect(() => {
    localStorage.setItem('kanso_cookie_block', String(cookieBlocker));
  }, [cookieBlocker]);

  useEffect(() => {
    localStorage.setItem('kanso_passwords', JSON.stringify(passwords));
  }, [passwords]);

  useEffect(() => {
    localStorage.setItem('kanso_clipboard', JSON.stringify(clipboardHistory.slice(0, 15)));
  }, [clipboardHistory]);

  // Persist open non-private tabs for "Continue where you left off"
  useEffect(() => {
    const clean = tabs
      .filter((t) => !t.isPrivate)
      .map(({ id, workspaceId, url, title, pinned, tagColor }) => ({ id, workspaceId, url, title, pinned, tagColor }));
    localStorage.setItem('kanso_session_tabs', JSON.stringify(clean));
  }, [tabs]);

  // Bottom-left link hover preview
  useEffect(() => {
    const off = window.kansoAPI?.onTargetUrl?.(({ url }) => setHoverTargetUrl(url || ''));
    return () => off?.();
  }, []);

  // Wake active tab and update lastActiveAt; sleep inactive background tabs after 5 mins
  useEffect(() => {
    if (!activeTabId) return;
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTabId ? { ...t, sleeping: false, lastActiveAt: Date.now() } : t
      )
    );
  }, [activeTabId]);

  useEffect(() => {
    if (!sleepingTabs) {
      setTabs((prev) => prev.map((t) => (t.sleeping ? { ...t, sleeping: false } : t)));
      return;
    }
    const id = setInterval(() => {
      const now = Date.now();
      setTabs((prev) =>
        prev.map((t) => {
          if (t.id === activeTabId || t.id === splitTabId || t.url === 'kanso://newtab' || t.sleeping) {
            return t;
          }
          const last = t.lastActiveAt || now;
          return now - last > 5 * 60 * 1000 ? { ...t, sleeping: true } : t;
        })
      );
    }, 60000);
    return () => clearInterval(id);
  }, [sleepingTabs, activeTabId, splitTabId]);

  useEffect(() => {
    localStorage.setItem('kanso_wallpaper', wallpaperId);
  }, [wallpaperId]);

  useEffect(() => {
    localStorage.setItem('kanso_custom_wp', customWallpaperUrl);
  }, [customWallpaperUrl]);

  useEffect(() => {
    localStorage.setItem('kanso_glass_opacity', String(glassOpacity));
    const blurPx = Math.round(12 + (glassOpacity / 100) * 44);
    document.documentElement.style.setProperty('--kanso-blur', `${blurPx}px`);
  }, [glassOpacity]);

  useEffect(() => {
    document.documentElement.style.setProperty('--kanso-accent', accent.hex);
  }, [accent.hex]);

  useEffect(() => {
    localStorage.setItem('kanso_font', fontId);
    const chosen = FONTS.find((f) => f.id === fontId) || FONTS[0];
    document.documentElement.style.setProperty('--kanso-ui-font', `'${chosen.ui}'`);
    document.documentElement.style.setProperty('--kanso-display-font', `'${chosen.display}'`);
  }, [fontId]);

  useEffect(() => {
    localStorage.setItem('kanso_shortcuts', JSON.stringify(shortcuts));
  }, [shortcuts]);

  useEffect(() => {
    localStorage.setItem('kanso_sp_client_id', spotifyClientId);
  }, [spotifyClientId]);

  useEffect(() => {
    if (spotifyTokens) {
      localStorage.setItem('kanso_sp_tokens', JSON.stringify(spotifyTokens));
    } else {
      localStorage.removeItem('kanso_sp_tokens');
    }
  }, [spotifyTokens]);

  useEffect(() => {
    localStorage.setItem('kanso_sp_embed', spotifyEmbedUrl);
  }, [spotifyEmbedUrl]);

  // Live Spotify Playback Polling
  useEffect(() => {
    if (!spotifyTokens?.accessToken) {
      setSpotifyPlayback(null);
      return;
    }

    let cancelled = false;
    const poll = async () => {
      try {
        let activeTokens = spotifyTokens;
        if (Date.now() > (activeTokens.expiresAt || 0) - 60000 && activeTokens.refreshToken && spotifyClientId) {
          activeTokens = await refreshSpotifyToken(spotifyClientId, activeTokens.refreshToken);
          if (!cancelled) setSpotifyTokens(activeTokens);
        }
        const pb = await fetchSpotifyPlayback(activeTokens.accessToken);
        if (!cancelled) setSpotifyPlayback(pb);
      } catch (err) {
        if (err.message === 'UNAUTHORIZED' && spotifyTokens.refreshToken && spotifyClientId) {
          try {
            const refreshed = await refreshSpotifyToken(spotifyClientId, spotifyTokens.refreshToken);
            if (!cancelled) setSpotifyTokens(refreshed);
          } catch {
            if (!cancelled) setSpotifyTokens(null);
          }
        }
      }
    };

    poll();
    const id = setInterval(poll, 2500);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [spotifyTokens, spotifyClientId]);

  const handleSpotifyConnect = async (clientId) => {
    setSpotifyClientId(clientId);
    if (!window.kansoAPI?.spotifyAuth) {
      throw new Error('Spotify OAuth requires running inside the Kanso desktop window.');
    }
    const verifier = generateCodeVerifier();
    const authUrl = await buildSpotifyAuthUrl(clientId, verifier);
    const result = await window.kansoAPI.spotifyAuth(authUrl, SPOTIFY_REDIRECT_URI);
    if (result?.error || !result?.code) {
      throw new Error(result?.error || 'Authorization cancelled');
    }
    const tokens = await exchangeSpotifyCode(clientId, result.code, verifier);
    setSpotifyTokens(tokens);
  };

  const handleSpotifyDisconnect = () => {
    setSpotifyTokens(null);
    setSpotifyPlayback(null);
  };

  const handleSpotifyControl = async (action) => {
    if (!spotifyTokens?.accessToken) return;
    await controlSpotifyPlayback(spotifyTokens.accessToken, action);
    setTimeout(async () => {
      try {
        const pb = await fetchSpotifyPlayback(spotifyTokens.accessToken);
        setSpotifyPlayback(pb);
      } catch {}
    }, 350);
  };

  const spotifyState = {
    connected: Boolean(spotifyTokens?.accessToken),
    clientId: spotifyClientId,
    embedUrl: spotifyEmbedUrl,
    playback: spotifyPlayback,
  };

  // Track active workspace focus time
  useEffect(() => {
    const id = setInterval(() => {
      setWorkspaceSeconds((prev) => ({
        ...prev,
        [activeWorkspaceId]: (prev[activeWorkspaceId] || 0) + 1,
      }));
    }, 1000);
    return () => clearInterval(id);
  }, [activeWorkspaceId]);

  const refreshPairingAndDrops = async () => {
    if (!authToken) {
      setBackendOnline(false);
      return;
    }
    try {
      const [me, pair, drops, cloudBm] = await Promise.all([
        authMe(),
        fetchPairingInfo(),
        fetchDropItems(),
        fetchCloudBookmarks().catch(() => ({ bookmarks: [] })),
      ]);
      setCurrentUser(me.user);
      setPairingInfo(pair);
      setDropItems(drops.items || []);
      if (cloudBm.bookmarks?.length && bookmarks.length === 0) {
        setBookmarks(cloudBm.bookmarks);
      }
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  };

  // Authenticated WebSocket Real-Time Sync & Remote Control Listener
  useEffect(() => {
    if (!authToken) {
      setCurrentUser(null);
      setBackendOnline(false);
      setMobileCount(0);
      setDropItems([]);
      wsRef.current?.close();
      wsRef.current = null;
      return;
    }

    let closed = false;
    let reconnectTimer = null;

    const connect = () => {
      try {
        const ws = new WebSocket(getBackendWs(authToken));
        wsRef.current = ws;

        ws.onopen = () => {
          setBackendOnline(true);
          refreshPairingAndDrops();
        };

        ws.onmessage = (ev) => {
          try {
            const msg = JSON.parse(ev.data);
            if (msg.type === 'device_status') {
              setMobileCount(msg.mobileCount || 0);
            } else if (msg.type === 'drop_added' && msg.item) {
              setDropItems((prev) => [msg.item, ...prev.filter((d) => d.id !== msg.item.id)]);
            } else if (msg.type === 'drop_deleted' && msg.id) {
              setDropItems((prev) => prev.filter((d) => d.id !== msg.id));
            } else if (msg.type === 'remote_command') {
              remoteActionRef.current?.(msg);
            }
          } catch {}
        };

        ws.onclose = (ev) => {
          wsRef.current = null;
          if (!closed) {
            setBackendOnline(false);
            setMobileCount(0);
            if (ev.code === 4401) {
              setAuthToken('');
              setAuthTokenState('');
              setCurrentUser(null);
              return;
            }
            reconnectTimer = setTimeout(connect, 3000);
          }
        };

        ws.onerror = () => {
          ws.close();
        };
      } catch {
        if (!closed) reconnectTimer = setTimeout(connect, 3000);
      }
    };

    connect();
    return () => {
      closed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      wsRef.current?.close();
    };
  }, [authToken]);

  const handleAuthSuccess = (token, user) => {
    setAuthToken(token);
    setAuthTokenState(token);
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setAuthToken('');
    setAuthTokenState('');
    setCurrentUser(null);
    setBackendOnline(false);
    setMobileCount(0);
    setDropItems([]);
    setPairingInfo(null);
  };

  // Broadcast live tabs/workspaces snapshot to mobile companion
  useEffect(() => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== 1) return;
    const safeTabs = tabs
      .filter((t) => !t.isPrivate)
      .map(({ id, workspaceId, url, title }) => ({ id, workspaceId, url, title }));
    ws.send(
      JSON.stringify({
        type: 'tabs_state',
        tabs: safeTabs,
        workspaces,
        activeTabId,
        activeWorkspaceId,
      })
    );
  }, [tabs, workspaces, activeTabId, activeWorkspaceId, backendOnline, mobileCount]);

  // Listen for target="_blank" links from Electron main process
  useEffect(() => {
    if (!window.kansoAPI?.onOpenInNewTab) return;
    return window.kansoAPI.onOpenInNewTab((url) => {
      const created = makeTab(activeWorkspaceId, url);
      setTabs((prev) => [...prev, created]);
      setActiveTabId(created.id);
    });
  }, [activeWorkspaceId]);

  // Electron native before-input-event shortcuts (works even inside webviews!) + browser fallback
  useEffect(() => {
    const offNative = window.kansoAPI?.onShortcut?.((payload) => {
      shortcutHandlerRef.current?.(payload);
    });
    const onKeyDown = (e) => {
      if (window.kansoAPI?.onShortcut) return; // Handled by Electron before-input-event
      const ctrl = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      if (ctrl && (key === 'k' || key === 'l')) {
        e.preventDefault();
        shortcutHandlerRef.current?.({ action: 'focus-omnibox' });
      } else if (ctrl && key === 't') {
        e.preventDefault();
        shortcutHandlerRef.current?.({ action: 'new-tab' });
      } else if (ctrl && key === 'w') {
        e.preventDefault();
        shortcutHandlerRef.current?.({ action: 'close-tab' });
      } else if (e.key === 'Escape') {
        shortcutHandlerRef.current?.({ action: 'escape' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      offNative?.();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const updateTab = (id, patch) => {
    setTabs((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const selectWorkspace = (wsId) => {
    setActiveWorkspaceId(wsId);
    const wsTabs = tabs.filter((t) => t.workspaceId === wsId);
    if (wsTabs.length > 0) {
      setActiveTabId(wsTabs[0].id);
    } else {
      const fresh = makeTab(wsId, 'kanso://newtab');
      setTabs((prev) => [...prev, fresh]);
      setActiveTabId(fresh.id);
    }
    setSplitTabId(null);
  };

  const addWorkspace = (name) => {
    const newWs = {
      id: `ws-${Date.now()}`,
      name,
      emoji: '✨',
      color: accent.hex,
    };
    setWorkspaces((prev) => [...prev, newWs]);
    setWorkspaceSeconds((prev) => ({ ...prev, [newWs.id]: 0 }));
    const fresh = makeTab(newWs.id, 'kanso://newtab');
    setTabs((prev) => [...prev, fresh]);
    setActiveWorkspaceId(newWs.id);
    setActiveTabId(fresh.id);
  };

  const openNewTab = (url = 'kanso://newtab', isPrivate = false) => {
    const created = makeTab(activeWorkspaceId, url, isPrivate);
    setTabs((prev) => [...prev, created]);
    setActiveTabId(created.id);
  };

  const closeTab = (id) => {
    if (splitTabId === id) setSplitTabId(null);
    const closing = tabs.find((t) => t.id === id);
    if (closing && !closing.isPrivate && closing.url && closing.url !== 'kanso://newtab') {
      setClosedTabs((prev) => [{ url: closing.url, title: closing.title, workspaceId: closing.workspaceId }, ...prev.slice(0, 19)]);
    }
    setTabs((prev) => {
      const remaining = prev.filter((t) => t.id !== id);
      if (prev.some((t) => t.id === id && t.isPrivate) && !remaining.some((t) => t.isPrivate)) {
        window.kansoAPI?.clearPrivateSession?.();
      }
      const wsRemaining = remaining.filter((t) => t.workspaceId === activeWorkspaceId);
      if (wsRemaining.length === 0) {
        const fallback = makeTab(activeWorkspaceId, 'kanso://newtab');
        if (activeTabId === id) setActiveTabId(fallback.id);
        return [...remaining, fallback];
      }
      if (activeTabId === id) {
        setActiveTabId(wsRemaining[wsRemaining.length - 1].id);
      }
      return remaining;
    });
  };

  const reopenClosedTab = () => {
    if (closedTabs.length === 0) return;
    const [last, ...rest] = closedTabs;
    setClosedTabs(rest);
    const created = makeTab(last.workspaceId || activeWorkspaceId, last.url, false);
    created.title = last.title || last.url;
    setTabs((prev) => [...prev, created]);
    setActiveWorkspaceId(last.workspaceId || activeWorkspaceId);
    setActiveTabId(created.id);
  };

  const toggleBookmark = () => {
    if (!activeTab || activeTab.url === 'kanso://newtab') return;
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.url === activeTab.url);
      if (exists) return prev.filter((b) => b.url !== activeTab.url);
      return [
        {
          id: `bm-${Date.now()}`,
          title: activeTab.title || activeTab.url,
          url: activeTab.url,
          favicon: activeTab.favicon || '',
        },
        ...prev,
      ];
    });
  };

  const applyZoom = (mode) => {
    if (!activeTab || activeTab.url === 'kanso://newtab') return;
    const wv = webviewRefs.current[activeTab.id];
    if (!wv) return;
    const curr = zoomMap[activeTab.id] || 1.0;
    const next =
      mode === 'reset'
        ? 1.0
        : mode === 'in'
        ? Math.min(2.0, Number((curr + 0.1).toFixed(2)))
        : Math.max(0.5, Number((curr - 0.1).toFixed(2)));
    try {
      wv.setZoomFactor(next);
      setZoomMap((prev) => ({ ...prev, [activeTab.id]: next }));
    } catch {}
  };

  const runFind = (query, forward = true) => {
    const wv = webviewRefs.current[activeTab?.id];
    if (!wv || activeTab?.url === 'kanso://newtab') return;
    if (!query) {
      wv.stopFindInPage?.('clearSelection');
      setFindMatches({ activeMatchOrdinal: 0, matches: 0 });
      return;
    }
    try {
      wv.findInPage(query, { forward, findNext: true });
    } catch {}
  };

  const closeFind = () => {
    setFindOpen(false);
    setFindMatches({ activeMatchOrdinal: 0, matches: 0 });
    try {
      webviewRefs.current[activeTab?.id]?.stopFindInPage?.('clearSelection');
    } catch {}
  };

  shortcutHandlerRef.current = ({ action, index }) => {
    const wv = webviewRefs.current[activeTabId];
    switch (action) {
      case 'new-tab':
        openNewTab('kanso://newtab', false);
        break;
      case 'reopen-closed-tab':
        reopenClosedTab();
        break;
      case 'new-private-tab':
        openNewTab('kanso://newtab', true);
        break;
      case 'close-tab':
        if (activeTabId) closeTab(activeTabId);
        break;
      case 'next-tab':
      case 'prev-tab': {
        const wsTabs = tabs.filter((t) => t.workspaceId === activeWorkspaceId);
        if (wsTabs.length > 1) {
          const idx = wsTabs.findIndex((t) => t.id === activeTabId);
          const step = action === 'next-tab' ? 1 : -1;
          setActiveTabId(wsTabs[(idx + step + wsTabs.length) % wsTabs.length].id);
        }
        break;
      }
      case 'jump-tab': {
        const wsTabs = tabs.filter((t) => t.workspaceId === activeWorkspaceId);
        if (wsTabs[index]) setActiveTabId(wsTabs[index].id);
        break;
      }
      case 'focus-omnibox':
        setPaletteOpen(true);
        break;
      case 'find-in-page':
        if (!isNewTab) setFindOpen(true);
        break;
      case 'bookmark-page':
        toggleBookmark();
        break;
      case 'toggle-bookmarks-bar':
        setBookmarksBarOpen((b) => !b);
        break;
      case 'open-history':
        setHistoryOpen((h) => !h);
        break;
      case 'tab-search':
        setTabSearchOpen((s) => !s);
        break;
      case 'toggle-fullscreen': {
        setZenFullscreen((prev) => {
          const next = !prev;
          window.kansoAPI?.setFullscreen?.(next);
          return next;
        });
        break;
      }
      case 'toggle-downloads':
        toggleRightPanel('downloads');
        break;
      case 'reload':
        wv?.reload?.();
        break;
      case 'hard-reload':
        wv?.reloadIgnoringCache?.();
        break;
      case 'go-back':
        wv?.goBack?.();
        break;
      case 'go-forward':
        wv?.goForward?.();
        break;
      case 'zoom-in':
        applyZoom('in');
        break;
      case 'zoom-out':
        applyZoom('out');
        break;
      case 'zoom-reset':
        applyZoom('reset');
        break;
      case 'print-page':
        wv?.print?.();
        break;
      case 'toggle-devtools':
        if (wv) {
          if (wv.isDevToolsOpened?.()) wv.closeDevTools();
          else wv.openDevTools?.();
        }
        break;
      case 'toggle-sidebar':
        setSidebarPinned((p) => !p);
        break;
      case 'toggle-split':
        toggleSplitView();
        break;
      case 'toggle-notes':
        toggleRightPanel('notes');
        break;
      case 'toggle-mind':
        toggleRightPanel('ai');
        break;
      case 'toggle-settings':
        setSettingsOpen((s) => !s);
        break;
      case 'toggle-shortcuts':
        setShortcutsOpen((s) => !s);
        break;
      case 'escape':
        if (zenFullscreen) {
          setZenFullscreen(false);
          window.kansoAPI?.setFullscreen?.(false);
        }
        if (findOpen) closeFind();
        setPaletteOpen(false);
        setShortcutsOpen(false);
        setHistoryOpen(false);
        setSettingsOpen(false);
        break;
      default:
        break;
    }
  };

  const navigateActiveTab = (url) => {
    if (!activeTab) return;
    updateTab(activeTab.id, { url, title: url === 'kanso://newtab' ? 'New Tab' : url });
    const wv = webviewRefs.current[activeTab.id];
    if (wv && url !== 'kanso://newtab' && typeof wv.loadURL === 'function') {
      wv.loadURL(url);
    }
  };

  const toggleSplitView = () => {
    if (splitTabId) {
      setSplitTabId(null);
      return;
    }
    const other = tabs.find((t) => t.workspaceId === activeWorkspaceId && t.id !== activeTabId);
    if (other) {
      setSplitTabId(other.id);
    } else {
      const created = makeTab(activeWorkspaceId, 'kanso://newtab');
      setTabs((prev) => [...prev, created]);
      setSplitTabId(created.id);
    }
  };

  const toggleRightPanel = (panel) => {
    setRightPanel((curr) => (curr === panel ? null : panel));
  };

  const toggleLightDark = () => {
    setThemeId((curr) => (curr === 'liquidDark' ? 'liquidLight' : 'liquidDark'));
  };

  const handleShuffleWallpaper = () => {
    const others = WALLPAPERS.filter((w) => w.id !== wallpaperId);
    const pick = others[Math.floor(Math.random() * others.length)] || WALLPAPERS[0];
    setWallpaperId(pick.id);
  };

  const bindWebviewEvents = (tabId, el) => {
    if (!el || el.__kansoBound) return;
    el.__kansoBound = true;
    webviewRefs.current[tabId] = el;

    const syncNav = () => {
      updateTab(tabId, {
        url: el.getURL(),
        title: el.getTitle() || el.getURL(),
        canGoBack: el.canGoBack(),
        canGoForward: el.canGoForward(),
      });
    };

    el.addEventListener('dom-ready', () => {
      if (cookieBlocker) {
        el.insertCSS(
          `#onetrust-banner-sdk, .fc-consent-root, [id*="cookie-banner"], [class*="cookie-banner"], [id*="CookieConsent"], .qc-cmp2-container, .adsbygoogle, ins.adsbygoogle, [id^="google_ads_iframe"] { display: none !important; }`
        ).catch(() => {});
      }
      if (antiFingerprint) {
        el.executeJavaScript(`
          (() => {
            if (window.__kansoFpShield) return;
            window.__kansoFpShield = true;
            const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
            HTMLCanvasElement.prototype.toDataURL = function(...args) {
              try {
                const ctx = this.getContext('2d');
                if (ctx && this.width > 0 && this.height > 0) {
                  ctx.fillStyle = 'rgba(0,0,0,0.001)';
                  ctx.fillRect(0, 0, 1, 1);
                }
              } catch {}
              return origToDataURL.apply(this, args);
            };
          })();
        `).catch(() => {});
      }
    });

    el.addEventListener('did-start-loading', () => updateTab(tabId, { loading: true, offline: false }));
    el.addEventListener('did-fail-load', (e) => {
      if (e.errorCode === -106 || e.errorDescription === 'ERR_INTERNET_DISCONNECTED') {
        updateTab(tabId, { loading: false, offline: true });
      }
    });
    el.addEventListener('media-started-playing', () => updateTab(tabId, { audible: true }));
    el.addEventListener('media-paused', () => updateTab(tabId, { audible: false }));
    el.addEventListener('did-stop-loading', async () => {
      updateTab(tabId, { loading: false });
      syncNav();
      const targetTab = tabsRef.current.find((t) => t.id === tabId);
      const currentUrl = el.getURL();
      const pageTitle = el.getTitle() || currentUrl;
      if (currentUrl && !currentUrl.startsWith('kanso://') && !targetTab?.isPrivate) {
        const visitedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setLocalHistory((prev) => [
          { id: `hist-${Date.now()}`, url: currentUrl, title: pageTitle, visitedAt },
          ...prev.filter((h) => h.url !== currentUrl).slice(0, 199),
        ]);
        try {
          const snippet = await el.executeJavaScript('document.body ? document.body.innerText.slice(0, 2500) : ""');
          recordHistory(currentUrl, pageTitle, snippet || '').catch(() => {});
        } catch {}
      }
    });
    el.addEventListener('found-in-page', (e) => {
      if (e.result) {
        setFindMatches({
          activeMatchOrdinal: e.result.activeMatchOrdinal || 0,
          matches: e.result.matches || 0,
        });
      }
    });
    el.addEventListener('page-title-updated', (e) => updateTab(tabId, { title: e.title }));
    el.addEventListener('page-favicon-updated', (e) => {
      if (e.favicons?.length) updateTab(tabId, { favicon: e.favicons[0] });
    });
    el.addEventListener('did-navigate', syncNav);
    el.addEventListener('did-navigate-in-page', syncNav);
  };

  const extractActivePageText = async () => {
    if (!activeTab || activeTab.url === 'kanso://newtab') return '';
    const wv = webviewRefs.current[activeTab.id];
    if (!wv) return '';
    try {
      return await wv.executeJavaScript('document.body ? document.body.innerText : ""');
    } catch {
      return '';
    }
  };

  const handleOpenReader = async () => {
    if (!activeTab || activeTab.url === 'kanso://newtab') return;
    const wv = webviewRefs.current[activeTab.id];
    if (!wv) return;
    try {
      const data = await wv.executeJavaScript(`
        (() => {
          const root = document.querySelector('article, main, [role="main"]') || document.body;
          const paragraphs = Array.from(root.querySelectorAll('h1, h2, h3, p, li'))
            .map((el) => el.innerText.trim())
            .filter((t) => t.length > 25);
          const content = paragraphs.length ? paragraphs.join('\\n\\n') : (document.body?.innerText || '');
          return { title: document.title || '', content: content.slice(0, 25000) };
        })()
      `);
      setReaderArticle({
        title: data?.title || activeTab.title || 'Reader View',
        content: data?.content || '',
        url: activeTab.url,
      });
      setReaderOpen(true);
    } catch {}
  };

  const handleAutofillPassword = async (username, password) => {
    if (!activeTab || activeTab.url === 'kanso://newtab') return;
    const wv = webviewRefs.current[activeTab.id];
    if (!wv) return;
    try {
      await wv.executeJavaScript(`
        (() => {
          const setVal = (el, val) => {
            if (!el) return;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
            if (setter) setter.call(el, val);
            else el.value = val;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
          };
          const userEl = document.querySelector('input[type="email"], input[name*="user" i], input[name*="email" i], input[autocomplete="username"], input[type="text"]');
          const passEl = document.querySelector('input[type="password"]');
          setVal(userEl, ${JSON.stringify(username)});
          setVal(passEl, ${JSON.stringify(password)});
        })()
      `);
    } catch {}
  };

  const extractAllTabsText = async () => {
    const wsTabs = tabs.filter(
      (t) => t.workspaceId === activeWorkspaceId && !t.isPrivate && t.url && t.url !== 'kanso://newtab'
    );
    const results = [];
    for (const t of wsTabs.slice(0, 5)) {
      const wv = webviewRefs.current[t.id];
      let text = '';
      if (wv) {
        try {
          text = await wv.executeJavaScript('document.body ? document.body.innerText.slice(0, 3000) : ""');
        } catch {}
      }
      results.push({ title: t.title || t.url, url: t.url, text });
    }
    return results;
  };

  const scrollActivePage = async (direction) => {
    const wv = webviewRefs.current[activeTab?.id];
    if (!wv) return;
    const delta = direction === 'up' ? -450 : 450;
    try {
      await wv.executeJavaScript(`window.scrollBy({ top: ${delta}, behavior: 'smooth' })`);
    } catch {}
  };

  const sendMobileCommand = (action, payload = {}) => {
    if (wsRef.current?.readyState === 1) {
      wsRef.current.send(JSON.stringify({ type: 'remote_command', action, ...payload }));
    }
    if (action === 'spotify_toggle') {
      handleSpotifyControl(spotifyPlayback?.isPlaying ? 'pause' : 'play');
    } else if (action === 'spotify_next') {
      handleSpotifyControl('next');
    }
  };

  remoteActionRef.current = (msg) => {
    const { action } = msg;
    if (action === 'open_url' && msg.url) {
      openNewTab(normalizeUrl(msg.url), false);
    } else if (action === 'new_tab') {
      openNewTab('kanso://newtab', false);
    } else if (action === 'switch_tab' && msg.tabId) {
      if (msg.workspaceId) setActiveWorkspaceId(msg.workspaceId);
      setActiveTabId(msg.tabId);
    } else if (action === 'close_tab' && msg.tabId) {
      closeTab(msg.tabId);
    } else if (action === 'switch_workspace' && msg.workspaceId) {
      selectWorkspace(msg.workspaceId);
    } else if (action === 'reload') {
      webviewRefs.current[activeTabId]?.reload();
    } else if (action === 'scroll_up') {
      scrollActivePage('up');
    } else if (action === 'scroll_down') {
      scrollActivePage('down');
    } else if (action === 'spotify_toggle') {
      handleSpotifyControl(spotifyPlayback?.isPlaying ? 'pause' : 'play');
    } else if (action === 'spotify_next') {
      handleSpotifyControl('next');
    }
  };

  const handleUploadDropFile = async (file) => {
    try {
      await uploadDropFile(file);
    } catch {
      setDropItems((prev) => [
        {
          id: `local-${Date.now()}`,
          kind: 'file',
          name: file.name,
          detail: `${(file.size / 1024).toFixed(1)} KB (Local)`,
          created_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev,
      ]);
    }
  };

  const handleSendDropNote = async (kind, name, detail) => {
    try {
      await sendDropNote(kind, name, detail);
    } catch {
      setDropItems((prev) => [
        {
          id: `local-${Date.now()}`,
          kind,
          name,
          detail,
          created_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev,
      ]);
    }
  };

  const handleDeleteDropItem = async (id) => {
    setDropItems((prev) => prev.filter((i) => i.id !== id));
    if (!String(id).startsWith('local-')) {
      deleteDropItem(id).catch(() => {});
    }
  };

  const handleCopyCleanUrl = (rawUrl) => {
    try {
      const u = new URL(rawUrl);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid', 'mc_cid', 'mc_eid'].forEach((p) => u.searchParams.delete(p));
      const clean = u.toString();
      navigator.clipboard?.writeText(clean);
      setClipboardHistory((prev) => [clean, ...prev.filter((x) => x !== clean)].slice(0, 15));
    } catch {
      navigator.clipboard?.writeText(rawUrl);
    }
  };

  const handleCaptureScreenshot = async () => {
    if (!activeTab || activeTab.url === 'kanso://newtab') return false;
    const wv = webviewRefs.current[activeTab.id];
    const wcId = wv?.getWebContentsId?.();
    const res = await window.kansoAPI?.capturePage?.(wcId);
    return Boolean(res?.ok);
  };

  const handleTogglePiP = async () => {
    if (!activeTab || activeTab.url === 'kanso://newtab') return;
    const wv = webviewRefs.current[activeTab.id];
    if (!wv) return;
    try {
      await wv.executeJavaScript(`
        (() => {
          const v = document.querySelector('video');
          if (!v) return;
          if (document.pictureInPictureElement) document.exitPictureInPicture();
          else v.requestPictureInPicture?.();
        })()
      `);
    } catch {}
  };

  const handleToggleForceDark = (tabId) => {
    const target = tabsRef.current.find((t) => t.id === tabId);
    const next = !target?.forceDark;
    updateTab(tabId, { forceDark: next });
    const wv = webviewRefs.current[tabId];
    if (!wv) return;
    if (next) {
      wv.executeJavaScript(`
        (() => {
          if (document.getElementById('kanso-force-dark')) return;
          const st = document.createElement('style');
          st.id = 'kanso-force-dark';
          st.textContent = 'html { filter: invert(0.92) hue-rotate(180deg) !important; background: #111 !important; } img, video, picture, canvas, iframe { filter: invert(1) hue-rotate(180deg) !important; }';
          document.head.appendChild(st);
        })()
      `).catch(() => {});
    } else {
      wv.executeJavaScript(`document.getElementById('kanso-force-dark')?.remove()`).catch(() => {});
    }
  };

  const handleToggleMobileView = (tabId) => {
    const target = tabsRef.current.find((t) => t.id === tabId);
    updateTab(tabId, { mobileView: !target?.mobileView });
  };

  const handleTogglePinTab = (tabId) => {
    const t = tabsRef.current.find((x) => x.id === tabId);
    updateTab(tabId, { pinned: !t?.pinned, sleeping: false });
  };

  const handleToggleMuteTab = (tabId) => {
    const t = tabsRef.current.find((x) => x.id === tabId);
    const next = !t?.muted;
    updateTab(tabId, { muted: next });
    try { webviewRefs.current[tabId]?.setAudioMuted?.(next); } catch {}
  };

  const handleDuplicateTab = (tabId) => {
    const t = tabsRef.current.find((x) => x.id === tabId);
    if (!t) return;
    const dup = makeTab(t.workspaceId, t.url, Boolean(t.isPrivate));
    dup.title = t.title;
    setTabs((prev) => [...prev, dup]);
    setActiveTabId(dup.id);
  };

  const handleReorderTabs = (fromId, toId) => {
    setTabs((prev) => {
      const fromIdx = prev.findIndex((t) => t.id === fromId);
      const toIdx = prev.findIndex((t) => t.id === toId);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const handleCloseOtherTabs = (keepId) => {
    setTabs((prev) => prev.filter((t) => t.id === keepId || t.pinned || t.workspaceId !== activeWorkspaceId));
    setActiveTabId(keepId);
  };

  const handleMuteOtherTabs = (keepId) => {
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== keepId && t.workspaceId === activeWorkspaceId) {
          try { webviewRefs.current[t.id]?.setAudioMuted?.(true); } catch {}
          return { ...t, muted: true };
        }
        return t;
      })
    );
  };

  const TAG_COLORS = [null, '#0a84ff', '#30d158', '#ff9f0a', '#ff375f', '#bf5af2'];
  const handleCycleTabColor = (tabId) => {
    const t = tabsRef.current.find((x) => x.id === tabId);
    const idx = TAG_COLORS.indexOf(t?.tagColor || null);
    updateTab(tabId, { tagColor: TAG_COLORS[(idx + 1) % TAG_COLORS.length] });
  };

  const renderTabSurface = (tab) => {
    if (!tab) return null;
    if (tab.url === 'kanso://newtab') {
      return (
        <NewTabPage
          theme={theme}
          accent={accent}
          isPrivate={Boolean(tab.isPrivate)}
          workspace={activeWorkspace}
          shortcuts={shortcuts}
          onAddShortcut={(name, url) =>
            setShortcuts((prev) => [...prev, { id: `sc-${Date.now()}`, name, url, desc: url }])
          }
          onRemoveShortcut={(id) => setShortcuts((prev) => prev.filter((s) => s.id !== id))}
          onNavigate={(url) => updateTab(tab.id, { url, title: url })}
          onToggleRightPanel={toggleRightPanel}
          historyItems={localHistory}
          searchEngineId={searchEngineId}
          onOpenHistory={() => setHistoryOpen(true)}
          musicWidgetMode={musicWidgetMode}
          onChangeMusicWidgetMode={setMusicWidgetMode}
          clockConfig={clockConfig}
          onChangeClockConfig={setClockConfig}
          spotifyState={spotifyState}
          onSpotifyConnect={handleSpotifyConnect}
          onSpotifyDisconnect={handleSpotifyDisconnect}
          onSpotifyControl={handleSpotifyControl}
          onSetSpotifyEmbedUrl={setSpotifyEmbedUrl}
          onOpenSpotifyWeb={() => openNewTab('https://open.spotify.com')}
          onOpenAppleMusicWeb={() => openNewTab('https://music.apple.com')}
        />
      );
    }
    if (tab.sleeping) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
          <p className={`text-sm font-medium ${theme.textPrimary}`}>This tab is sleeping to save RAM</p>
          <button
            onClick={() => updateTab(tab.id, { sleeping: false, lastActiveAt: Date.now() })}
            className="px-4 py-2 rounded-full text-xs font-medium text-white"
            style={{ backgroundColor: accent.hex }}
          >
            Wake Tab
          </button>
        </div>
      );
    }
    if (tab.offline) {
      return (
        <OfflineDinoGame
          theme={theme}
          accent={accent}
          url={tab.url}
          onRetry={() => {
            updateTab(tab.id, { offline: false, loading: true });
            webviewRefs.current[tab.id]?.reload();
          }}
        />
      );
    }
    return (
      <div className={`w-full h-full flex justify-center ${tab.mobileView ? 'bg-black/60 py-4' : ''}`}>
        <webview
          key={tab.isPrivate ? `${tab.id}-priv` : tab.id}
          ref={(el) => bindWebviewEvents(tab.id, el)}
          src={tab.url}
          partition={tab.isPrivate ? 'kanso-incognito' : 'persist:kanso'}
          className={tab.mobileView ? 'w-[390px] h-full rounded-3xl overflow-hidden shadow-2xl bg-white' : 'w-full h-full bg-white'}
          allowpopups="true"
        />
      </div>
    );
  };

  const showFloatingSidebar = !sidebarPinned && sidebarHover;
  const usingCustomImage = wallpaperId === 'custom' && customWallpaperUrl;

  return (
    <div
      className={`w-screen h-screen flex flex-col ${theme.shellBg} ${theme.textPrimary} overflow-hidden relative`}
      style={
        usingCustomImage
          ? {
              backgroundImage: `url("${customWallpaperUrl}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
    >
      {/* Living Fluid Liquid Canvas Backdrop */}
      {!usingCustomImage && (
        <LiquidCanvas
          wallpaper={activeWallpaper}
          isLight={theme.isLight}
          ambientGlow={ambientGlow}
          accentHex={accent.hex}
        />
      )}

      {showOpening && (
        <OpeningAnimation
          theme={theme}
          accentHex={accent.hex}
          onComplete={() => setShowOpening(false)}
        />
      )}

      {zenFullscreen && (
        <div className="fixed top-0 left-0 right-0 h-3 z-50 group/fs flex justify-center">
          <button
            onClick={() => {
              setZenFullscreen(false);
              window.kansoAPI?.setFullscreen?.(false);
            }}
            className={`opacity-0 group-hover/fs:opacity-100 mt-2 px-3 py-1 rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} ${theme.textPrimary} text-[11px] font-medium shadow-xl transition flex items-center gap-1.5`}
          >
            <Minimize2 className="w-3 h-3" />
            <span>Exit Fullscreen (F11)</span>
          </button>
        </div>
      )}

      {!zenFullscreen && (
      <>
      <TopBar
        theme={theme}
        accent={accent}
        sidebarPinned={sidebarPinned}
        onToggleSidebarPin={() => setSidebarPinned((p) => !p)}
        activeTab={activeTab}
        activeWorkspace={activeWorkspace}
        onBack={() => webviewRefs.current[activeTab?.id]?.goBack()}
        onForward={() => webviewRefs.current[activeTab?.id]?.goForward()}
        onReload={() => webviewRefs.current[activeTab?.id]?.reload()}
        onHome={() => navigateActiveTab('kanso://newtab')}
        onOpenPalette={() => setPaletteOpen(true)}
        splitTabId={splitTabId}
        onToggleSplit={toggleSplitView}
        rightPanel={rightPanel}
        onToggleRightPanel={toggleRightPanel}
        isBookmarked={isBookmarked}
        onToggleBookmark={toggleBookmark}
        hasActiveDownload={downloads.some((d) => d.state === 'progressing')}
        zoomPercent={Math.round(activeZoom * 100)}
        onResetZoom={() => applyZoom('reset')}
        spotifyPlaying={Boolean(spotifyPlayback?.isPlaying)}
        currentUser={currentUser}
        onOpenAuth={() => setAuthOpen(true)}
        onNewPrivateTab={() => openNewTab('kanso://newtab', true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenReader={handleOpenReader}
        onOpenPasswords={() => setPasswordsOpen(true)}
        onOpenPageTools={() => setPageToolsOpen(true)}
        onBackContext={() => setHistoryOpen(true)}
        onToggleFullscreen={() => {
          setZenFullscreen(true);
          window.kansoAPI?.setFullscreen?.(true);
        }}
        updateStatus={updateStatus}
        onInstallUpdate={() => window.kansoAPI?.installUpdate?.()}
        onReplayIntro={() => setShowOpening(true)}
      />

      <HorizontalTabBar
        visible={tabLayout === 'horizontal'}
        theme={theme}
        accent={accent}
        tabs={tabs}
        activeWorkspaceId={activeWorkspaceId}
        activeTabId={activeTabId}
        onSelectTab={(id) => setActiveTabId(id)}
        onCloseTab={closeTab}
        onNewTab={openNewTab}
        onOpenTabSearch={() => setTabSearchOpen(true)}
        onToggleMuteTab={handleToggleMuteTab}
        onReorderTabs={handleReorderTabs}
      />

      <BookmarksBar
        visible={bookmarksBarOpen}
        theme={theme}
        accent={accent}
        bookmarks={bookmarks}
        onOpenBookmark={(url) => openNewTab(url, false)}
        onRemoveBookmark={(id) => setBookmarks((prev) => prev.filter((b) => b.id !== id))}
      />
      </>
      )}

      <FindBar
        isOpen={findOpen}
        theme={theme}
        accent={accent}
        query={findQuery}
        onChangeQuery={(q) => {
          setFindQuery(q);
          runFind(q, true);
        }}
        matchInfo={findMatches}
        onFindNext={() => runFind(findQuery, true)}
        onFindPrev={() => runFind(findQuery, false)}
        onClose={closeFind}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden relative z-10">
        {/* Pinned Floating Sidebar */}
        {!zenFullscreen && sidebarPinned && tabLayout === 'vertical' && (
          <div className="p-3 pr-0 h-full">
            <Sidebar
              theme={theme}
              accent={accent}
              pinned={true}
              onTogglePin={() => setSidebarPinned(false)}
              workspaces={workspaces}
              activeWorkspaceId={activeWorkspaceId}
              onSelectWorkspace={selectWorkspace}
              onAddWorkspace={addWorkspace}
              tabs={tabs}
              activeTabId={activeTabId}
              splitTabId={splitTabId}
              onSelectTab={(id) => setActiveTabId(id)}
              onCloseTab={closeTab}
              onNewTab={openNewTab}
              onNewPrivateTab={() => openNewTab('kanso://newtab', true)}
              onSetSplitTab={setSplitTabId}
              onOpenUrlInNewTab={openNewTab}
              onToggleRightPanel={toggleRightPanel}
              onOpenTabSearch={() => setTabSearchOpen(true)}
              onTogglePinTab={handleTogglePinTab}
              onToggleMuteTab={handleToggleMuteTab}
              onDuplicateTab={handleDuplicateTab}
              onReorderTabs={handleReorderTabs}
              onCloseOtherTabs={handleCloseOtherTabs}
              onMuteOtherTabs={handleMuteOtherTabs}
              onCycleTabColor={handleCycleTabColor}
              backendOnline={backendOnline}
              mobileCount={mobileCount}
            />
          </div>
        )}

        {/* Minimal Floating Hover-Reveal Zone (Left Edge) */}
        {!zenFullscreen && !sidebarPinned && tabLayout === 'vertical' && (
          <div
            onMouseEnter={() => setSidebarHover(true)}
            onMouseLeave={() => setSidebarHover(false)}
            className={`absolute left-0 top-0 bottom-0 z-40 flex items-stretch transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              showFloatingSidebar ? 'w-72 p-3' : 'w-3.5'
            }`}
          >
            <div
              className={`w-full h-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                showFloatingSidebar
                  ? 'opacity-100 translate-x-0 scale-100'
                  : 'opacity-0 -translate-x-8 scale-95 pointer-events-none'
              }`}
            >
              <Sidebar
                theme={theme}
                accent={accent}
                pinned={false}
                onTogglePin={() => setSidebarPinned(true)}
                workspaces={workspaces}
                activeWorkspaceId={activeWorkspaceId}
                onSelectWorkspace={selectWorkspace}
                onAddWorkspace={addWorkspace}
                tabs={tabs}
                activeTabId={activeTabId}
                splitTabId={splitTabId}
                onSelectTab={(id) => setActiveTabId(id)}
                onCloseTab={closeTab}
                onNewTab={openNewTab}
                onNewPrivateTab={() => openNewTab('kanso://newtab', true)}
                onSetSplitTab={setSplitTabId}
                onOpenUrlInNewTab={openNewTab}
                onToggleRightPanel={toggleRightPanel}
                onOpenTabSearch={() => setTabSearchOpen(true)}
                onTogglePinTab={handleTogglePinTab}
                onToggleMuteTab={handleToggleMuteTab}
                onDuplicateTab={handleDuplicateTab}
                onReorderTabs={handleReorderTabs}
                onCloseOtherTabs={handleCloseOtherTabs}
                onMuteOtherTabs={handleMuteOtherTabs}
                onCycleTabColor={handleCycleTabColor}
                backendOnline={backendOnline}
                mobileCount={mobileCount}
              />
            </div>

            {!showFloatingSidebar && (
              <div
                className="w-1 my-auto h-24 rounded-full opacity-35 hover:opacity-95 transition ml-1.5"
                style={{ backgroundColor: accent.hex, boxShadow: `0 0 12px ${accent.hex}` }}
              />
            )}
          </div>
        )}

        {/* Spatial Main Viewport */}
        <main className={`flex-1 flex gap-3 min-w-0 min-h-0 ${zenFullscreen ? 'p-0' : 'p-3'}`}>
          {tabs.map((tab) => {
            const isPrimary = tab.id === activeTabId;
            const isSplit = tab.id === splitTabId && splitTabId !== activeTabId;
            const visible = isPrimary || isSplit;
            const tabIsNew = tab.url === 'kanso://newtab';
            return (
              <div
                key={tab.id}
                className={`${
                  visible ? 'flex-1 flex' : 'hidden'
                } ${zenFullscreen ? 'rounded-none' : 'rounded-[26px]'} overflow-hidden min-w-0 min-h-0 relative ${
                  tabIsNew || zenFullscreen
                    ? ''
                    : `border ${theme.border} glass-prism-border shadow-2xl`
                }`}
              >
                {renderTabSurface(tab)}
              </div>
            );
          })}
        </main>

        {/* Floating Right Glass Drawers */}
        {rightPanel && (
          <div className="p-3 pl-0 flex h-full">
            {rightPanel === 'ai' && (
              <AICopilotDrawer
                theme={theme}
                accent={accent}
                activeTab={activeTab}
                tabs={tabs.filter((t) => !t.isPrivate)}
                backendOnline={backendOnline}
                onExtractPageText={extractActivePageText}
                onExtractAllTabsText={extractAllTabsText}
                geminiKey={geminiKey}
                onOpenSettings={() => setSettingsOpen(true)}
                onSelectTab={(id) => setActiveTabId(id)}
                onClose={() => setRightPanel(null)}
              />
            )}

            {rightPanel === 'drop' && (
              <DropZoneDrawer
                theme={theme}
                accent={accent}
                activeTab={activeTab}
                backendOnline={backendOnline}
                mobileCount={mobileCount}
                pairingInfo={pairingInfo}
                dropItems={dropItems}
                onUploadFile={handleUploadDropFile}
                onSendNote={handleSendDropNote}
                onDeleteItem={handleDeleteDropItem}
                onScrollPage={scrollActivePage}
                onReloadPage={() => webviewRefs.current[activeTab?.id]?.reload()}
                onSendMobileCommand={sendMobileCommand}
                onRefreshPairing={refreshPairingAndDrops}
                onClose={() => setRightPanel(null)}
              />
            )}

            {rightPanel === 'focus' && (
              <FocusDrawer
                theme={theme}
                accent={accent}
                workspaces={workspaces}
                workspaceSeconds={workspaceSeconds}
                onClose={() => setRightPanel(null)}
              />
            )}

            {rightPanel === 'notes' && (
              <NotesDrawer
                theme={theme}
                accent={accent}
                activeTab={activeTab}
                onClose={() => setRightPanel(null)}
              />
            )}

            {rightPanel === 'downloads' && (
              <DownloadsDrawer
                theme={theme}
                accent={accent}
                downloads={downloads}
                onClearDownloads={() => setDownloads([])}
                onClose={() => setRightPanel(null)}
              />
            )}

            {rightPanel === 'spotify' && (
              <SpotifyPlayer
                variant="drawer"
                theme={theme}
                accent={accent}
                spotifyState={spotifyState}
                onConnectApi={handleSpotifyConnect}
                onDisconnectApi={handleSpotifyDisconnect}
                onControl={handleSpotifyControl}
                onSetEmbedUrl={setSpotifyEmbedUrl}
                onOpenSpotifyWeb={() => openNewTab('https://open.spotify.com')}
                onClose={() => setRightPanel(null)}
              />
            )}
          </div>
        )}

        {/* Bottom-Left Link Hover Preview Pill */}
        {hoverTargetUrl && (
          <div
            className={`pointer-events-none fixed bottom-2 left-3 z-40 max-w-md px-3 py-1 rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} text-[11px] truncate ${theme.textPrimary} shadow-lg`}
          >
            {hoverTargetUrl}
          </div>
        )}

        {/* Smooth Scroll-to-Top Floating Button on Websites */}
        {!zenFullscreen && !isNewTab && (
          <button
            onClick={() => webviewRefs.current[activeTab?.id]?.executeJavaScript('window.scrollTo({ top: 0, behavior: "smooth" })').catch(() => {})}
            title="Scroll to Top"
            className={`fixed bottom-4 right-4 z-30 w-9 h-9 rounded-full border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} ${theme.surfaceHover} ${theme.textPrimary} flex items-center justify-center shadow-lg transition hover:scale-110`}
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}

        {/* Floating macOS/visionOS Glass Dock (hidden by default; toggleable in Settings) */}
        {!zenFullscreen && showDock && (
          <div
            onMouseEnter={() => setDockHover(true)}
            onMouseLeave={() => setDockHover(false)}
            className="absolute bottom-0 left-0 right-0 z-30 flex justify-center pb-3 pt-4 pointer-events-none"
          >
            <div
              className={`transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isNewTab || dockHover
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 translate-y-6 pointer-events-none'
              }`}
            >
              <FloatingDock
                theme={theme}
                accent={accent}
                rightPanel={rightPanel}
                splitEnabled={Boolean(splitTabId)}
                onNewTab={() => openNewTab('kanso://newtab', false)}
                onNewPrivateTab={() => openNewTab('kanso://newtab', true)}
                onOpenPalette={() => setPaletteOpen(true)}
                onToggleSplit={toggleSplitView}
                onToggleRightPanel={toggleRightPanel}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            </div>
            {!isNewTab && !dockHover && (
              <div className="pointer-events-auto absolute bottom-0 w-44 h-3" />
            )}
          </div>
        )}
      </div>

      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        theme={theme}
        accent={accent}
        tabs={tabs}
        backendOnline={backendOnline}
        onNavigate={navigateActiveTab}
        onSelectTab={(tabId, wsId) => {
          setActiveWorkspaceId(wsId);
          setActiveTabId(tabId);
        }}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        theme={theme}
        accent={accent}
        themeId={themeId}
        onSelectTheme={setThemeId}
        accentId={accentId}
        onSelectAccent={setAccentId}
        fontId={fontId}
        onSelectFont={setFontId}
        wallpaperId={wallpaperId}
        onSelectWallpaper={setWallpaperId}
        onShuffleWallpaper={handleShuffleWallpaper}
        customWallpaperUrl={customWallpaperUrl}
        onChangeCustomWallpaper={setCustomWallpaperUrl}
        glassOpacity={glassOpacity}
        onChangeGlassOpacity={setGlassOpacity}
        sidebarPinned={sidebarPinned}
        onToggleSidebarPin={setSidebarPinned}
        tabLayout={tabLayout}
        onChangeTabLayout={setTabLayout}
        showDock={showDock}
        onToggleShowDock={setShowDock}
        ambientGlow={ambientGlow}
        onToggleAmbientGlow={setAmbientGlow}
        bookmarksBarOpen={bookmarksBarOpen}
        onToggleBookmarksBar={setBookmarksBarOpen}
        adBlock={adBlock}
        onToggleAdBlock={setAdBlock}
        antiFingerprint={antiFingerprint}
        onToggleAntiFingerprint={setAntiFingerprint}
        cookieBlocker={cookieBlocker}
        onToggleCookieBlocker={setCookieBlocker}
        sleepingTabs={sleepingTabs}
        onToggleSleepingTabs={setSleepingTabs}
        splitEnabled={Boolean(splitTabId)}
        onToggleSplit={toggleSplitView}
        searchEngineId={searchEngineId}
        onSelectSearchEngine={setSearchEngineId}
        musicWidgetMode={musicWidgetMode}
        onChangeMusicWidgetMode={setMusicWidgetMode}
        passwordCount={passwords.length}
        onOpenPasswords={() => setPasswordsOpen(true)}
        onClearHistory={() => setLocalHistory([])}
        onClearDownloads={() => setDownloads([])}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onCheckForUpdates={() => window.kansoAPI?.checkForUpdates?.()}
        geminiKey={geminiKey}
        onChangeGeminiKey={setGeminiKey}
      />

      <HistoryModal
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        theme={theme}
        accent={accent}
        historyItems={localHistory}
        onOpenUrl={(url) => openNewTab(url, false)}
        onClearHistory={() => setLocalHistory([])}
      />

      <ShortcutsModal
        isOpen={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        theme={theme}
        accent={accent}
      />

      <ReaderModal
        isOpen={readerOpen}
        onClose={() => setReaderOpen(false)}
        theme={theme}
        accent={accent}
        article={readerArticle}
      />

      <PasswordModal
        isOpen={passwordsOpen}
        onClose={() => setPasswordsOpen(false)}
        theme={theme}
        accent={accent}
        activeUrl={activeTab?.url}
        passwords={passwords}
        onAddPassword={(item) => setPasswords((prev) => [item, ...prev])}
        onDeletePassword={(id) => setPasswords((prev) => prev.filter((p) => p.id !== id))}
        onAutofill={handleAutofillPassword}
      />

      <TabSearchModal
        isOpen={tabSearchOpen}
        onClose={() => setTabSearchOpen(false)}
        theme={theme}
        accent={accent}
        tabs={tabs}
        closedTabs={closedTabs}
        workspaces={workspaces}
        onSelectTab={(tabId, wsId) => {
          setActiveWorkspaceId(wsId);
          setActiveTabId(tabId);
        }}
        onReopenClosed={(closed) => openNewTab(closed.url, Boolean(closed.isPrivate))}
      />

      <PageToolsModal
        isOpen={pageToolsOpen}
        onClose={() => setPageToolsOpen(false)}
        theme={theme}
        accent={accent}
        activeTab={activeTab}
        clipboardHistory={clipboardHistory}
        onCopyCleanUrl={handleCopyCleanUrl}
        onCaptureScreenshot={handleCaptureScreenshot}
        onTogglePiP={handleTogglePiP}
        onToggleForceDark={handleToggleForceDark}
        onToggleMobileView={handleToggleMobileView}
        onNavigate={(url) => navigateActiveTab(url)}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        theme={theme}
        accent={accent}
        currentUser={currentUser}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <AdminModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        theme={theme}
        accent={accent}
      />
    </div>
  );
}
