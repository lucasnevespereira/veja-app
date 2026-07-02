import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getRecommendations } from '../../api/recommendations';
import { RecommendationCard } from '../../components/RecommendationCard';
import { RootStackParamList } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'AskAI'>;

const chips = ['Action + romance', 'Underdog becomes strong', 'Happy ending', 'Similar to Taxi Driver', 'No love triangle', 'Dark revenge'];

export function AskAIScreen({ navigation }: Props) {
  const [prompt, setPrompt] = useState('');
  const [lastPrompt, setLastPrompt] = useState('');
  const recommendation = useMutation({ mutationFn: getRecommendations });

  const close = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
    navigation.navigate('Tabs', { screen: 'Discover' });
  };

  const ask = (value = prompt) => {
    const nextPrompt = value.trim();
    if (!nextPrompt) return;
    setLastPrompt(nextPrompt);
    setPrompt('');
    recommendation.mutate(nextPrompt);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.keyboard}>
        <View style={styles.header}>
          <Pressable onPress={close} style={styles.closeButton}>
            <Ionicons name="close" color={colors.text} size={24} />
          </Pressable>
          <Text style={styles.headerTitle}>Ask AI</Text>
          <Pressable onPress={() => navigation.navigate('Tabs', { screen: 'Discover' })} style={styles.exploreButton}>
            <Text style={styles.exploreText}>Explore</Text>
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.thread}>
          <View style={styles.assistantRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>V</Text>
            </View>
            <View style={styles.assistantBubble}>
              <Text style={styles.bubbleTitle}>What should we find?</Text>
              <Text style={styles.bubbleText}>Describe a mood, a trope, or a title you liked. I’ll return a short watchlist.</Text>
            </View>
          </View>

          <View style={styles.chips}>
            {chips.map((chip) => (
              <Pressable key={chip} onPress={() => ask(chip)} style={styles.chip}>
                <Text style={styles.chipText}>{chip}</Text>
              </Pressable>
            ))}
          </View>

          {lastPrompt ? (
            <View style={styles.userBubble}>
              <Text style={styles.userText}>{lastPrompt}</Text>
            </View>
          ) : null}

          {recommendation.isPending ? (
            <View style={styles.loading}>
              <ActivityIndicator color={colors.violet} />
              <Text style={styles.loadingText}>Finding matches...</Text>
            </View>
          ) : null}

          {recommendation.isError ? (
            <View style={styles.assistantBubble}>
              <Text style={styles.bubbleTitle}>I could not find matches.</Text>
              <Text style={styles.bubbleText}>Try a simpler request like “romance with happy ending”.</Text>
            </View>
          ) : null}

          {recommendation.data?.results.length ? (
            <View style={styles.results}>
              <Text style={styles.resultsTitle}>Matches</Text>
              {recommendation.data.results.map((item) => (
                <RecommendationCard key={item.title.id} item={item} onPress={() => navigation.navigate('TitleDetails', { id: item.title.id })} />
              ))}
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.composerWrap}>
          <View style={styles.composer}>
            <Text style={styles.logo}>V</Text>
            <TextInput
              value={prompt}
              onChangeText={setPrompt}
              placeholder="Ask for a show, mood, or trope"
              placeholderTextColor={colors.faint}
              style={styles.input}
              returnKeyType="send"
              onSubmitEditing={() => ask()}
            />
            <Pressable onPress={() => ask()} style={styles.sendButton}>
              <Ionicons name="arrow-up" color={colors.background} size={18} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboard: {
    flex: 1,
  },
  header: {
    minHeight: 58,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  exploreButton: {
    minWidth: 72,
    height: 40,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  exploreText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  headerTitle: {
    color: colors.text,
    fontSize: 27,
    lineHeight: 32,
    fontWeight: '900',
  },
  thread: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: 112,
    gap: spacing.lg,
  },
  assistantRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.rose,
  },
  avatarText: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 18,
  },
  assistantBubble: {
    flex: 1,
    borderRadius: 22,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    gap: 6,
  },
  bubbleTitle: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '900',
  },
  bubbleText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceSoft,
  },
  chipText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  userBubble: {
    maxWidth: '84%',
    alignSelf: 'flex-end',
    borderRadius: 22,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.violet,
  },
  userText: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '800',
  },
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  loadingText: {
    color: colors.muted,
    fontWeight: '800',
  },
  results: {
    gap: spacing.md,
  },
  resultsTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  composerWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: colors.background,
  },
  composer: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: 24,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    backgroundColor: colors.surface,
  },
  logo: {
    color: colors.rose,
    fontSize: 24,
    fontWeight: '900',
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.text,
  },
});
