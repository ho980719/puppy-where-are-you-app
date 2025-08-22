import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaWrapper } from '../components/common/SafeAreaWrapper';
import { Header } from '../components/common/Header';
import { theme } from '../utils/theme';

export const ProfileScreen: React.FC = () => {
  return (
    <SafeAreaWrapper>
      <Header title="프로필" showAvatar={false} />
      <View style={styles.container}>
        <Text style={styles.title}>프로필 화면</Text>
        <Text style={styles.subtitle}>사용자 정보 및 설정</Text>
      </View>
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.foreground,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.mutedForeground,
  },
});

