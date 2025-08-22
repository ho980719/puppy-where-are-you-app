import React from 'react';
import { TextInput, StyleSheet, TextInputProps, ViewStyle } from 'react-native';
import { theme } from '../../utils/theme';

interface InputProps extends TextInputProps {
  style?: ViewStyle;
}

export const Input: React.FC<InputProps> = ({ style, ...props }) => {
  return (
    <TextInput
      style={[styles.input, style]}
      placeholderTextColor={theme.colors.mutedForeground}
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  input: {
    height: 36,
    width: '100%',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: 'transparent',
    paddingHorizontal: 12,
    paddingVertical: 4,
    fontSize: 14,
    color: theme.colors.foreground,
  },
});
