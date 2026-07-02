import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { TrackedTitle } from '../types/api';
import { StatusPill } from './StatusPill';

type Props = {
  item: TrackedTitle;
  onPress: () => void;
  onNext: () => void;
  onFavorite: () => void;
};

export function ProgressCard({ item, onPress, onNext, onFavorite }: Props) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <Image source={{ uri: item.posterUrl }} style={styles.poster} />
      <View style={styles.body}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <Pressable onPress={onFavorite} style={styles.iconButton}>
            <Ionicons name={item.tracking?.favorite ? 'heart' : 'heart-outline'} color={item.tracking?.favorite ? colors.rose : colors.text} size={18} />
          </Pressable>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.detail}>{item.year}</Text>
          {item.tracking ? <StatusPill status={item.tracking.status} /> : null}
        </View>
        <View style={styles.footer}>
          <Text style={styles.progress}>S{item.tracking?.currentSeason ?? 0} · E{item.tracking?.currentEpisode ?? 0}</Text>
          {item.nextEpisode ? (
            <Pressable onPress={onNext} style={styles.nextButton}>
              <Ionicons name="checkmark" color={colors.text} size={15} />
              <Text style={styles.nextText}>Next</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: 'transparent',
    paddingVertical: spacing.sm,
  },
  poster: {
    width: 74,
    height: 110,
    borderRadius: 12,
    backgroundColor: colors.surfaceRaised,
  },
  body: {
    flex: 1,
    gap: 8,
    paddingVertical: 2,
  },
  header: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '900',
  },
  detail: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'capitalize',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progress: {
    color: colors.cyan,
    fontWeight: '900',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.violet,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  nextText: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 12,
  },
});
