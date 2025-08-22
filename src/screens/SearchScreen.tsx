import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaWrapper } from '../components/common/SafeAreaWrapper';
import { Header } from '../components/common/Header';
import { theme } from '../utils/theme';

export const SearchScreen: React.FC = () => {
  return (
    <SafeAreaWrapper>
      <Header title="검색" />
      <View style={styles.container}>
        <Text style={styles.title}>검색 화면</Text>
        <Text style={styles.subtitle}>반려동물 동반 가능한 장소 검색</Text>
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

