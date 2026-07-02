import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { Title } from '../types/api';

type Props = {
  title: Title;
  favorite?: boolean;
  compact?: boolean;
  rank?: number;
  actionIcon?: keyof typeof Ionicons.glyphMap;
  actionActive?: boolean;
  onPress?: () => void;
  onFavorite?: () => void;
};

export function PosterCard({ title, favorite, compact, rank, actionIcon, actionActive, onPress, onFavorite }: Props) {
  return (
    <Pressable onPress={onPress} style={[styles.card, compact && styles.compactCard]}>
      <View>
        <Image source={{ uri: title.posterUrl }} style={[styles.poster, compact && styles.compactPoster]} />
        {rank ? <Text style={styles.rank}>{rank}</Text> : null}
      </View>
      <View style={styles.meta}>
        <Text style={styles.name} numberOfLines={2}>{title.title}</Text>
        <Text style={styles.detail}>{title.year} · {title.category.replace('_', ' ')}</Text>
      </View>
      {onFavorite ? (
        <Pressable onPress={onFavorite} style={[styles.favorite, actionActive && styles.activeFavorite]}>
          <Ionicons name={actionIcon ?? (favorite ? 'heart' : 'heart-outline')} color={actionActive ? colors.background : favorite ? colors.rose : colors.text} size={18} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 136,
    gap: spacing.sm,
  },
  compactCard: {
    width: 112,
  },
  poster: {
    width: 136,
    height: 204,
    borderRadius: 14,
    backgroundColor: colors.surfaceRaised,
  },
  compactPoster: {
    width: 112,
    height: 168,
  },
  meta: {
    gap: 2,
  },
  name: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '900',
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
  activeFavorite: {
    backgroundColor: colors.text,
  },
  rank: {
    position: 'absolute',
    left: -6,
    bottom: -8,
    color: '#36405F',
    fontSize: 58,
    lineHeight: 60,
    fontWeight: '900',
  },
});
