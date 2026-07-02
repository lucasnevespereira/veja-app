import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getTitle } from '../../api/titles';
import { patchTracking, progressNext, trackTitle } from '../../api/tracking';
import { EmptyState } from '../../components/EmptyState';
import { Screen } from '../../components/Screen';
import { StatusPill } from '../../components/StatusPill';
import { RootStackParamList } from '../../navigation/types';
import { useToastStore } from '../../store/useToastStore';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { Episode, TrackingStatus } from '../../types/api';

type Props = NativeStackScreenProps<RootStackParamList, 'TitleDetails'>;

export function TitleDetailsScreen({ route, navigation }: Props) {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.show);
  const { data, isError } = useQuery({ queryKey: ['title', route.params.id], queryFn: () => getTitle(route.params.id) });
  const title = data?.title;
  const tracking = title?.tracking;
  const trackMutation = useMutation({
    mutationFn: (status: TrackingStatus) => trackTitle({ titleId: route.params.id, status }),
    onSuccess: (_data, status) => {
      refresh(queryClient, route.params.id);
      showToast(status === 'watchlist' ? 'Saved to Watchlist' : 'Library updated');
    },
    onError: () => showToast('Could not update. Check the API.'),
  });
  const favoriteMutation = useMutation({
    mutationFn: () => tracking ? patchTracking(route.params.id, { favorite: !tracking.favorite }) : trackTitle({ titleId: route.params.id, status: 'watchlist', favorite: true }),
    onSuccess: () => {
      refresh(queryClient, route.params.id);
      showToast(tracking?.favorite ? 'Removed from Favorites' : 'Added to Favorites');
    },
    onError: () => showToast('Could not update. Check the API.'),
  });
  const nextMutation = useMutation({
    mutationFn: () => progressNext(route.params.id),
    onSuccess: () => {
      refresh(queryClient, route.params.id);
      showToast('Progress updated');
    },
    onError: () => showToast('Could not update progress.'),
  });

  if (isError) {
    return <Screen><EmptyState message="Title not found." /></Screen>;
  }
  if (!title) {
    return <Screen><Text style={styles.loading}>Loading...</Text></Screen>;
  }

  return (
    <Screen>
      <View style={styles.hero}>
        <Image source={{ uri: title.backdropUrl }} style={styles.backdrop} />
        <Pressable onPress={() => navigation.goBack()} style={styles.back}>
          <Ionicons name="chevron-back" color={colors.text} size={24} />
        </Pressable>
      </View>
      <View style={styles.identity}>
        <Image source={{ uri: title.posterUrl }} style={styles.poster} />
        <View style={styles.meta}>
          <Text style={styles.title}>{title.title}</Text>
          <Text style={styles.sub}>{title.year} · {title.category.replace('_', ' ')}</Text>
          {tracking ? <StatusPill status={tracking.status} /> : null}
        </View>
      </View>
      <View style={styles.tags}>
        {title.genres.map((genre: string) => <Text key={genre} style={styles.tag}>{genre}</Text>)}
      </View>
      <Text style={styles.overview}>{title.overview}</Text>
      <View style={styles.primaryActions}>
        <Action label="Watchlist" icon="bookmark" primary onPress={() => trackMutation.mutate('watchlist')} />
        <Action label="Watching" icon="play" onPress={() => trackMutation.mutate('watching')} />
      </View>
      <View style={styles.actions}>
        <Action label="Done" icon="checkmark" onPress={() => trackMutation.mutate('completed')} />
        <Action label="Favorite" icon={tracking?.favorite ? 'heart' : 'heart-outline'} onPress={() => favoriteMutation.mutate()} />
        <Action label="Next" icon="play-skip-forward" onPress={() => nextMutation.mutate()} />
        <Action label="Ask AI" icon="sparkles" onPress={() => navigation.navigate('AskAI')} />
      </View>
      {data.episodes.length ? (
        <View style={styles.episodes}>
          <Text style={styles.section}>Episodes</Text>
          {data.episodes.map((episode: Episode) => (
            <View key={episode.id} style={styles.episode}>
              <Text style={styles.episodeNo}>S{episode.seasonNumber} · E{episode.episodeNumber}</Text>
              <Text style={styles.episodeName}>{episode.name}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

function refresh(queryClient: ReturnType<typeof useQueryClient>, id: string) {
  queryClient.invalidateQueries({ queryKey: ['title', id] });
  queryClient.invalidateQueries({ queryKey: ['my-list'] });
  queryClient.invalidateQueries({ queryKey: ['library'] });
  queryClient.invalidateQueries({ queryKey: ['calendar'] });
  queryClient.invalidateQueries({ queryKey: ['stats'] });
}

function Action({ label, icon, primary, onPress }: { label: string; icon: keyof typeof Ionicons.glyphMap; primary?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.action, primary && styles.primaryAction]}>
      <Ionicons name={icon} color={primary ? colors.background : colors.text} size={16} />
      <Text style={[styles.actionText, primary && styles.primaryActionText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginHorizontal: -spacing.lg,
    marginTop: -spacing.lg,
    height: 250,
  },
  backdrop: {
    width: '100%',
    height: '100%',
    opacity: 0.62,
  },
  back: {
    position: 'absolute',
    left: spacing.lg,
    top: spacing.xl,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(9, 9, 15, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  identity: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: -64,
    alignItems: 'flex-end',
  },
  poster: {
    width: 122,
    height: 183,
    borderRadius: 16,
    backgroundColor: colors.surfaceRaised,
  },
  meta: {
    flex: 1,
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  sub: {
    color: colors.muted,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    color: colors.violetBright,
    backgroundColor: colors.surfaceSoft,
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontWeight: '900',
    fontSize: 12,
  },
  overview: {
    ...typography.body,
    color: colors.muted,
  },
  primaryActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  action: {
    minHeight: 42,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 18,
    backgroundColor: colors.surfaceSoft,
    paddingHorizontal: 13,
  },
  primaryAction: {
    backgroundColor: colors.text,
  },
  actionText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '900',
  },
  primaryActionText: {
    color: colors.background,
  },
  section: {
    ...typography.section,
    color: colors.text,
  },
  episodes: {
    gap: spacing.sm,
  },
  episode: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.md,
  },
  episodeNo: {
    color: colors.cyan,
    fontWeight: '900',
    fontSize: 12,
  },
  episodeName: {
    color: colors.text,
    fontWeight: '800',
    marginTop: 3,
  },
  loading: {
    color: colors.text,
  },
});
