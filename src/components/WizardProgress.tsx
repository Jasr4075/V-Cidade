import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, radii, spacing } from '@/theme';

interface Props {
  total: number;
  current: number;
}

export const WizardProgress = ({ total, current }: Props) => {
  const progress = Math.max(0, Math.min(current, total));
  const widthPercent = ((progress / total) * 100) + '%' as any;

  return (
    <View style={styles.container} accessibilityLabel={'Etapa ' + progress + ' de ' + total}>
      <View style={styles.track}>
        <View style={[styles.bar, { width: widthPercent }]} />
      </View>
    </View>
  );
};

WizardProgress.displayName = 'WizardProgress';

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: spacing.xs,
  },
  track: {
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSunken,
    overflow: 'hidden',
  },
  bar: {
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
});
