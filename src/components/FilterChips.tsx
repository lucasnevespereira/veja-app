import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  values: string[];
  active: string;
  onChange: (value: string) => void;
};

export function FilterChips({ values, active, onChange }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {values.map((value) => {
        const selected = active === value;
        return (
          <Pressable key={value} onPress={() => onChange(value)} style={[styles.chip, selected && styles.active]}>
            <Text style={[styles.text, selected && styles.activeText]}>{value}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 8,
    paddingRight: 20,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  active: {
    backgroundColor: colors.violet,
    borderColor: colors.violet,
  },
  text: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  activeText: {
    color: colors.text,
  },
});
