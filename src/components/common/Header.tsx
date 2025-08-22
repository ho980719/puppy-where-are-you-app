import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Avatar } from '../ui/Avatar';
import { theme } from '../../utils/theme';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  showAvatar?: boolean;
  avatarSrc?: string;
  avatarFallback?: string;
  onAvatarPress?: () => void;
  rightComponent?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'PetWalk',
  subtitle,
  showAvatar = true,
  avatarSrc,
  avatarFallback = '김',
  onAvatarPress,
  rightComponent,
}) => {
  return (
    <View style={styles.header}>
      <View style={styles.leftSection}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      
      <View style={styles.rightSection}>
        {rightComponent}
        {showAvatar && (
          <TouchableOpacity onPress={onAvatarPress} disabled={!onAvatarPress}>
            <Avatar 
              src={avatarSrc} 
              fallback={avatarFallback} 
              size={32} 
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  leftSection: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.mutedForeground,
    marginTop: 2,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
});
