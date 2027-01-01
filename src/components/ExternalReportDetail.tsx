import React from 'react';
import { View, Text, StyleSheet, Modal, Pressable, ScrollView } from 'react-native';
import type { BudgetFunction, ExternalReport } from '@/types/cadernoCidade';
import {
  formatBrlCompactFromCents,
  formatBrlFromCents,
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

interface ExternalReportDetailProps {
  report: ExternalReport | null;
  /** Função orçamentária da categoria do relato, quando houver cruzamento. */
  budgetFunction: BudgetFunction | null;
  budgetYear: number | null;
  onClose: () => void;
}

const STATUS_LABELS: Record<string, string> = {
  aberto: 'Aberto',
  resolvido: 'Resolvido',
};

function formatFullDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

/**
 * Detalhe de um relato externo do Caderno da Cidade. Somente leitura:
 * sem foto, sem descrição e sem ações — o relato pertence à outra
 * plataforma, aqui ele só aparece com atribuição e contexto orçamentário.
 */
export const ExternalReportDetail = React.memo(
  ({ report, budgetFunction, budgetYear, onClose }: ExternalReportDetailProps) => {
    return (
      <Modal
        visible={report !== null}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <Pressable style={styles.overlay} onPress={onClose} accessibilityLabel="Fechar detalhe">
          <Pressable style={styles.sheet} onPress={() => undefined}>
            {report ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                  <View style={styles.sourceBadge}>
                    <MaterialCommunityIcons name={ICONS.layers} size={14} color={colors.accent} />
                    <Text style={styles.sourceBadgeText}>Caderno da Cidade</Text>
                  </View>
                  <Button
                    title="Fechar"
                    icon={ICONS.close}
                    onPress={onClose}
                    variant="ghost"
                    size="small"
                  />
                </View>

                <Text style={styles.title} accessibilityRole="header">
                  {report.title}
                </Text>

                <View style={styles.metaList}>
                  <MetaRow icon={ICONS.flag} label="Categoria" value={report.categoryName} />
                  {report.neighborhoodName ? (
                    <MetaRow icon={ICONS.map} label="Bairro" value={report.neighborhoodName} />
                  ) : null}
                  <MetaRow
                    icon={ICONS.info}
                    label="Situação"
                    value={STATUS_LABELS[report.status] ?? report.status}
                  />
                  <MetaRow
                    icon={ICONS.thumbUp}
                    label="Apoios"
                    value={String(report.supportsCount)}
                  />
                  <MetaRow
                    icon={ICONS.clock}
                    label="Registrado em"
                    value={formatFullDate(report.createdAt)}
                  />
                  {report.resolvedAt ? (
                    <MetaRow
                      icon={ICONS.check}
                      label="Resolvido em"
                      value={formatFullDate(report.resolvedAt)}
                    />
                  ) : null}
                </View>

                {budgetFunction && budgetYear ? (
                  <View style={styles.budgetBox}>
                    <View style={styles.budgetHeader}>
                      <MaterialCommunityIcons
                        name="chart-bar"
                        size={18}
                        color={colors.primary}
                      />
                      <Text style={styles.budgetTitle}>
                        {budgetFunction.name} em {budgetYear}
                      </Text>
                    </View>
                    <Text style={styles.budgetText}>
                      Chapecó empenhou {formatBrlCompactFromCents(budgetFunction.empenhadoCents)}{' '}
                      em {budgetFunction.name.toLowerCase()} ({formatPctPtBr(budgetFunction.sharePct)}{' '}
                      do orçamento, {formatBrlFromCents(budgetFunction.perCapitaCents)} por
                      morador).
                    </Text>
                  </View>
                ) : null}

                <Text style={styles.attribution}>
                  Relato de morador publicado no Caderno da Cidade, com localização aproximada
                  (cerca de 110 m). Fonte: Caderno da Cidade, com dados de SICONFI e IBGE.
                </Text>
              </ScrollView>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    );
  }
);

ExternalReportDetail.displayName = 'ExternalReportDetail';

function MetaRow({
  icon,
  label,
  value,
}: {
  icon: (typeof ICONS)[keyof typeof ICONS];
  label: string;
  value: string;
}) {
  return (
    <View style={styles.metaRow}>
      <MaterialCommunityIcons name={icon} size={16} color={colors.textMuted} />
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
  sheet: {
    maxHeight: '85%',
    padding: spacing.lg,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    backgroundColor: colors.surface,
    ...shadow.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  sourceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentBorder,
  },
  sourceBadgeText: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.semibold,
    color: colors.accent,
  },
  title: {
    fontSize: fontSize.headline,
    fontWeight: fontWeight.bold,
    color: colors.text,
    lineHeight: fontSize.headline * lineHeight.tight,
    marginBottom: spacing.base,
  },
  metaList: {
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metaLabel: {
    width: 110,
    fontSize: fontSize.small,
    color: colors.textMuted,
  },
  metaValue: {
    flex: 1,
    fontSize: fontSize.small,
    fontWeight: fontWeight.semibold,
    color: colors.text,
  },
  budgetBox: {
    padding: spacing.base,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  budgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  budgetTitle: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  budgetText: {
    fontSize: fontSize.small,
    color: colors.textSecondary,
    lineHeight: fontSize.small * lineHeight.snug,
  },
  attribution: {
    fontSize: fontSize.caption,
    color: colors.textMuted,
    lineHeight: fontSize.caption * lineHeight.snug,
    paddingBottom: spacing.md,
  },
});
