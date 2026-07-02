import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useToastStore } from '../store/useToastStore';

export function Toast() {
  const message = useToastStore((state) => state.message);

  if (!message) return null;

  return (
    <SafeAreaView pointerEvents="none" style={styles.wrap}>
      <Text style={styles.toast}>{message}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 92,
    alignItems: 'center',
  },
  toast: {
    maxWidth: '86%',
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.text,
    color: colors.background,
    fontSize: 14,
    fontWeight: '900',
  },
});
