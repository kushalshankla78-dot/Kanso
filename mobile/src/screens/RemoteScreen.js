import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GlassCard from '../components/GlassCard';

export default function RemoteScreen({
  workspaces,
  activeWorkspaceId,
  pcLocked = false,
  desktopOnline = false,
  onSendCommand,
}) {
  const [urlInput, setUrlInput] = useState('');

  const handleOpenUrl = () => {
    if (!urlInput.trim()) return;
    onSendCommand('open_url', { url: urlInput.trim() });
    setUrlInput('');
  };

  const remoteButtons = [
    { label: 'Scroll Up', icon: 'arrow-up', action: 'scroll_up', color: '#e4e4e7' },
    { label: 'Scroll Down', icon: 'arrow-down', action: 'scroll_down', color: '#e4e4e7' },
    { label: 'Reload Tab', icon: 'refresh', action: 'reload', color: '#e4e4e7' },
    { label: 'New PC Tab', icon: 'add-circle-outline', action: 'new_tab', color: '#0a84ff' },
    { label: 'Spotify Play', icon: 'play', action: 'spotify_toggle', color: '#1DB954' },
    { label: 'Spotify Next', icon: 'play-skip-forward', action: 'spotify_next', color: '#1DB954' },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* PC Browser Lock */}
      <GlassCard>
        <View style={styles.lockRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionLabel}>PC BROWSER LOCK</Text>
            <Text style={styles.lockStatusText}>
              {!desktopOnline
                ? 'PC Offline'
                : pcLocked
                ? 'Locked — Tap to unlock PC'
                : 'Unlocked — Tap to lock PC'}
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.lockBtn,
              pcLocked ? styles.lockBtnUnlock : styles.lockBtnLock,
              !desktopOnline && { opacity: 0.45 },
            ]}
            activeOpacity={0.85}
            disabled={!desktopOnline}
            onPress={() => onSendCommand(pcLocked ? 'unlock_browser' : 'lock_browser')}
          >
            <Ionicons
              name={pcLocked ? 'lock-open' : 'lock-closed'}
              size={16}
              color="#ffffff"
            />
            <Text style={styles.lockBtnText}>
              {pcLocked ? 'Unlock PC' : 'Lock PC'}
            </Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {/* Send URL to PC */}
      <GlassCard>
        <Text style={styles.sectionLabel}>OPEN ON PC SCREEN</Text>
        <View style={styles.inputRow}>
          <TextInput
            value={urlInput}
            onChangeText={setUrlInput}
            placeholder="youtube.com, arxiv.org, or search..."
            placeholderTextColor="#71717a"
            style={styles.input}
            autoCapitalize="none"
            returnKeyType="go"
            onSubmitEditing={handleOpenUrl}
          />
          <TouchableOpacity style={styles.primaryBtn} onPress={handleOpenUrl} activeOpacity={0.85}>
            <Text style={styles.primaryBtnText}>Open</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {/* Remote Control Grid */}
      <GlassCard>
        <Text style={styles.sectionLabel}>PC & MEDIA REMOTE</Text>
        <View style={styles.grid}>
          {remoteButtons.map((btn) => (
            <TouchableOpacity
              key={btn.action}
              style={styles.gridBtn}
              activeOpacity={0.75}
              onPress={() => onSendCommand(btn.action)}
            >
              <Ionicons name={btn.icon} size={18} color={btn.color} />
              <Text style={styles.gridBtnText}>{btn.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </GlassCard>

      {/* Workspace Switcher */}
      <GlassCard>
        <Text style={styles.sectionLabel}>PC WORKSPACES</Text>
        <View style={styles.wsWrap}>
          {(workspaces || []).map((ws) => {
            const active = ws.id === activeWorkspaceId;
            return (
              <TouchableOpacity
                key={ws.id}
                onPress={() => onSendCommand('switch_workspace', { workspaceId: ws.id })}
                style={[styles.wsPill, active && styles.wsPillActive]}
                activeOpacity={0.8}
              >
                <Text style={[styles.wsText, active && styles.wsTextActive]}>
                  {ws.emoji} {ws.name}
                </Text>
              </TouchableOpacity>
            );
          })}
          {(!workspaces || workspaces.length === 0) && (
            <Text style={styles.emptyText}>Connect to PC Kanso to sync workspaces.</Text>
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
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: '#ffffff',
    fontSize: 13,
  },
  primaryBtn: {
    backgroundColor: '#0a84ff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  primaryBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  gridBtn: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
  },
  gridBtnText: { color: '#f4f4f5', fontSize: 12, fontWeight: '500' },
  wsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  wsPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  wsPillActive: {
    backgroundColor: '#0a84ff',
    borderColor: 'rgba(255,255,255,0.25)',
  },
  wsText: { color: '#d4d4d8', fontSize: 12, fontWeight: '500' },
  wsTextActive: { color: '#ffffff', fontWeight: '600' },
  emptyText: { color: '#71717a', fontSize: 12 },
  lockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  lockStatusText: {
    color: '#e4e4e7',
    fontSize: 12,
    fontWeight: '500',
  },
  lockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  lockBtnLock: {
    backgroundColor: '#ff453a',
  },
  lockBtnUnlock: {
    backgroundColor: '#30d158',
  },
  lockBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
});
