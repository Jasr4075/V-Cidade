import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import type { CitySummary } from '@/types/cadernoCidade';
import {
  formatBrlCompactFromCents,
  formatBrlFromCents,
  formatIntegerPtBr,
  formatPctPtBr,
} from '@/services/cadernoCidade/cadernoCidade';
import { Button } from './Button';
import {
  MaterialCommunityIcons,
  ICONS,
  colors,
  radii,
  spacing,
  fontSize,
  fontWeight,
  lineHeight,
  shadow,
} from '@/theme';

interface CitySummaryCardProps {
  summary: CitySummary | null;
  loading: boolean;
  error: string | null;
  externalReportsCount: number;
  onRetry: () => void;
}

const TOP_FUNCTIONS = 4;

/**
 * "Chapecó em números": população, gasto por morador e as maiores áreas do
 * orçamento municipal, com fonte e ano. Dados do Caderno da Cidade
 * (CC BY 4.0) — a atribuição no rodapé do card é obrigatória.
 */
export const CitySummaryCard = React.memo(
  ({ summary, loading, error, externalReportsCount, onRetry }: CitySummaryCardProps) => {
    return (
      <View style={styles.card}>
        <View style={styles.header}>
          <MaterialCommunityIcons name="chart-bar" size={20} color={colors.primary} />
          <Text style={styles.title} accessibilityRole="header">
            Chapecó em números
          </Text>
          {summary ? (
            <Text style={styles.year}>{summary.budgetYear}</Text>
          ) : null}
        </View>

        {loading && !summary ? (
          <View style={styles.stateRow}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.stateText}>Carregando dados da cidade...</Text>
          </View>
        ) : !summary ? (
          <View style={styles.stateRow}>
            <MaterialCommunityIcons name={ICONS.wifiOff} size={18} color={colors.textMuted} />
            <Text style={styles.stateText}>
              {error ?? 'Dados da cidade indisponíveis agora.'}
            </Text>
            <Button title="Tentar" onPress={onRetry} variant="ghost" size="small" />
          </View>
        ) : (
          <>
            <View style={styles.metrics}>
              <View style={styles.metric}>
                <Text style={styles.metricValue}>{formatIntegerPtBr(summary.population)}</Text>
                <Text style={styles.metricLabel}>moradores ({summary.populationYear})</Text>
              </View>
              <View style={styles.metric}>
                <Text style={styles.metricValue}>
                  {formatBrlFromCents(summary.expensePerCapitaCents)}
                </Text>
                <Text style={styles.metricLabel}>gasto por morador/ano</Text>
              </View>
              <View style={styles.metric}>
                <Text style={styles.metricValue}>{externalReportsCount}</Text>
                <Text style={styles.metricLabel}>relatos de moradores</Text>
              </View>
            </View>

            <Text style={styles.sectionLabel}>Para onde vai o orçamento</Text>
            {summary.functions.slice(0, TOP_FUNCTIONS).map((fn) => (
              <View key={fn.code} style={styles.functionRow}>
                <View style={styles.functionHeader}>
                  <Text style={styles.functionName} numberOfLines={1}>
                    {fn.name}
                  </Text>
                  <Text style={styles.functionValue}>
                    {formatBrlCompactFromCents(fn.empenhadoCents)} · {formatPctPtBr(fn.sharePct)}
                  </Text>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${Math.min(100, Math.max(2, fn.sharePct))}%` },
                    ]}
                  />
                </View>
              </View>
            ))}

            <Text style={styles.attribution}>
              Fonte: Caderno da Cidade, com dados de {summary.budgetSourceName} e IBGE.
              Valores empenhados de {summary.budgetYear}.
            </Text>
          </>
        )}
      </View>
    );
  }
);

CitySummaryCard.displayName = 'CitySummaryCard';

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    ...shadow.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: fontSize.title,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  year: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.semibold,
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
    overflow: 'hidden',
  },
  stateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stateText: {
    flex: 1,
    fontSize: fontSize.small,
    color: colors.textMuted,
    lineHeight: fontSize.small * lineHeight.snug,
  },
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
  },
  metric: {
    minWidth: 96,
    gap: 2,
  },
  metricValue: {
    fontSize: fontSize.headline,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  metricLabel: {
    fontSize: fontSize.caption,
    color: colors.textMuted,
  },
  sectionLabel: {
    fontSize: fontSize.small,
    fontWeight: fontWeight.semibold,
    color: colors.textSecondary,
  },
  functionRow: {
    gap: spacing.xs,
  },
  functionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  functionName: {
    flex: 1,
    fontSize: fontSize.small,
    color: colors.text,
  },
  functionValue: {
    fontSize: fontSize.small,
    fontWeight: fontWeight.semibold,
    color: colors.textSecondary,
  },
  barTrack: {
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  attribution: {
    fontSize: fontSize.caption,
    color: colors.textMuted,
    lineHeight: fontSize.caption * lineHeight.snug,
  },
});
