import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { Title } from '../types/api';

type Props = {
  title: Title;
  favorite?: boolean;
  onPress?: () => void;
  onFavorite?: () => void;
};

export function PosterCard({ title, favorite, onPress, onFavorite }: Props) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <Image source={{ uri: title.posterUrl }} style={styles.poster} />
      <View style={styles.meta}>
        <Text style={styles.name} numberOfLines={2}>{title.title}</Text>
        <Text style={styles.detail}>{title.year} · {title.category.replace('_', ' ')}</Text>
      </View>
      {onFavorite ? (
        <Pressable onPress={onFavorite} style={styles.favorite}>
          <Ionicons name={favorite ? 'heart' : 'heart-outline'} color={favorite ? colors.rose : colors.text} size={18} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 138,
    gap: spacing.sm,
  },
  poster: {
    width: 138,
    height: 206,
    borderRadius: 8,
    backgroundColor: colors.surfaceRaised,
  },
  meta: {
    gap: 2,
  },
  name: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
  },
  detail: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  favorite: {
    position: 'absolute',
    right: 8,
    top: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(9, 9, 15, 0.72)',
  },
});
