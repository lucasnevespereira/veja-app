import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, Image, StyleSheet, Text, View, Pressable } from 'react-native';
import { getCalendar } from '../../api/calendar';
import { EmptyState } from '../../components/EmptyState';
import { FilterChips } from '../../components/FilterChips';
import { Screen } from '../../components/Screen';
import { RootStackParamList } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { CalendarItem } from '../../types/api';

const sections = ['Today', 'This Week', 'Upcoming'] as const;

export function CalendarScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, isLoading, isError } = useQuery({ queryKey: ['calendar'], queryFn: getCalendar });
  const items: CalendarItem[] = data?.items ?? [];

  return (
    <Screen title="Calendar" actionLabel="Profile" onAction={() => navigation.navigate('Tabs', { screen: 'Profile' })}>
      <View style={styles.summary}>
        <Text style={styles.summaryValue}>{items.length}</Text>
        <Text style={styles.summaryText}>upcoming episodes from tracked shows</Text>
      </View>
      <FilterChips values={['Tracked shows only']} active="Tracked shows only" onChange={() => undefined} />
      {isLoading ? <ActivityIndicator color={colors.violet} /> : null}
      {isError ? <EmptyState message="Could not load upcoming episodes." /> : null}
      {!isLoading && !isError && items.length === 0 ? (
        <EmptyState
          message="No upcoming episodes yet."
          action="Explore shows"
          onAction={() => navigation.navigate('Tabs', { screen: 'Discover' })}
        />
      ) : null}
      {sections.map((section) => {
        const sectionItems = items.filter((item: CalendarItem) => item.section === section);
        if (!sectionItems.length) return null;
        return (
          <View key={section} style={styles.section}>
            <Text style={styles.heading}>{section}</Text>
            {sectionItems.map((item: CalendarItem) => (
              <Pressable key={item.episode.id} onPress={() => navigation.navigate('TitleDetails', { id: item.title.id })} style={styles.card}>
                <View style={styles.dateBadge}>
                  <Text style={styles.day}>{new Date(item.airDate).getDate()}</Text>
                  <Text style={styles.month}>{new Date(item.airDate).toLocaleDateString(undefined, { month: 'short' })}</Text>
                </View>
                <Image source={{ uri: item.title.posterUrl }} style={styles.poster} />
                <View style={styles.body}>
                  <Text style={styles.title} numberOfLines={2}>{item.title.title}</Text>
                  <Text style={styles.detail} numberOfLines={1}>S{item.episode.seasonNumber} · E{item.episode.episodeNumber} · {item.episode.name}</Text>
                  <Text style={styles.status}>{item.trackingStatus}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    minHeight: 76,
    borderRadius: 26,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  summaryValue: {
    color: colors.text,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '900',
  },
  summaryText: {
    flex: 1,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '800',
  },
  section: {
    gap: spacing.md,
  },
  heading: {
    ...typography.section,
    color: colors.text,
  },
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    backgroundColor: 'transparent',
    minHeight: 98,
    paddingVertical: spacing.sm,
  },
  dateBadge: {
    width: 54,
    height: 62,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  poster: {
    width: 54,
    height: 80,
    borderRadius: 10,
    backgroundColor: colors.surfaceRaised,
  },
  body: {
    flex: 1,
    gap: 6,
    minWidth: 0,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '900',
  },
  detail: {
    color: colors.muted,
    fontWeight: '700',
  },
  day: {
    color: colors.text,
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '900',
  },
  month: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  status: {
    color: colors.violetBright,
    fontWeight: '900',
    textTransform: 'capitalize',
  },
});
