import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeContext';

export interface BadgeProps {
  label: string;
  tone?: 'primary' | 'secondary' | 'neutral' | 'success' | 'warning';
  style?: ViewStyle;
}

export function Badge({ label, tone = 'primary', style }: BadgeProps) {
  const { theme } = useTheme();

  const bg = (() => {
    switch (tone) {
      case 'primary':
        return theme.colors.badgeBg;
      case 'secondary':
        return theme.colors.surfaceAlt;
      case 'success':
        return '#DCFCE7';
      case 'warning':
        return '#FEF3C7';
      case 'neutral':
      default:
        return theme.colors.surfaceAlt;
    }
  })();

  const fg = (() => {
    switch (tone) {
      case 'primary':
        return theme.colors.primary;
      case 'success':
        return '#15803D';
      case 'warning':
        return '#B45309';
      case 'secondary':
      case 'neutral':
      default:
        return theme.colors.text;
    }
  })();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: bg,
          borderRadius: theme.radius.full,
        },
        style,
      ]}
    >
      <AppText variant="caption" bold color={fg}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
});
