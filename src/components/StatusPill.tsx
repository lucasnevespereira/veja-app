import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { TrackingStatus } from '../types/api';

const labels: Record<TrackingStatus, string> = {
  watching: 'Watching',
  watchlist: 'Watchlist',
  completed: 'Completed',
  dropped: 'Dropped',
};

export function StatusPill({ status }: { status: TrackingStatus }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.text}>{labels[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(139, 92, 246, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.35)',
  },
  text: {
    color: colors.violetBright,
    fontSize: 11,
    fontWeight: '800',
  },
});
