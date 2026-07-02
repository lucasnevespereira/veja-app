import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { getMyList, patchTracking, progressNext } from '../api/tracking';
import { EmptyState } from '../components/EmptyState';
import { FilterChips } from '../components/FilterChips';
import { ProgressCard } from '../components/ProgressCard';
import { Screen } from '../components/Screen';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { TrackedTitle } from '../types/api';

const filters = ['All', 'TV Shows', 'Movies', 'Anime', 'K-Dramas'];
const sections = ['Continue Watching', 'Watchlist', 'Completed', 'Favorites'];

export function MyListScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('All');
  const { data, isLoading, isError } = useQuery({ queryKey: ['my-list'], queryFn: getMyList });
  const nextMutation = useMutation({
    mutationFn: progressNext,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-list'] }),
  });
  const favoriteMutation = useMutation({
    mutationFn: ({ id, favorite }: { id: string; favorite: boolean }) => patchTracking(id, { favorite }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-list'] }),
  });

  const items = useMemo(() => {
    const all: TrackedTitle[] = data?.items ?? [];
    if (filter === 'Movies') return all.filter((item) => item.category === 'movie');
    if (filter === 'Anime') return all.filter((item) => item.category === 'anime');
    if (filter === 'K-Dramas') return all.filter((item) => item.category === 'k_drama');
    if (filter === 'TV Shows') return all.filter((item) => item.category === 'tv_show');
    return all;
  }, [data, filter]);

  if (isLoading) {
    return <Screen title="My List"><ActivityIndicator color={colors.violet} /></Screen>;
  }

  if (isError) {
    return <Screen title="My List"><EmptyState message="Could not load your list." /></Screen>;
  }

  return (
    <Screen title="My List">
      <FilterChips values={filters} active={filter} onChange={setFilter} />
      {items.length === 0 ? (
        <EmptyState message="Start building your watchlist." action="Search titles" onAction={() => navigation.navigate('Tabs', { screen: 'Search' })} />
      ) : (
        sections.map((section) => {
          const sectionItems = items.filter((item: TrackedTitle) => {
            if (section === 'Continue Watching') return item.tracking?.status === 'watching';
            if (section === 'Watchlist') return item.tracking?.status === 'watchlist';
            if (section === 'Completed') return item.tracking?.status === 'completed';
            return item.tracking?.favorite;
          });
          if (sectionItems.length === 0) return null;
          return (
            <View key={section} style={styles.section}>
              <Text style={styles.heading}>{section}</Text>
              {sectionItems.map((item: TrackedTitle) => (
                <ProgressCard
                  key={`${section}-${item.id}`}
                  item={item}
                  onPress={() => navigation.navigate('TitleDetails', { id: item.id })}
                  onNext={() => nextMutation.mutate(item.id)}
                  onFavorite={() => favoriteMutation.mutate({ id: item.id, favorite: !item.tracking?.favorite })}
                />
              ))}
            </View>
          );
        })
      )}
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
});
