import React from 'react';
import { View, Image, Text, StyleSheet, ViewStyle } from 'react-native';
import { theme } from '../../utils/theme';

interface AvatarProps {
  src?: string;
  fallback?: string;
  size?: number;
  style?: ViewStyle;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  fallback,
  size = 40,
  style
}) => {
  const avatarStyle = [
    styles.avatar,
    { width: size, height: size, borderRadius: size / 2 },
    style
  ];

  const fallbackStyle = [
    styles.fallback,
    { width: size, height: size, borderRadius: size / 2 }
  ];

  return (
    <View style={avatarStyle}>
      {src ? (
        <Image
          source={{ uri: src }}
          style={avatarStyle}
          resizeMode="cover"
        />
      ) : (
        <View style={fallbackStyle}>
          <Text style={[styles.fallbackText, { fontSize: size * 0.4 }]}>
            {fallback || '?'}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: {
    overflow: 'hidden',
  },
  fallback: {
    backgroundColor: theme.colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    color: theme.colors.mutedForeground,
    fontWeight: '500',
  },
});
