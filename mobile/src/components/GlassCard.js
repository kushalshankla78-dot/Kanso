import React from 'react';
import { StyleSheet, View } from 'react-native';

export default function GlassCard({ children, style }) {
  return (
    <View style={[styles.wrapper, style]}>
      <View style={styles.specularTop} />
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    backgroundColor: 'rgba(18, 24, 39, 0.78)',
  },
  specularTop: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  inner: {
    padding: 16,
  },
});
