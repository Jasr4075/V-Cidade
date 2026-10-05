import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Report } from '@/types';
import { formatDistance, formatRelativeTime } from '@/utils';
import {
  MaterialCommunityIcons,
  ICONS,
  getCategoryIcon,
  getCategoryTone,
  colors,
  radii,
  spacing,
  fontSize,
  fontWeight,
  lineHeight,
  shadow,
  HIT_SIZE,
} from '@/theme';
import { StatusPill } from './StatusPill';

interface ReportCardProps {
  report: Report;
  onPress: () => void;
  onSupport?: () => void;
  showDistance?: boolean;
  userLocation?: { latitude: number; longitude: number } | null;
  style?: object;
}

/** Distância em linha reta entre dois pontos, em metros. */
function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Card de ocorrência.
 *
 * Semântica emproximação (Gestalt): categoria e status ficam juntos no topo,
 * o texto principal no meio e os metadados separados por um divisor na base.
 *
 * O botão de apoio fica FORA do Pressable do card. Dentro dele, o toque no
 * botão também abriria o card — dois alvos sobrepostos brigando pelo mesmo
 * gesto.
 */
export const ReportCard = React.memo(
  ({ report, onPress, onSupport, showDistance = true, userLocation, style }: ReportCardProps) => {
    const supports = report.supports_count ?? 0;
    const coords = report.location?.coordinates;

    const distance =
      showDistance && userLocation && Array.isArray(coords) && coords.length >= 2
        ? formatDistance(haversine(userLocation.latitude, userLocation.longitude, coords[1], coords[0]))
        : null;

    const categoryLabel = report.category?.label ?? 'Categoria';
    // O título vem do banco; quando repete a categoria, a descrição vira o
    // texto principal para não mostrar a mesma palavra duas vezes.
    const titleIsCategory = !report.title || report.title === categoryLabel;
    const headline = titleIsCategory ? null : report.title;

    // Matiz da categoria: dá identidade ao cartão e permite reconhecer o tipo
    // de problema antes de ler qualquer texto.
    const tone = getCategoryTone(report.category?.slug);

    const accessibilityLabel = [
      categoryLabel,
      headline,
      `${supports} ${supports === 1 ? 'apoio' : 'apoios'}`,
      distance ? `a ${distance}` : null,
      `atualizado ${formatRelativeTime(report.updated_at)}`,
    ]
      .filter(Boolean)
      .join(', ');

    return (
      <View style={[styles.card, style]}>
        {/* Trilho de cor da categoria: marca o tipo do problema na lateral
            esquerda do cartão. É a pista mais rápida numa lista. */}
        <View style={[styles.categoryRail, { backgroundColor: tone.base }]} />

        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          accessibilityHint="Abre os detalhes do registro"
          style={({ pressed }: { pressed: boolean }) => [
            styles.main,
            pressed && styles.mainPressed,
          ]}
        >
          <View style={styles.header}>
            <View style={[styles.category, { backgroundColor: tone.soft }]}>
              <MaterialCommunityIcons
                name={getCategoryIcon(report.category?.slug)}
                size={16}
                color={tone.fg}
              />
              <Text style={[styles.categoryLabel, { color: tone.fg }]} numberOfLines={1}>
                {categoryLabel}
              </Text>
            </View>

            <StatusPill status={report.status} />
          </View>

          {headline ? (
            <Text style={styles.title} numberOfLines={2}>
              {headline}
            </Text>
          ) : null}

          {report.description ? (
            <Text style={[styles.description, !headline && styles.descriptionLead]} numberOfLines={3}>
              {report.description}
            </Text>
          ) : null}

          <View style={styles.meta}>
            <View style={styles.metaItem}>
              <MaterialCommunityIcons name={ICONS.thumbUp} size={15} color={colors.textMuted} />
              <Text style={styles.metaText}>
                {supports} {supports === 1 ? 'apoio' : 'apoios'}
              </Text>
            </View>

            {distance ? (
              <View style={styles.metaItem}>
                <MaterialCommunityIcons name="map-marker-outline" size={15} color={colors.textMuted} />
                <Text style={styles.metaText}>{distance}</Text>
              </View>
            ) : null}

            <View style={styles.metaItem}>
              <MaterialCommunityIcons name={ICONS.clock} size={15} color={colors.textMuted} />
              <Text style={styles.metaText}>{formatRelativeTime(report.updated_at)}</Text>
            </View>
          </View>
        </Pressable>

        {onSupport ? (
          <Pressable
            onPress={onSupport}
            accessibilityRole="button"
            accessibilityLabel={`Apoiar ${headline || categoryLabel}`}
            style={({ pressed }: { pressed: boolean }) => [
              styles.supportButton,
              pressed && styles.supportButtonPressed,
            ]}
          >
            <MaterialCommunityIcons name={ICONS.thumbUp} size={18} color={colors.accent} />
            <Text style={styles.supportLabel}>Apoiar</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }
);

ReportCard.displayName = 'ReportCard';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow.md,
    width: '100%',
  },
  categoryRail: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  main: {
    padding: spacing.base,
    // Compensa o trilho para o texto não encostar na faixa de cor.
    paddingLeft: spacing.base + 4,
    gap: spacing.xs,
  },
  mainPressed: {
    backgroundColor: colors.surfaceHighlight,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  category: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    flexShrink: 1,
    // A categoria deixa de ser um texto solto e vira uma etiqueta própria:
    // fundo do matiz + raio menor, para não competir com o selo de status.
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.xs,
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  categoryLabel: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.semibold,
    flexShrink: 1,
  },
  title: {
    fontSize: fontSize.title,
    fontWeight: fontWeight.bold,
    color: colors.text,
    lineHeight: fontSize.title * lineHeight.tight,
  },
  description: {
    fontSize: fontSize.small,
    color: colors.textMuted,
    lineHeight: fontSize.small * lineHeight.snug,
  },
  descriptionLead: {
    fontSize: fontSize.body,
    color: colors.textSecondary,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.base,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  metaText: {
    fontSize: fontSize.caption,
    color: colors.textMuted,
    fontWeight: fontWeight.medium,
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: HIT_SIZE,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    // Fundo em ocre suave: o apoio é a ação social do app e precisa ler como
    // "contribua", separada do verde da marca, que fica para navegação e
    // registro. O contraste entre os dois dá um segundo eixo de hierarquia.
    backgroundColor: colors.accentSoft,
  },
  supportButtonPressed: {
    backgroundColor: colors.accentBorder,
  },
  supportLabel: {
    fontSize: fontSize.small,
    fontWeight: fontWeight.semibold,
    color: colors.accent,
  },
});