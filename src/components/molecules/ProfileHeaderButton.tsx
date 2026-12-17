import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppText } from '@/components/atoms/AppText';
import type { RootStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme/ThemeContext';

export function ProfileHeaderButton() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { theme } = useTheme();
  const userName = useAuthStore((state) => state.currentUser?.name ?? 'Profil');

  return (
    <Pressable
      onPress={() => navigation.navigate('ProfileModal')}
      style={[
        styles.pill,
        {
          backgroundColor: theme.colors.badgeBg,
          borderRadius: theme.radius.full,
        },
      ]}
    >
      <AppText variant="caption" bold color={theme.colors.primary}>
        👤 {userName}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
