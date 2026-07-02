import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

type Props = {
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
  children: ReactNode;
  scroll?: boolean;
};

export function Screen({ title, actionLabel, onAction, children, scroll = true }: Props) {
  const content = (
    <View style={styles.content}>
      {title ? (
        <View style={styles.header}>
          <View style={styles.headerSide} />
          <Text style={styles.title}>{title}</Text>
          <View style={styles.headerSide}>
            {actionLabel && onAction ? (
              <Pressable onPress={onAction} style={styles.action}>
                <Text style={styles.actionText}>{actionLabel}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}
      {children}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {scroll ? <ScrollView showsVerticalScrollIndicator={false}>{content}</ScrollView> : content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 148,
    gap: spacing.xl,
  },
  header: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...typography.title,
    color: colors.text,
    textAlign: 'center',
  },
  headerSide: {
    width: 86,
    alignItems: 'flex-end',
  },
  action: {
    minHeight: 40,
    justifyContent: 'center',
    borderRadius: 16,
    paddingHorizontal: 14,
    backgroundColor: colors.surfaceSoft,
  },
  actionText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
});
