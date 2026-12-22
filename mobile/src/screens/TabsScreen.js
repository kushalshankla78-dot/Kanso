import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GlassCard from '../components/GlassCard';

export default function TabsScreen({ baseUrl, token, tabs, activeTabId, onSendCommand, onOpenInMobile }) {
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${baseUrl}/api/history/search?q=${encodeURIComponent(query)}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (active) setHistory(data.results || []);
      } catch {}
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, baseUrl, token]);

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Live PC Tabs */}
      <GlassCard>
        <Text style={styles.sectionLabel}>LIVE PC TABS ({tabs.length})</Text>
        <View style={styles.list}>
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            return (
              <View key={tab.id} style={[styles.item, isActive && styles.itemActive]}>
                <TouchableOpacity
                  style={styles.itemMain}
                  onPress={() =>
                    onSendCommand('switch_tab', { tabId: tab.id, workspaceId: tab.workspaceId })
                  }
                >
                  <Text style={styles.itemTitle} numberOfLines={1}>
                    {isActive ? '● ' : ''}
                    {tab.title || 'New Tab'}
                  </Text>
                  <Text style={styles.itemSub} numberOfLines={1}>
                    {tab.url}
                  </Text>
                </TouchableOpacity>
                {tab.url?.startsWith('http') && (
                  <TouchableOpacity
                    style={styles.iconBtn}
                    onPress={() => onOpenInMobile(tab.url)}
                  >
                    <Ionicons name="open-outline" size={16} color="#0a84ff" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => onSendCommand('close_tab', { tabId: tab.id })}
                >
                  <Ionicons name="close" size={16} color="#f43f5e" />
                </TouchableOpacity>
              </View>
            );
          })}
          {tabs.length === 0 && (
            <Text style={styles.emptyText}>No open tabs synced yet.</Text>
          )}
        </View>
      </GlassCard>

      {/* Semantic History Search */}
      <GlassCard>
        <Text style={styles.sectionLabel}>SEMANTIC HISTORY SEARCH (AI)</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search history by meaning (e.g. transformers)..."
          placeholderTextColor="#71717a"
          style={styles.searchInput}
        />
        <View style={styles.list}>
          {history.slice(0, 8).map((h) => (
            <View key={h.id} style={styles.item}>
              <TouchableOpacity
                style={styles.itemMain}
                onPress={() => onSendCommand('open_url', { url: h.url })}
              >
                <Text style={styles.itemTitle} numberOfLines={1}>
                  {h.title}
                </Text>
                <Text style={styles.itemSub} numberOfLines={1}>
                  {h.score ? `sim ${h.score} • ` : ''}
                  {h.url}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => onOpenInMobile(h.url)}>
                <Ionicons name="phone-portrait-outline" size={15} color="#0a84ff" />
              </TouchableOpacity>
            </View>
          ))}
          {history.length === 0 && (
            <Text style={styles.emptyText}>Browse pages on PC to populate semantic history.</Text>
          )}
        </View>
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14, paddingBottom: 110 },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: '#a1a1aa',
    marginBottom: 10,
  },
  searchInput: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#ffffff',
    fontSize: 13,
    marginBottom: 10,
  },
  list: { gap: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  itemActive: {
    borderColor: 'rgba(10,132,255,0.55)',
    backgroundColor: 'rgba(10,132,255,0.12)',
  },
  itemMain: { flex: 1, minWidth: 0 },
  itemTitle: { color: '#ffffff', fontSize: 13, fontWeight: '600' },
  itemSub: { color: '#a1a1aa', fontSize: 11, marginTop: 2 },
  iconBtn: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  emptyText: { color: '#71717a', fontSize: 12 },
});
