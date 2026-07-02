import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Image, StyleSheet, Text, View, Pressable } from 'react-native';
import { getCalendar } from '../api/calendar';
import { EmptyState } from '../components/EmptyState';
import { Screen } from '../components/Screen';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { CalendarItem } from '../types/api';

const sections = ['Today', 'This Week', 'Upcoming'] as const;

export function CalendarScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, isError } = useQuery({ queryKey: ['calendar'], queryFn: getCalendar });
  const items: CalendarItem[] = data?.items ?? [];

  return (
    <Screen title="Calendar">
      {isError ? <EmptyState message="Could not load upcoming episodes." /> : null}
      {!isError && items.length === 0 ? <EmptyState message="No upcoming episodes from your list." /> : null}
      {sections.map((section) => {
        const sectionItems = items.filter((item: CalendarItem) => item.section === section);
        if (!sectionItems.length) return null;
        return (
          <View key={section} style={styles.section}>
            <Text style={styles.heading}>{section}</Text>
            {sectionItems.map((item: CalendarItem) => (
              <Pressable key={item.episode.id} onPress={() => navigation.navigate('TitleDetails', { id: item.title.id })} style={styles.card}>
                <Image source={{ uri: item.title.posterUrl }} style={styles.poster} />
                <View style={styles.body}>
                  <Text style={styles.title}>{item.title.title}</Text>
                  <Text style={styles.detail}>S{item.episode.seasonNumber} · E{item.episode.episodeNumber} · {item.episode.name}</Text>
                  <Text style={styles.date}>{new Date(item.airDate).toLocaleDateString()}</Text>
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
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  poster: {
    width: 70,
    height: 104,
    borderRadius: 7,
    backgroundColor: colors.surfaceRaised,
  },
  body: {
    flex: 1,
    gap: 6,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
  },
  detail: {
    color: colors.muted,
    fontWeight: '700',
  },
  date: {
    color: colors.cyan,
    fontWeight: '900',
  },
  status: {
    color: colors.violetBright,
    fontWeight: '900',
    textTransform: 'capitalize',
  },
});
