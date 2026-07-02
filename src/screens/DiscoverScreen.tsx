import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { getRecommendations } from '../api/recommendations';
import { EmptyState } from '../components/EmptyState';
import { FilterChips } from '../components/FilterChips';
import { RecommendationCard } from '../components/RecommendationCard';
import { Screen } from '../components/Screen';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

const chips = ['Action + romance', 'Underdog becomes strong', 'Happy ending', 'Similar to Taxi Driver', 'No love triangle', 'School bullying revenge', 'Light romance', 'Dark revenge thriller'];

export function DiscoverScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [prompt, setPrompt] = useState('Action K-drama with romance and happy ending');
  const recommendation = useMutation({ mutationFn: getRecommendations });

  return (
    <Screen title="Discover">
      <TextInput
        value={prompt}
        onChangeText={setPrompt}
        multiline
        placeholder="What do you want to watch?"
        placeholderTextColor={colors.faint}
        style={styles.input}
      />
      <FilterChips values={chips} active="" onChange={(value) => setPrompt(value)} />
      <Pressable onPress={() => recommendation.mutate(prompt)} style={styles.button}>
        <Text style={styles.buttonText}>Find matches</Text>
      </Pressable>
      {recommendation.isPending ? <ActivityIndicator color={colors.violet} /> : null}
      {recommendation.isError ? <EmptyState message="Recommendations are unavailable." /> : null}
      {recommendation.data?.results.map((item) => (
        <RecommendationCard key={item.title.id} item={item} onPress={() => navigation.navigate('TitleDetails', { id: item.title.id })} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 116,
    textAlignVertical: 'top',
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    padding: spacing.lg,
    fontSize: 18,
    lineHeight: 25,
    fontWeight: '800',
  },
  button: {
    height: 52,
    borderRadius: 999,
    backgroundColor: colors.violet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
});
