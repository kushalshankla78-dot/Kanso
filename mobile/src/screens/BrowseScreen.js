import React, { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import GlassCard from '../components/GlassCard';

const MOBILE_CHROME_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

const QUICK_SITES = [
  { name: 'Google', url: 'https://www.google.com' },
  { name: 'GitHub', url: 'https://github.com' },
  { name: 'arXiv', url: 'https://arxiv.org' },
  { name: 'YouTube', url: 'https://m.youtube.com' },
];

function normalizeUrl(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed) return 'kanso://newtab';
  if (trimmed.startsWith('kanso://')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[^\s]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) return `https://${trimmed}`;
  return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
}

function makeMobileTab(url = 'kanso://newtab', isPrivate = false) {
  return {
    id: `mtab-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    url,
    title: isPrivate && url === 'kanso://newtab' ? 'Private' : url === 'kanso://newtab' ? 'New Tab' : url,
    isPrivate,
    canGoBack: false,
    canGoForward: false,
    loading: false,
  };
}

export default function BrowseScreen({
  baseUrl,
  token,
  bookmarks,
  onToggleBookmark,
  onSendToPc,
  pendingUrl,
  onClearPendingUrl,
}) {
  const [tabs, setTabs] = useState(() => [makeMobileTab('kanso://newtab', false)]);
  const [activeId, setActiveId] = useState(() => tabs[0].id);
  const [address, setAddress] = useState('');
  const [homeQuery, setHomeQuery] = useState('');
  const webRefs = useRef({});

  const activeTab = tabs.find((t) => t.id === activeId) || tabs[0];
  const isNewTab = !activeTab || activeTab.url === 'kanso://newtab';
  const isBookmarked = Boolean(
    activeTab && !isNewTab && (bookmarks || []).some((b) => b.url === activeTab.url)
  );

  // Open URLs pushed from PC Tabs / History / Drop Zone directly inside Browse
  useEffect(() => {
    if (!pendingUrl) return;
    const created = makeMobileTab(pendingUrl, false);
    setTabs((prev) => [...prev, created]);
    setActiveId(created.id);
    setAddress(pendingUrl);
    onClearPendingUrl();
  }, [pendingUrl, onClearPendingUrl]);

  useEffect(() => {
    if (activeTab) {
      setAddress(activeTab.url === 'kanso://newtab' ? '' : activeTab.url);
    }
  }, [activeId, activeTab?.url]);

  // Android hardware Back button navigates back inside webpage just like Chrome
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (activeTab && activeTab.url !== 'kanso://newtab') {
        if (activeTab.canGoBack) {
          webRefs.current[activeTab.id]?.goBack();
        } else {
          updateTab(activeTab.id, { url: 'kanso://newtab', title: 'New Tab', canGoBack: false });
        }
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [activeTab]);

  const updateTab = (id, patch) => {
    setTabs((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const addTab = (isPrivate = false) => {
    const created = makeMobileTab('kanso://newtab', isPrivate);
    setTabs((prev) => [...prev, created]);
    setActiveId(created.id);
  };

  const closeTab = (id) => {
    setTabs((prev) => {
      const rest = prev.filter((t) => t.id !== id);
      if (rest.length === 0) {
        const fresh = makeMobileTab('kanso://newtab', false);
        setActiveId(fresh.id);
        return [fresh];
      }
      if (activeId === id) setActiveId(rest[rest.length - 1].id);
      return rest;
    });
  };

  const navigate = (rawInput) => {
    const url = normalizeUrl(rawInput);
    updateTab(activeTab.id, { url, title: url === 'kanso://newtab' ? 'New Tab' : url });
    setAddress(url === 'kanso://newtab' ? '' : url);
  };

  const recordMobileHistory = async (url, title) => {
    if (!token || !url || url.startsWith('kanso://')) return;
    try {
      await fetch(`${baseUrl}/api/history/record`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ url, title: title || url, snippet: '' }),
      });
    } catch {}
  };

  return (
    <View style={styles.container}>
      {/* Compact Browser Omnibox & Controls */}
      <View style={styles.topControls}>
        <View style={styles.navRow}>
          <TouchableOpacity
            disabled={!activeTab?.canGoBack}
            onPress={() => webRefs.current[activeTab.id]?.goBack()}
            style={[styles.iconBtn, !activeTab?.canGoBack && styles.disabled]}
          >
            <Ionicons name="chevron-back" size={16} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            disabled={!activeTab?.canGoForward}
            onPress={() => webRefs.current[activeTab.id]?.goForward()}
            style={[styles.iconBtn, !activeTab?.canGoForward && styles.disabled]}
          >
            <Ionicons name="chevron-forward" size={16} color="#fff" />
          </TouchableOpacity>

          <View style={styles.addressWrap}>
            {activeTab?.isPrivate && (
              <Ionicons name="shield" size={13} color="#bf5af2" style={{ marginRight: 5 }} />
            )}
            <TextInput
              value={address}
              onChangeText={setAddress}
              onSubmitEditing={() => navigate(address)}
              placeholder="Search Google or enter URL..."
              placeholderTextColor="#71717a"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              returnKeyType="go"
              style={styles.addressInput}
            />
            {!isNewTab && (
              <TouchableOpacity
                onPress={() =>
                  onToggleBookmark({
                    id: `bm-${Date.now()}`,
                    title: activeTab.title || activeTab.url,
                    url: activeTab.url,
                    favicon: '',
                  })
                }
                style={{ padding: 4 }}
              >
                <Ionicons
                  name={isBookmarked ? 'star' : 'star-outline'}
                  size={15}
                  color={isBookmarked ? '#0a84ff' : '#a1a1aa'}
                />
              </TouchableOpacity>
            )}
          </View>

          {!isNewTab && (
            <TouchableOpacity
              onPress={() => onSendToPc(activeTab.url)}
              style={styles.pcBtn}
              title="Open this page on PC"
            >
              <Ionicons name="laptop-outline" size={16} color="#30d158" />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() =>
              isNewTab ? addTab(false) : webRefs.current[activeTab.id]?.reload()
            }
            style={styles.iconBtn}
          >
            <Ionicons name={isNewTab ? 'add' : 'refresh'} size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Horizontal Mobile Tabs Strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsStrip}
        >
          {tabs.map((t) => {
            const active = t.id === activeTab.id;
            return (
              <TouchableOpacity
                key={t.id}
                onPress={() => setActiveId(t.id)}
                style={[
                  styles.tabChip,
                  active && styles.tabChipActive,
                  t.isPrivate && active && styles.tabChipPrivate,
                ]}
              >
                {t.isPrivate && <Ionicons name="shield" size={11} color="#e9d5ff" />}
                <Text style={styles.tabChipText} numberOfLines={1}>
                  {t.title || 'New Tab'}
                </Text>
                <TouchableOpacity onPress={() => closeTab(t.id)} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                  <Ionicons name="close" size={12} color="#d4d4d8" />
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity onPress={() => addTab(false)} style={styles.newTabChip}>
            <Ionicons name="add" size={14} color="#a1a1aa" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => addTab(true)} style={styles.newTabChip}>
            <Ionicons name="shield-outline" size={13} color="#bf5af2" />
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Main Browser Viewport */}
      <View style={styles.viewport}>
        {activeTab?.loading && <View style={styles.loadingBar} />}

        {isNewTab ? (
          <ScrollView contentContainerStyle={styles.homeWrap} showsVerticalScrollIndicator={false}>
            <View style={styles.homeHero}>
              <Text style={styles.homeBadge}>
                {activeTab?.isPrivate ? '🛡️ PRIVATE SESSION' : '◎ KANSO MOBILE'}
              </Text>
              <Text style={styles.homeTitle}>Browse & Sync</Text>
              <Text style={styles.homeSub}>
                {activeTab?.isPrivate
                  ? 'History & cookies are isolated and cleared'
                  : 'Bookmarks & history stay synced with your PC'}
              </Text>
            </View>

            <View style={styles.homeSearchRow}>
              <TextInput
                value={homeQuery}
                onChangeText={setHomeQuery}
                onSubmitEditing={() => {
                  navigate(homeQuery);
                  setHomeQuery('');
                }}
                placeholder="Search Google or type any website..."
                placeholderTextColor="#71717a"
                autoCapitalize="none"
                returnKeyType="go"
                style={styles.homeSearchInput}
              />
              <TouchableOpacity
                onPress={() => {
                  navigate(homeQuery);
                  setHomeQuery('');
                }}
                style={styles.homeGoBtn}
              >
                <Text style={styles.homeGoText}>Go</Text>
              </TouchableOpacity>
            </View>

            <GlassCard>
              <Text style={styles.cardTitle}>QUICK LAUNCH</Text>
              <View style={styles.quickGrid}>
                {QUICK_SITES.map((s) => (
                  <TouchableOpacity key={s.name} style={styles.quickTile} onPress={() => navigate(s.url)}>
                    <Text style={styles.quickName}>{s.name}</Text>
                    <Ionicons name="arrow-up-outline" size={13} color="#71717a" style={{ transform: [{ rotate: '45deg' }] }} />
                  </TouchableOpacity>
                ))}
              </View>
            </GlassCard>

            <GlassCard>
              <Text style={styles.cardTitle}>SYNCED CLOUD BOOKMARKS ({(bookmarks || []).length})</Text>
              {(!bookmarks || bookmarks.length === 0) ? (
                <Text style={styles.emptyBm}>
                  Star a page on your PC (Ctrl+D) or here to sync bookmarks across devices.
                </Text>
              ) : (
                <View style={{ gap: 8 }}>
                  {bookmarks.map((bm) => (
                    <TouchableOpacity key={bm.id} style={styles.bmRow} onPress={() => navigate(bm.url)}>
                      <Ionicons name="star" size={14} color="#0a84ff" />
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={styles.bmTitle} numberOfLines={1}>{bm.title}</Text>
                        <Text style={styles.bmUrl} numberOfLines={1}>{bm.url}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </GlassCard>
          </ScrollView>
        ) : (
          <WebView
            key={`${activeTab.id}-${activeTab.isPrivate ? 'priv' : 'norm'}`}
            ref={(el) => {
              if (el) webRefs.current[activeTab.id] = el;
            }}
            source={{ uri: activeTab.url }}
            userAgent={MOBILE_CHROME_UA}
            incognito={Boolean(activeTab.isPrivate)}
            allowsBackForwardNavigationGestures
            setSupportMultipleWindows={false}
            javaScriptEnabled
            domStorageEnabled
            allowsFullscreenVideo
            onOpenWindow={(ev) => {
              const targetUrl = ev.nativeEvent?.targetUrl;
              if (targetUrl) {
                const created = makeMobileTab(targetUrl, Boolean(activeTab.isPrivate));
                setTabs((prev) => [...prev, created]);
                setActiveId(created.id);
              }
            }}
            onShouldStartLoadWithRequest={(req) => {
              if (req.url && /^https:\/\/accounts\.google\.com\//i.test(req.url)) {
                WebBrowser.openBrowserAsync(req.url).catch(() => {});
                return false;
              }
              if (req.url && !/^https?:\/\//i.test(req.url) && !/^about:/i.test(req.url)) {
                Linking.openURL(req.url).catch(() => {});
                return false;
              }
              return true;
            }}
            onLoadStart={() => updateTab(activeTab.id, { loading: true })}
            onLoadEnd={(ev) => {
              const nav = ev.nativeEvent;
              updateTab(activeTab.id, {
                loading: false,
                url: nav.url || activeTab.url,
                title: nav.title || nav.url || activeTab.title,
                canGoBack: nav.canGoBack,
                canGoForward: nav.canGoForward,
              });
              if (!activeTab.isPrivate && nav.url) {
                recordMobileHistory(nav.url, nav.title);
              }
            }}
            onNavigationStateChange={(nav) => {
              updateTab(activeTab.id, {
                url: nav.url || activeTab.url,
                title: nav.title || activeTab.title,
                canGoBack: nav.canGoBack,
                canGoForward: nav.canGoForward,
              });
              if (nav.url && activeTab.id === activeId) setAddress(nav.url);
            }}
            style={styles.webview}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingBottom: 88 },
  topControls: { gap: 8, marginBottom: 8 },
  navRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconBtn: {
    width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  pcBtn: {
    width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(48, 209, 88, 0.14)', borderWidth: 1, borderColor: 'rgba(48, 209, 88, 0.35)',
  },
  disabled: { opacity: 0.3 },
  addressWrap: {
    flex: 1, flexDirection: 'row', alignItems: 'center', height: 36, paddingHorizontal: 12,
    borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
  },
  addressInput: { flex: 1, color: '#fff', fontSize: 12, paddingVertical: 0 },
  tabsStrip: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tabChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: 130,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  tabChipActive: { backgroundColor: '#0a84ff', borderColor: 'rgba(255,255,255,0.28)' },
  tabChipPrivate: { backgroundColor: '#bf5af2', borderColor: 'rgba(255,255,255,0.28)' },
  tabChipText: { color: '#fff', fontSize: 11, fontWeight: '600', maxWidth: 82 },
  newTabChip: {
    width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  viewport: {
    flex: 1, borderRadius: 22, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(10,14,24,0.55)',
  },
  loadingBar: { height: 2.5, width: '100%', backgroundColor: '#0a84ff' },
  webview: { flex: 1, backgroundColor: '#ffffff' },
  homeWrap: { padding: 16, gap: 14 },
  homeHero: { alignItems: 'center', paddingVertical: 10 },
  homeBadge: { color: '#0a84ff', fontSize: 10, fontWeight: '700', letterSpacing: 1.5, marginBottom: 6 },
  homeTitle: { color: '#fff', fontSize: 26, fontWeight: '300' },
  homeSub: { color: '#a1a1aa', fontSize: 11, marginTop: 4, textAlign: 'center' },
  homeSearchRow: { flexDirection: 'row', gap: 8 },
  homeSearchInput: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: 18, paddingHorizontal: 14, paddingVertical: 11, color: '#fff', fontSize: 13,
  },
  homeGoBtn: {
    backgroundColor: '#0a84ff', borderRadius: 18, paddingHorizontal: 18, justifyContent: 'center',
  },
  homeGoText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  cardTitle: { color: '#a1a1aa', fontSize: 10, fontWeight: '700', letterSpacing: 1.2, marginBottom: 10 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
  quickTile: {
    width: '48%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 12, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  quickName: { color: '#fff', fontSize: 13, fontWeight: '600' },
  emptyBm: { color: '#71717a', fontSize: 12, lineHeight: 17 },
  bmRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10,
    borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  bmTitle: { color: '#fff', fontSize: 12, fontWeight: '600' },
  bmUrl: { color: '#a1a1aa', fontSize: 10, marginTop: 2 },
});
