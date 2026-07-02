import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { getLibrary } from '../../api/library';
import { patchTracking, removeTracking } from '../../api/tracking';
import { EmptyState } from '../../components/EmptyState';
import { FilterChips } from '../../components/FilterChips';
import { Screen } from '../../components/Screen';
import { RootStackParamList } from '../../navigation/types';
import { useToastStore } from '../../store/useToastStore';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { TrackedTitle, TrackingStatus } from '../../types/api';

const libraryTabs = ['Watchlist', 'Watching', 'Watched', 'Favorites'];

export function ProfileScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.show);
  const { width } = useWindowDimensions();
  const [activeTab, setActiveTab] = useState('Watchlist');
  const { data, isError, refetch } = useQuery({ queryKey: ['library'], queryFn: getLibrary });
  const updateMutation = useMutation({
    mutationFn: ({ id, status, favorite }: { id: string; status?: TrackingStatus; favorite?: boolean }) => patchTracking(id, { status, favorite }),
    onSuccess: (_data, variables) => {
      queryClient.setQueryData<{ items: TrackedTitle[] }>(['my-list'], (current: { items: TrackedTitle[] } | undefined) => ({
        items: (current?.items ?? []).map((item: TrackedTitle) => {
          if (item.id !== variables.id || !item.tracking) return item;
          return {
            ...item,
            tracking: {
              ...item.tracking,
              status: variables.status ?? item.tracking.status,
              favorite: variables.favorite ?? item.tracking.favorite,
            },
          };
        }),
      }));
      queryClient.invalidateQueries({ queryKey: ['my-list'] });
      queryClient.invalidateQueries({ queryKey: ['library'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      showToast('Library updated');
    },
    onError: () => {
      showToast('Could not update. Check the API.');
    },
  });
  const removeMutation = useMutation({
    mutationFn: removeTracking,
    onSuccess: (_data, titleID) => {
      queryClient.setQueryData<{ items: TrackedTitle[] }>(['my-list'], (current: { items: TrackedTitle[] } | undefined) => ({
        items: (current?.items ?? []).filter((item: TrackedTitle) => item.id !== titleID),
      }));
      queryClient.invalidateQueries({ queryKey: ['my-list'] });
      queryClient.invalidateQueries({ queryKey: ['library'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      showToast('Removed from library');
    },
    onError: () => {
      showToast('Could not remove. Check the API.');
    },
  });

  const stats = data?.stats;
  const items: TrackedTitle[] = data?.items ?? [];
  const filtered = useMemo(() => {
    if (activeTab === 'Watching') return items.filter((item) => item.tracking?.status === 'watching');
    if (activeTab === 'Watched') return items.filter((item) => item.tracking?.status === 'completed');
    if (activeTab === 'Favorites') return items.filter((item) => item.tracking?.favorite);
    return items.filter((item) => item.tracking?.status === 'watchlist');
  }, [activeTab, items]);
  const cardWidth = Math.floor((width - spacing.lg * 2 - spacing.md) / 2);
  const emptyMessage = activeTab === 'Favorites' ? 'No favorite titles yet.' : `No ${activeTab.toLowerCase()} titles yet.`;

  if (isError) {
    return <Screen title="Profile"><EmptyState message="Could not load profile." action="Try again" onAction={() => refetch()} /></Screen>;
  }

  return (
    <Screen title="Profile" actionLabel="Ask AI" onAction={() => navigation.navigate('AskAI')}>
      <View style={styles.profile}>
        <Image source={{ uri: data?.user.avatarUrl }} style={styles.avatar} />
        <Text style={styles.username}>{data?.user.username ?? 'lucas'}</Text>
        <Text style={styles.subtitle}>Your watchlist, progress, and favorites.</Text>
      </View>

      <View style={styles.summary}>
        <Metric value={stats?.watchlistTitles ?? 0} label="Watchlist" />
        <Metric value={stats?.watchingTitles ?? 0} label="Watching" />
        <Metric value={stats?.completedTitles ?? 0} label="Watched" />
        <Metric value={stats?.favorites ?? 0} label="Favorites" />
      </View>

      <FilterChips values={libraryTabs} active={activeTab} onChange={setActiveTab} />

      {filtered.length ? (
        <View style={styles.grid}>
          {filtered.map((item) => (
            <View key={item.id} style={[styles.posterCard, { width: cardWidth }]}>
              <Pressable onPress={() => navigation.navigate('TitleDetails', { id: item.id })} style={styles.posterWrap}>
                <Image source={{ uri: item.posterUrl }} style={styles.poster} />
                <Pressable
                  onPress={() => updateMutation.mutate({ id: item.id, favorite: !item.tracking?.favorite })}
                  style={[styles.favoriteButton, item.tracking?.favorite && styles.favoriteActive]}
                >
                  <Ionicons name={item.tracking?.favorite ? 'heart' : 'heart-outline'} color={colors.text} size={17} />
                </Pressable>
              </Pressable>
              <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.detail}>{item.year} · {item.category.replace('_', ' ')}</Text>
              <View style={styles.actions}>
                <Action icon="play" active={item.tracking?.status === 'watching'} onPress={() => updateMutation.mutate({ id: item.id, status: 'watching' })} />
                <Action icon="checkmark" active={item.tracking?.status === 'completed'} onPress={() => updateMutation.mutate({ id: item.id, status: 'completed' })} />
                <Action icon="trash-outline" danger onPress={() => removeMutation.mutate(item.id)} />
              </View>
            </View>
          ))}
        </View>
      ) : (
        <EmptyState message={emptyMessage} action="Explore titles" onAction={() => navigation.navigate('Tabs', { screen: 'Discover' })} />
      )}
    </Screen>
  );
}

function Action({ icon, active, danger, onPress }: { icon: keyof typeof Ionicons.glyphMap; active?: boolean; danger?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.action, active && styles.activeAction, danger && styles.dangerAction]}>
      <Ionicons name={icon} color={danger ? colors.rose : active ? colors.background : colors.text} size={16} />
    </Pressable>
  );
}

function Metric({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  profile: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surfaceRaised,
  },
  username: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '900',
    marginTop: spacing.sm,
  },
  subtitle: {
    maxWidth: 280,
    color: colors.muted,
    fontWeight: '800',
    textAlign: 'center',
  },
  summary: {
    minHeight: 76,
    borderRadius: 28,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.sm,
  },
  metric: {
    alignItems: 'center',
    gap: 3,
  },
  metricValue: {
    color: colors.text,
    fontSize: 21,
    lineHeight: 26,
    fontWeight: '900',
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '900',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.md,
    rowGap: spacing.xl,
  },
  posterCard: {
    gap: 6,
  },
  posterWrap: {
    width: '100%',
    aspectRatio: 0.68,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.surfaceRaised,
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  favoriteButton: {
    position: 'absolute',
    right: 8,
    top: 8,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(9, 9, 15, 0.76)',
  },
  favoriteActive: {
    backgroundColor: colors.rose,
  },
  title: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '900',
  },
  detail: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'capitalize',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  action: {
    width: 34,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 999,
    backgroundColor: colors.surfaceSoft,
  },
  activeAction: {
    backgroundColor: colors.text,
  },
  dangerAction: {
    backgroundColor: 'rgba(255, 79, 139, 0.14)',
  },
});
