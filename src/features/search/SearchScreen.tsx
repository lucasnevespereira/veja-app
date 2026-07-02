import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { searchTitles } from '../../api/titles';
import { getMyList, patchTracking, trackTitle } from '../../api/tracking';
import { EmptyState } from '../../components/EmptyState';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { Screen } from '../../components/Screen';
import { RootStackParamList } from '../../navigation/types';
import { useToastStore } from '../../store/useToastStore';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { Title, TrackedTitle } from '../../types/api';

export function SearchScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.show);
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const [saveError, setSaveError] = useState(false);
  const debouncedQuery = useDebouncedValue(query, 350);
  const { data: listData } = useQuery({ queryKey: ['my-list'], queryFn: getMyList });
  const { data, isLoading, isError } = useQuery({ queryKey: ['search', debouncedQuery], queryFn: () => searchTitles(debouncedQuery) });
  const trackedByID = new Map<string, TrackedTitle>((listData?.items ?? []).map((item: TrackedTitle) => [item.id, item]));
  const trackMutation = useMutation({
    mutationFn: ({ title, favorite }: { title: Title; favorite?: boolean }) => trackTitle({ titleId: title.id, status: 'watchlist', favorite }),
    onSuccess: (_data, variables) => {
      setSaveError(false);
      setAdded((current) => ({ ...current, [variables.title.id]: true }));
      addToListCache(queryClient, variables.title, variables.favorite ?? false);
      queryClient.invalidateQueries({ queryKey: ['my-list'] });
      queryClient.invalidateQueries({ queryKey: ['library'] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['explore'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      showToast(variables.favorite ? 'Added to Favorites' : 'Saved to Watchlist');
    },
    onError: () => {
      setSaveError(true);
      showToast('Could not save. Check the API.');
    },
  });
  const favoriteMutation = useMutation({
    mutationFn: ({ titleId, favorite }: { titleId: string; favorite: boolean }) => patchTracking(titleId, { favorite }),
    onSuccess: (_data, variables) => {
      queryClient.setQueryData<{ items: TrackedTitle[] }>(['my-list'], (current: { items: TrackedTitle[] } | undefined) => ({
        items: (current?.items ?? []).map((item: TrackedTitle) => item.id === variables.titleId && item.tracking ? { ...item, tracking: { ...item.tracking, favorite: variables.favorite } } : item),
      }));
      queryClient.invalidateQueries({ queryKey: ['my-list'] });
      queryClient.invalidateQueries({ queryKey: ['library'] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      showToast(variables.favorite ? 'Added to Favorites' : 'Removed from Favorites');
    },
    onError: () => showToast('Could not update. Check the API.'),
  });

  const submitRecent = () => {
    const value = query.trim();
    if (value && !recent.includes(value)) {
      setRecent([value, ...recent].slice(0, 5));
    }
  };

  const cardWidth = (width - spacing.lg * 2 - spacing.lg) / 2;
  const renderTitle = (title: Title) => {
    const tracked = trackedByID.get(title.id);
    const inWatchlist = Boolean(tracked) || Boolean(added[title.id]);
    const favorite = Boolean(tracked?.tracking?.favorite);

    return (
      <SearchResultCard
        key={title.id}
        title={title}
        width={cardWidth}
        inWatchlist={inWatchlist}
        favorite={favorite}
        onPress={() => navigation.navigate('TitleDetails', { id: title.id })}
        onWatchlist={() => inWatchlist ? showToast('Already in Watchlist') : trackMutation.mutate({ title })}
        onFavorite={() => tracked ? favoriteMutation.mutate({ titleId: title.id, favorite: !favorite }) : trackMutation.mutate({ title, favorite: true })}
      />
    );
  };

  return (
    <Screen title="Search" actionLabel="Ask AI" onAction={() => navigation.navigate('AskAI')}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={submitRecent}
        placeholder="Search shows, movies, anime, K-dramas"
        placeholderTextColor={colors.faint}
        style={styles.input}
      />
      {recent.length ? (
        <View style={styles.recent}>
          {recent.map((item) => (
            <Pressable key={item} onPress={() => setQuery(item)} style={styles.recentChip}>
              <Text style={styles.recentText}>{item}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <Text style={styles.heading}>{debouncedQuery ? 'Results' : 'Trending now'}</Text>
      {isLoading ? <ActivityIndicator color={colors.violet} /> : null}
      {isError ? <EmptyState message="Search is unavailable." /> : null}
      {saveError ? <Text style={styles.error}>Could not save. Make sure the API is running.</Text> : null}
      <View style={styles.grid}>
        {(data?.results ?? []).map((title: Title) => renderTitle(title))}
      </View>
    </Screen>
  );
}

function addToListCache(queryClient: ReturnType<typeof useQueryClient>, title: Title, favorite: boolean) {
  queryClient.setQueryData<{ items: TrackedTitle[] }>(['my-list'], (current: { items: TrackedTitle[] } | undefined) => {
    const items = current?.items ?? [];
    if (items.some((item: TrackedTitle) => item.id === title.id)) return { items };
    return {
      items: [
        {
          ...title,
          tracking: {
            id: `local-${title.id}`,
            userId: 'default',
            titleId: title.id,
            status: 'watchlist',
            favorite,
            rating: null,
            currentSeason: 0,
            currentEpisode: 0,
          },
        },
        ...items,
      ],
    };
  });
}

function SearchResultCard({ title, width, inWatchlist, favorite, onPress, onWatchlist, onFavorite }: { title: Title; width: number; inWatchlist: boolean; favorite: boolean; onPress: () => void; onWatchlist: () => void; onFavorite: () => void }) {
  return (
    <View style={[styles.result, { width }]}>
      <Pressable onPress={onPress} style={styles.posterWrap}>
        <Image source={{ uri: title.posterUrl }} style={styles.poster} />
        <View style={styles.quickActions}>
          <Pressable onPress={onWatchlist} style={[styles.quickButton, inWatchlist && styles.addedButton]}>
            <Ionicons name={inWatchlist ? 'bookmark' : 'bookmark-outline'} color={inWatchlist ? colors.background : colors.text} size={18} />
          </Pressable>
          <Pressable onPress={onFavorite} style={[styles.quickButton, favorite && styles.favoriteActive]}>
            <Ionicons name={favorite ? 'heart' : 'heart-outline'} color={colors.text} size={18} />
          </Pressable>
        </View>
      </Pressable>
      <Pressable onPress={onPress} style={styles.meta}>
        <Text style={styles.cardTitle} numberOfLines={2}>{title.title}</Text>
        <Text style={styles.cardDetail}>{title.year} · {title.category.replace('_', ' ')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 58,
    borderRadius: 24,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    fontSize: 16,
    fontWeight: '800',
  },
  recent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  recentChip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.surfaceSoft,
  },
  recentText: {
    color: colors.muted,
    fontWeight: '800',
  },
  heading: {
    ...typography.section,
    color: colors.text,
  },
  error: {
    color: colors.rose,
    fontSize: 13,
    fontWeight: '900',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
    rowGap: 28,
  },
  result: {
    gap: 10,
  },
  posterWrap: {
    width: '100%',
    aspectRatio: 0.68,
    borderRadius: 18,
    backgroundColor: colors.surfaceRaised,
    overflow: 'hidden',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  quickActions: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    gap: 8,
  },
  quickButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(9, 9, 15, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  addedButton: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  favoriteActive: {
    backgroundColor: colors.rose,
  },
  meta: {
    gap: 3,
    minHeight: 44,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '900',
  },
  cardDetail: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'capitalize',
  },
});
