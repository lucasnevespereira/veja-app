import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { getExplore } from '../../api/catalog';
import { getMyList, trackTitle } from '../../api/tracking';
import { PosterCard } from '../../components/PosterCard';
import { Screen } from '../../components/Screen';
import { RootStackParamList } from '../../navigation/types';
import { useToastStore } from '../../store/useToastStore';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { ExploreSection, Title, TrackedTitle } from '../../types/api';

export function ExploreScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.show);
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const [saveError, setSaveError] = useState(false);
  const { data, isLoading } = useQuery({ queryKey: ['explore'], queryFn: getExplore });
  const { data: listData } = useQuery({ queryKey: ['my-list'], queryFn: getMyList });
  const trackMutation = useMutation({
    mutationFn: (title: Title) => trackTitle({ titleId: title.id, status: 'watchlist' }),
    onSuccess: (_data, title) => {
      setSaveError(false);
      setAdded((current) => ({ ...current, [title.id]: true }));
      addToListCache(queryClient, title);
      queryClient.invalidateQueries({ queryKey: ['my-list'] });
      queryClient.invalidateQueries({ queryKey: ['library'] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      showToast('Saved to Watchlist');
    },
    onError: () => {
      setSaveError(true);
      showToast('Could not save. Check the API.');
    },
  });

  const sections: ExploreSection[] = data?.sections ?? [];
  const trackedIDs = new Set<string>((listData?.items ?? []).map((item: TrackedTitle) => item.id));
  const hero = sections[0]?.titles[0];

  return (
    <Screen title="VejaTV" actionLabel="Ask AI" onAction={() => navigation.navigate('AskAI')}>
      {isLoading ? <ActivityIndicator color={colors.violet} /> : null}
      {hero ? (
        <Pressable onPress={() => navigation.navigate('TitleDetails', { id: hero.id })} style={styles.hero}>
          <Image source={{ uri: hero.backdropUrl }} style={styles.heroImage} />
          <LinearGradient colors={['transparent', colors.background]} style={styles.heroGradient} />
          <View style={styles.heroCopy}>
            <Text style={styles.kicker}>Featured today</Text>
            <Text style={styles.heroTitle} numberOfLines={2}>{hero.title}</Text>
            <View style={styles.heroActions}>
              <Pressable onPress={() => trackMutation.mutate(hero)} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>+ Watchlist</Text>
              </Pressable>
              <Pressable onPress={() => navigation.navigate('AskAI')} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Ask AI</Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      ) : null}
      {saveError ? <Text style={styles.error}>Could not save. Make sure the API is running.</Text> : null}
      {sections.map((section) => (
        <TitleShelf
          key={section.id}
          title={section.title}
          titles={section.titles}
          added={added}
          trackedIDs={trackedIDs}
          onOpen={(id) => navigation.navigate('TitleDetails', { id })}
          onAdd={(title) => trackMutation.mutate(title)}
        />
      ))}
    </Screen>
  );
}

function TitleShelf({ title, titles, added, trackedIDs, onOpen, onAdd }: { title: string; titles: Title[]; added: Record<string, boolean>; trackedIDs: Set<string>; onOpen: (id: string) => void; onAdd: (title: Title) => void }) {
  if (!titles.length) return null;

  return (
    <View style={styles.shelf}>
      <Text style={styles.heading}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.posterRow}>
        {titles.map((item, index) => {
          const isAdded = added[item.id] || trackedIDs.has(item.id);
          return (
            <PosterCard
              key={`${title}-${item.id}`}
              title={item}
              compact
              rank={index < 5 ? index + 1 : undefined}
              actionIcon={isAdded ? 'checkmark' : 'add'}
              actionActive={isAdded}
              onPress={() => onOpen(item.id)}
              onFavorite={() => isAdded ? undefined : onAdd(item)}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}

function addToListCache(queryClient: ReturnType<typeof useQueryClient>, title: Title) {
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
            favorite: false,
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

const styles = StyleSheet.create({
  hero: {
    height: 310,
    marginHorizontal: -spacing.lg,
    marginTop: -spacing.md,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    opacity: 0.78,
  },
  heroGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 180,
  },
  heroCopy: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.xl,
    gap: spacing.sm,
  },
  kicker: {
    color: colors.violetBright,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: colors.text,
    fontSize: 34,
    lineHeight: 39,
    fontWeight: '900',
  },
  heroActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  primaryButton: {
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: 999,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.text,
  },
  primaryButtonText: {
    color: colors.background,
    fontWeight: '900',
  },
  secondaryButton: {
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: 999,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surfaceSoft,
  },
  secondaryButtonText: {
    color: colors.text,
    fontWeight: '900',
  },
  shelf: {
    gap: spacing.md,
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
  posterRow: {
    gap: spacing.lg,
    paddingRight: 24,
    paddingBottom: spacing.sm,
  },
});
