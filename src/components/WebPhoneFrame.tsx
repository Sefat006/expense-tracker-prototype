import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';

interface Props {
  children: React.ReactNode;
}

export function WebPhoneFrame({ children }: Props) {
  if (Platform.OS !== 'web') {
    return <View style={styles.nativeRoot}>{children}</View>;
  }

  return (
    <View style={styles.webBackdrop}>
      <View style={styles.phoneShell}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  nativeRoot: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  webBackdrop: {
    flex: 1,
    minHeight: '100vh' as any,
    backgroundColor: '#090D16',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  phoneShell: {
    width: '100%',
    maxWidth: 412,
    height: '92vh' as any,
    maxHeight: 860,
    backgroundColor: '#0F172A',
    borderRadius: 32,
    overflow: 'hidden',
    borderWidth: 6,
    borderColor: '#1E293B',
  },
});