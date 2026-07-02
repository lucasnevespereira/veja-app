import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { searchTitles } from '../api/titles';
import { trackTitle } from '../api/tracking';
import { EmptyState } from '../components/EmptyState';
import { PosterCard } from '../components/PosterCard';
import { Screen } from '../components/Screen';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { Title, TrackingStatus } from '../types/api';

export function SearchScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const { data, isLoading, isError } = useQuery({ queryKey: ['search', query], queryFn: () => searchTitles(query) });
  const trackMutation = useMutation({
    mutationFn: ({ titleId, status }: { titleId: string; status: TrackingStatus }) => trackTitle({ titleId, status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-list'] }),
  });

  const submitRecent = () => {
    const value = query.trim();
    if (value && !recent.includes(value)) {
      setRecent([value, ...recent].slice(0, 5));
    }
  };

  return (
    <Screen title="Search">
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
      <Text style={styles.heading}>{query ? 'Results' : 'Trending'}</Text>
      {isLoading ? <ActivityIndicator color={colors.violet} /> : null}
      {isError ? <EmptyState message="Search is unavailable." /> : null}
      <View style={styles.grid}>
        {(data?.results ?? []).map((title: Title) => (
          <View key={title.id} style={styles.result}>
            <PosterCard title={title} onPress={() => navigation.navigate('TitleDetails', { id: title.id })} />
            <GenreTags title={title} />
            <View style={styles.actions}>
              <Action label="Watching" onPress={() => trackMutation.mutate({ titleId: title.id, status: 'watching' })} />
              <Action label="Watchlist" onPress={() => trackMutation.mutate({ titleId: title.id, status: 'watchlist' })} />
              <Action label="Done" onPress={() => trackMutation.mutate({ titleId: title.id, status: 'completed' })} />
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}

function GenreTags({ title }: { title: Title }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tags}>
      {title.genres.slice(0, 3).map((genre) => (
        <Text key={genre} style={styles.tag}>{genre}</Text>
      ))}
    </ScrollView>
  );
}

function Action({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.action}>
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 52,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    fontSize: 16,
    fontWeight: '700',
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
  },
  result: {
    width: 138,
    gap: spacing.sm,
  },
  tags: {
    gap: 4,
  },
  tag: {
    color: colors.violetBright,
    fontSize: 10,
    fontWeight: '900',
  },
  actions: {
    gap: 6,
  },
  action: {
    minHeight: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: colors.surfaceSoft,
  },
  actionText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '900',
  },
});
