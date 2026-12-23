import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider, SafeAreaView, initialWindowMetrics } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

import GlassCard from './src/components/GlassCard';
import BrowseScreen from './src/screens/BrowseScreen';
import RemoteScreen from './src/screens/RemoteScreen';
import TabsScreen from './src/screens/TabsScreen';
import DropZoneScreen from './src/screens/DropZoneScreen';

const DEFAULT_SERVER_URL = 'https://kanso-cloud-backend.onrender.com';

function normalizeServerUrl(raw) {
  const clean = (raw || '').trim().replace(/\/+$/, '');
  if (!clean) return DEFAULT_SERVER_URL;
  if (/^https?:\/\//i.test(clean)) return clean;
  return `http://${clean}`;
}

export default function App() {
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [urlDraft, setUrlDraft] = useState(DEFAULT_SERVER_URL);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState('browse');
  const [desktopOnline, setDesktopOnline] = useState(false);
  const [pcState, setPcState] = useState({
    tabs: [],
    workspaces: [],
    activeTabId: null,
    activeWorkspaceId: null,
  });
  const [drops, setDrops] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [pendingUrl, setPendingUrl] = useState('');

  const wsRef = useRef(null);
  const baseUrl = normalizeServerUrl(serverUrl);
  const wsBase = baseUrl.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://');

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem('kanso_server_url'),
      AsyncStorage.getItem('kanso_mobile_jwt'),
      AsyncStorage.getItem('kanso_mobile_user'),
    ]).then(([savedUrl, savedJwt, savedUser]) => {
      if (savedUrl) {
        setServerUrl(savedUrl);
        setUrlDraft(savedUrl);
      }
      if (savedJwt) setToken(savedJwt);
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch {}
      }
    });
  }, []);

  useEffect(() => {
    if (!token) {
      setDesktopOnline(false);
      setDrops([]);
      wsRef.current?.close();
      wsRef.current = null;
      return;
    }

    let closed = false;
    let timer = null;

    const loadDrops = async () => {
      try {
        const [dropRes, bmRes] = await Promise.all([
          fetch(`${baseUrl}/api/drop`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${baseUrl}/api/bookmarks`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        if (dropRes.status === 401) {
          handleLogout();
          return;
        }
        const dropData = await dropRes.json();
        const bmData = await bmRes.json().catch(() => ({}));
        if (!closed) {
          setDrops(dropData.items || []);
          if (bmData.bookmarks) setBookmarks(bmData.bookmarks);
        }
      } catch {}
    };

    const connect = () => {
      try {
        const ws = new WebSocket(`${wsBase}/ws/mobile?token=${encodeURIComponent(token)}`);
        wsRef.current = ws;

        ws.onopen = () => loadDrops();

        ws.onmessage = (ev) => {
          try {
            const msg = JSON.parse(ev.data);
            if (msg.type === 'device_status') {
              setDesktopOnline(Boolean(msg.desktopOnline));
            } else if (msg.type === 'tabs_state') {
              setPcState(msg);
            } else if (msg.type === 'drop_added' && msg.item) {
              setDrops((prev) => [msg.item, ...prev.filter((d) => d.id !== msg.item.id)]);
            } else if (msg.type === 'drop_deleted' && msg.id) {
              setDrops((prev) => prev.filter((d) => d.id !== msg.id));
            }
          } catch {}
        };

        ws.onclose = (ev) => {
          wsRef.current = null;
          if (!closed) {
            setDesktopOnline(false);
            if (ev.code === 4401) {
              handleLogout();
              return;
            }
            timer = setTimeout(connect, 2500);
          }
        };

        ws.onerror = () => ws.close();
      } catch {
        if (!closed) timer = setTimeout(connect, 2500);
      }
    };

    loadDrops();
    connect();

    return () => {
      closed = true;
      if (timer) clearTimeout(timer);
      wsRef.current?.close();
    };
  }, [baseUrl, wsBase, token]);

  const handleAuth = async () => {
    setAuthErr('');
    setAuthBusy(true);
    const targetUrl = normalizeServerUrl(urlDraft);
    setServerUrl(targetUrl);
    await AsyncStorage.setItem('kanso_server_url', targetUrl);

    try {
      const res = await fetch(`${targetUrl}/api/auth/${authMode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthErr(data.detail || 'Authentication failed');
        return;
      }
      setToken(data.token);
      setUser(data.user);
      setPassword('');
      await AsyncStorage.setItem('kanso_mobile_jwt', data.token);
      await AsyncStorage.setItem('kanso_mobile_user', JSON.stringify(data.user));
    } catch (err) {
      setAuthErr(err.message || 'Cannot reach Kanso server.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    setToken('');
    setUser(null);
    setDesktopOnline(false);
    setDrops([]);
    await AsyncStorage.removeItem('kanso_mobile_jwt');
    await AsyncStorage.removeItem('kanso_mobile_user');
  };

  const sendCommand = (action, payload = {}) => {
    if (wsRef.current?.readyState === 1) {
      wsRef.current.send(JSON.stringify({ type: 'remote_command', action, ...payload }));
    }
  };

  const handleToggleBookmark = async (bm) => {
    const exists = bookmarks.some((b) => b.url === bm.url);
    const next = exists ? bookmarks.filter((b) => b.url !== bm.url) : [bm, ...bookmarks];
    setBookmarks(next);
    try {
      await fetch(`${baseUrl}/api/bookmarks`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ bookmarks: next }),
      });
    } catch {}
  };

  const openUrlInMobileBrowse = (url) => {
    setPendingUrl(url);
    setTab('browse');
  };

  const deleteDrop = async (id) => {
    setDrops((prev) => prev.filter((d) => d.id !== id));
    try {
      await fetch(`${baseUrl}/api/drop/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {}
  };

  const saveServer = async () => {
    const clean = normalizeServerUrl(urlDraft);
    setServerUrl(clean);
    setUrlDraft(clean);
    await AsyncStorage.setItem('kanso_server_url', clean);
    setSettingsOpen(false);
  };

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics} style={{ flex: 1, backgroundColor: '#05070d' }}>
      <LinearGradient
        colors={['#04060e', '#0a1938', '#170d2e', '#05070d']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.root}
      >
        <StatusBar style="light" />
        <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
          {/* Top Header */}
          <View style={styles.header}>
            <View style={styles.brandRow}>
              <View style={styles.ensoRing}>
                <View style={styles.ensoOrb} />
              </View>
              <View>
                <Text style={styles.brandTitle}>KANSO</Text>
                <Text style={styles.brandSub}>{user ? user.email : 'Cloud Sync & Remote'}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.statusPill}
              onPress={() => setSettingsOpen(true)}
              activeOpacity={0.8}
            >
              <View style={[styles.dot, desktopOnline && styles.dotOn]} />
              <Text style={styles.statusText}>
                {token ? (desktopOnline ? 'PC Connected' : 'PC Offline') : 'Server'}
              </Text>
            </TouchableOpacity>
          </View>

          {!token ? (
            <View style={styles.authWrap}>
              <GlassCard>
                <View style={styles.authSwitch}>
                  <TouchableOpacity
                    style={[styles.authTab, authMode === 'login' && styles.authTabActive]}
                    onPress={() => {
                      setAuthMode('login');
                      setAuthErr('');
                    }}
                  >
                    <Text style={[styles.authTabText, authMode === 'login' && styles.authTabTextActive]}>
                      Sign In
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.authTab, authMode === 'register' && styles.authTabActive]}
                    onPress={() => {
                      setAuthMode('register');
                      setAuthErr('');
                    }}
                  >
                    <Text style={[styles.authTabText, authMode === 'register' && styles.authTabTextActive]}>
                      Create Account
                    </Text>
                  </TouchableOpacity>
                </View>

                {authMode === 'register' && (
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Your Name"
                    placeholderTextColor="#71717a"
                    style={styles.authInput}
                  />
                )}
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Email address"
                  placeholderTextColor="#71717a"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.authInput}
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Password (min 8 chars)"
                  placeholderTextColor="#71717a"
                  secureTextEntry
                  style={styles.authInput}
                />
                <TextInput
                  value={urlDraft}
                  onChangeText={setUrlDraft}
                  placeholder="https://your-kanso.onrender.com"
                  placeholderTextColor="#71717a"
                  autoCapitalize="none"
                  style={styles.authInput}
                />

                {authErr ? <Text style={styles.errText}>{authErr}</Text> : null}

                <TouchableOpacity style={styles.authBtn} onPress={handleAuth} disabled={authBusy}>
                  <Text style={styles.authBtnText}>
                    {authBusy ? 'Connecting...' : authMode === 'register' ? 'Create Account & Sync' : 'Sign In'}
                  </Text>
                </TouchableOpacity>
              </GlassCard>
            </View>
          ) : (
            <>
              <View style={styles.content}>
                {tab === 'browse' && (
                  <BrowseScreen
                    baseUrl={baseUrl}
                    token={token}
                    bookmarks={bookmarks}
                    onToggleBookmark={handleToggleBookmark}
                    onSendToPc={(url) => sendCommand('open_url', { url })}
                    pendingUrl={pendingUrl}
                    onClearPendingUrl={() => setPendingUrl('')}
                  />
                )}
                {tab === 'remote' && (
                  <RemoteScreen
                    workspaces={pcState.workspaces}
                    activeWorkspaceId={pcState.activeWorkspaceId}
                    pcLocked={Boolean(pcState?.locked)}
                    desktopOnline={desktopOnline}
                    onSendCommand={sendCommand}
                  />
                )}
                {tab === 'tabs' && (
                  <TabsScreen
                    baseUrl={baseUrl}
                    token={token}
                    tabs={pcState.tabs || []}
                    activeTabId={pcState.activeTabId}
                    onSendCommand={sendCommand}
                    onOpenInMobile={openUrlInMobileBrowse}
                  />
                )}
                {tab === 'drop' && (
                  <DropZoneScreen
                    baseUrl={baseUrl}
                    token={token}
                    drops={drops}
                    onDeleteDrop={deleteDrop}
                    onOpenInMobile={openUrlInMobileBrowse}
                  />
                )}
              </View>

              <View style={styles.dockWrap}>
                <View style={styles.dock}>
                  {[
                    { id: 'browse', label: 'Browse', icon: 'globe-outline' },
                    { id: 'tabs', label: 'PC Tabs', icon: 'layers-outline' },
                    { id: 'remote', label: 'Remote', icon: 'game-controller-outline' },
                    { id: 'drop', label: 'Drop', icon: 'cloud-upload-outline' },
                  ].map((item) => {
                    const active = tab === item.id;
                    return (
                      <TouchableOpacity
                        key={item.id}
                        onPress={() => setTab(item.id)}
                        style={[styles.dockItem, active && styles.dockItemActive]}
                        activeOpacity={0.8}
                      >
                        <Ionicons name={item.icon} size={18} color={active ? '#ffffff' : '#a1a1aa'} />
                        <Text style={[styles.dockText, active && styles.dockTextActive]}>{item.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </>
          )}
        </SafeAreaView>

        <Modal visible={settingsOpen} transparent animationType="fade">
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Kanso Server & Account</Text>
              <Text style={styles.modalSub}>
                Use your Cloud HTTPS URL (e.g. https://kanso.onrender.com) or local Wi-Fi URL.
              </Text>
              <TextInput
                value={urlDraft}
                onChangeText={setUrlDraft}
                placeholder="https://your-kanso-server.com"
                placeholderTextColor="#71717a"
                style={styles.modalInput}
                autoCapitalize="none"
              />
              {token ? (
                <TouchableOpacity
                  style={styles.logoutBtn}
                  onPress={() => {
                    setSettingsOpen(false);
                    handleLogout();
                  }}
                >
                  <Text style={styles.logoutText}>Sign Out ({user?.email})</Text>
                </TouchableOpacity>
              ) : null}
              <View style={styles.modalRow}>
                <TouchableOpacity style={styles.modalCancel} onPress={() => setSettingsOpen(false)}>
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalSave} onPress={saveServer}>
                  <Text style={styles.modalSaveText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ensoRing: {
    width: 34, height: 34, borderRadius: 17, borderWidth: 4, borderColor: '#0a84ff',
    borderTopColor: 'rgba(255,255,255,0.85)', alignItems: 'flex-end', justifyContent: 'flex-end', padding: 3,
  },
  ensoOrb: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#38bdf8' },
  brandTitle: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 2 },
  brandSub: { color: '#a1a1aa', fontSize: 10, maxWidth: 160 },
  statusPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#f43f5e' },
  dotOn: { backgroundColor: '#30d158' },
  statusText: { color: '#f4f4f5', fontSize: 11, fontWeight: '600' },
  authWrap: { flex: 1, justifyContent: 'center', paddingBottom: 40 },
  authSwitch: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 14, padding: 4, marginBottom: 14,
  },
  authTab: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  authTabActive: { backgroundColor: '#0a84ff' },
  authTabText: { color: '#a1a1aa', fontSize: 12, fontWeight: '600' },
  authTabTextActive: { color: '#ffffff' },
  authInput: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11, color: '#fff', fontSize: 13, marginBottom: 10,
  },
  errText: { color: '#f43f5e', fontSize: 12, marginBottom: 10 },
  authBtn: { backgroundColor: '#0a84ff', borderRadius: 16, paddingVertical: 13, alignItems: 'center', marginTop: 2 },
  authBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  content: { flex: 1 },
  dockWrap: { position: 'absolute', bottom: 18, left: 16, right: 16 },
  dock: {
    flexDirection: 'row', padding: 6, borderRadius: 999, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', backgroundColor: 'rgba(15, 20, 32, 0.84)',
  },
  dockItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 11, borderRadius: 999 },
  dockItemActive: { backgroundColor: '#0a84ff' },
  dockText: { color: '#a1a1aa', fontSize: 12, fontWeight: '600' },
  dockTextActive: { color: '#ffffff' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 24 },
  modalCard: {
    backgroundColor: '#121624', borderRadius: 24, padding: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', gap: 12,
  },
  modalTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  modalSub: { color: '#a1a1aa', fontSize: 12, lineHeight: 17 },
  modalInput: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, color: '#fff', fontSize: 13,
  },
  logoutBtn: { paddingVertical: 8 },
  logoutText: { color: '#f43f5e', fontSize: 12, fontWeight: '600' },
  modalRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 4 },
  modalCancel: { paddingHorizontal: 16, paddingVertical: 10 },
  modalCancelText: { color: '#a1a1aa', fontSize: 13, fontWeight: '600' },
  modalSave: { backgroundColor: '#0a84ff', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14 },
  modalSaveText: { color: '#fff', fontSize: 13, fontWeight: '600' },
});
