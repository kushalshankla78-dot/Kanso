import React, { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import GlassCard from '../components/GlassCard';

export default function DropZoneScreen({ baseUrl, token, drops, onDeleteDrop, onOpenInMobile }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const uploadUri = async (uri, name, mimeType) => {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', {
        uri,
        name: name || 'mobile-upload',
        type: mimeType || 'application/octet-stream',
      });
      fd.append('sender', 'mobile');
      await fetch(`${baseUrl}/api/drop/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
    } finally {
      setBusy(false);
    }
  };

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.9 });
    if (!res.canceled && res.assets?.[0]) {
      const asset = res.assets[0];
      await uploadUri(asset.uri, asset.fileName || `photo_${Date.now()}.jpg`, asset.mimeType || 'image/jpeg');
    }
  };

  const pickFile = async () => {
    const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (!res.canceled && res.assets?.[0]) {
      const asset = res.assets[0];
      await uploadUri(asset.uri, asset.name, asset.mimeType);
    }
  };

  const sendNote = async () => {
    if (!note.trim()) return;
    const text = note.trim();
    setNote('');
    await fetch(`${baseUrl}/api/drop/note`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ kind: 'note', name: 'From Phone', detail: text, sender: 'mobile' }),
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <GlassCard>
        <Text style={styles.sectionLabel}>SHARE TO PC DROP ZONE</Text>
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={pickPhoto} disabled={busy}>
            <Ionicons name="images-outline" size={18} color="#fff" />
            <Text style={styles.actionText}>{busy ? 'Sending...' : 'Photo'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={pickFile} disabled={busy}>
            <Ionicons name="document-outline" size={18} color="#fff" />
            <Text style={styles.actionText}>File / PDF</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputRow}>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Send quick note or link..."
            placeholderTextColor="#71717a"
            style={styles.input}
            returnKeyType="send"
            onSubmitEditing={sendNote}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={sendNote}>
            <Ionicons name="send" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      </GlassCard>

      <GlassCard>
        <Text style={styles.sectionLabel}>SHARED STREAM ({drops.length})</Text>
        <View style={styles.list}>
          {drops.map((d) => (
            <View key={d.id} style={styles.item}>
              <View style={styles.itemMain}>
                <Text style={styles.itemTitle} numberOfLines={1}>
                  {d.name}
                </Text>
                <Text style={styles.itemSub} numberOfLines={2}>
                  {d.detail} • {d.created_at}
                </Text>
              </View>
              {d.kind === 'file' ? (
                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={() => Linking.openURL(`${baseUrl}/api/drop/file/${d.id}?token=${encodeURIComponent(token)}`)}
                >
                  <Text style={styles.saveBtnText}>Save</Text>
                </TouchableOpacity>
              ) : d.detail?.startsWith('http') ? (
                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={() => onOpenInMobile(d.detail)}
                >
                  <Text style={styles.saveBtnText}>Open</Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity style={styles.delBtn} onPress={() => onDeleteDrop(d.id)}>
                <Ionicons name="trash-outline" size={15} color="#a1a1aa" />
              </TouchableOpacity>
            </View>
          ))}
          {drops.length === 0 && <Text style={styles.emptyText}>Nothing dropped yet.</Text>}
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
  actionRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0a84ff',
    paddingVertical: 12,
    borderRadius: 16,
  },
  actionText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#ffffff',
    fontSize: 13,
  },
  sendBtn: {
    backgroundColor: '#5e5ce6',
    borderRadius: 16,
    padding: 12,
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
  itemMain: { flex: 1, minWidth: 0 },
  itemTitle: { color: '#fff', fontSize: 13, fontWeight: '600' },
  itemSub: { color: '#a1a1aa', fontSize: 11, marginTop: 2 },
  saveBtn: {
    backgroundColor: '#0a84ff',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  saveBtnText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  delBtn: { padding: 6 },
  emptyText: { color: '#71717a', fontSize: 12 },
});
