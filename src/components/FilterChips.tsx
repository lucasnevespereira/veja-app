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
    borderRadius: 18,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  active: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  text: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  activeText: {
    color: colors.background,
  },
});
