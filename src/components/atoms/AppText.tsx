import React from 'react';
import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';

export type TextVariant = 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: string;
  muted?: boolean;
  bold?: boolean;
}

export function AppText({
  variant = 'body',
  color,
  muted = false,
  bold = false,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { theme } = useTheme();

  const variantStyle: TextStyle = (() => {
    switch (variant) {
      case 'h1':
        return { fontSize: theme.typography.h1, fontWeight: '700' };
      case 'h2':
        return { fontSize: theme.typography.h2, fontWeight: '700' };
      case 'h3':
        return { fontSize: theme.typography.h3, fontWeight: '600' };
      case 'label':
        return { fontSize: theme.typography.body, fontWeight: '600' };
      case 'caption':
        return { fontSize: theme.typography.caption, fontWeight: '400' };
      case 'body':
      default:
        return { fontSize: theme.typography.body, fontWeight: '400' };
    }
  })();

  const resolvedColor =
    color ?? (muted ? theme.colors.textMuted : theme.colors.text);

  return (
    <Text
      style={[
        variantStyle,
        { color: resolvedColor },
        bold ? styles.bold : undefined,
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  bold: {
    fontWeight: '700',
  },
});
