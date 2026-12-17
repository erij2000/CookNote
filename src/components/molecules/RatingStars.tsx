import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeContext';

export interface RatingStarsProps {
  rating: number;
  maxStars?: number;
  onChange?: (nextRating: number) => void;
  size?: number;
}

export function RatingStars({
  rating,
  maxStars = 5,
  onChange,
  size = 22,
}: RatingStarsProps) {
  const { theme } = useTheme();
  const stars = Array.from({ length: maxStars }, (_, idx) => idx + 1);

  return (
    <View style={styles.row}>
      {stars.map((star) => {
        const filled = star <= rating;
        if (onChange) {
          return (
            <Pressable key={star} onPress={() => onChange(star)} hitSlop={6}>
              <AppText
                style={[styles.interactiveStar, { fontSize: size }]}
                color={filled ? theme.colors.warning : theme.colors.border}
              >
                {filled ? '★' : '☆'}
              </AppText>
            </Pressable>
          );
        }
        return (
          <AppText
            key={star}
            style={[styles.staticStar, { fontSize: size }]}
            color={filled ? theme.colors.warning : theme.colors.border}
          >
            {filled ? '★' : '☆'}
          </AppText>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  interactiveStar: {
    marginRight: 4,
  },
  staticStar: {
    marginRight: 2,
  },
});
