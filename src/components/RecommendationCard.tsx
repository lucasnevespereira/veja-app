import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { Recommendation } from '../types/api';

type Props = {
  item: Recommendation;
  onPress: () => void;
};

export function RecommendationCard({ item, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <Image source={{ uri: item.title.posterUrl }} style={styles.poster} />
      <View style={styles.body}>
        <View style={styles.score}>
          <Text style={styles.scoreText}>{item.matchScore}%</Text>
        </View>
        <Text style={styles.title}>{item.title.title}</Text>
        <Text style={styles.reason} numberOfLines={3}>{item.reason}</Text>
        <View style={styles.tags}>
          {item.tags.slice(0, 3).map((tag) => (
            <Text key={tag} style={styles.tag}>{tag}</Text>
          ))}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  poster: {
    width: 96,
    height: 144,
    borderRadius: 8,
    backgroundColor: colors.surfaceRaised,
  },
  body: {
    flex: 1,
    gap: spacing.sm,
  },
  score: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: 'rgba(52, 211, 153, 0.16)',
  },
  scoreText: {
    color: colors.green,
    fontWeight: '900',
    fontSize: 12,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '900',
  },
  reason: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    color: colors.violetBright,
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 11,
    fontWeight: '800',
  },
});
