import { useQuery } from '@tanstack/react-query';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getStats } from '../api/stats';
import { EmptyState } from '../components/EmptyState';
import { Screen } from '../components/Screen';
import { StatsCard } from '../components/StatsCard';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

export function ProfileScreen() {
  const { data, isError } = useQuery({ queryKey: ['stats'], queryFn: getStats });

  if (isError) {
    return <Screen title="Profile"><EmptyState message="Could not load profile." /></Screen>;
  }

  const stats = data?.stats;

  return (
    <Screen title="Profile">
      <View style={styles.profile}>
        <Image source={{ uri: data?.user.avatarUrl }} style={styles.avatar} />
        <View>
          <Text style={styles.username}>@{data?.user.username ?? 'lucas'}</Text>
          <Text style={styles.subtitle}>Track what you watch. Discover what you'll love next.</Text>
        </View>
      </View>
      {stats ? (
        <View style={styles.stats}>
          <StatsCard label="Shows watched" value={stats.showsWatched} />
          <StatsCard label="Movies watched" value={stats.moviesWatched} />
          <StatsCard label="Episodes watched" value={stats.episodesWatched} />
          <StatsCard label="Favorites" value={stats.favorites} />
          <StatsCard label="Completed titles" value={stats.completedTitles} />
        </View>
      ) : null}
      <Text style={styles.heading}>Taste profile</Text>
      <View style={styles.tags}>
        {(stats?.tasteProfile ?? []).map((tag: string) => (
          <Text key={tag} style={styles.tag}>{tag}</Text>
        ))}
      </View>
      <Pressable style={styles.premium}>
        <Text style={styles.premiumTitle}>Unlock smarter recommendations</Text>
        <Text style={styles.premiumText}>Deeper taste memory, sharper matches, and better mood filters.</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.surfaceRaised,
  },
  username: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
  },
  subtitle: {
    maxWidth: 240,
    color: colors.muted,
    fontWeight: '700',
    marginTop: 4,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  heading: {
    ...typography.section,
    color: colors.text,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    color: colors.violetBright,
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontWeight: '900',
  },
  premium: {
    borderRadius: 8,
    padding: spacing.lg,
    backgroundColor: colors.violet,
  },
  premiumTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  premiumText: {
    color: colors.text,
    marginTop: 6,
    fontWeight: '700',
    opacity: 0.82,
  },
});
