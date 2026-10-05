import React, { useMemo, useRef, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { Category } from '@/types';
import { useResponsive } from '@/hooks/useResponsive';
import { GRID_ITEM_MIN_WIDTH, columnWidthPercent , MaterialCommunityIcons, getCategoryIcon, getCategoryTone, colors, radii, spacing, fontSize, fontWeight, lineHeight, shadow } from '@/theme';

interface CategoryGridProps {
  categories: Category[];
  onPressCategory: (category: Category) => void;
  /** Realce a categoria que está filtrando a lista. */
  selectedCategoryId?: string | null;
  /**
   * `'auto'` (padrão) decide pelo espaço disponível: rolagem horizontal no
   * celular — que economiza altura e é o padrão esperado em telas estreitas —
   * e grid de verdade a partir de tablet. Passe `'grid'` ou `'horizontal'`
   * para forçar.
   */
  layout?: 'auto' | 'horizontal' | 'grid';
}

/**
 * Categorias como alvos de toque grandes (min. 72px de lado).
 * Rótulo textual sempre visível — o ícone nunca é o único sinal.
 */
export const CategoryGrid = React.memo(
  ({ categories, onPressCategory, selectedCategoryId, layout = 'auto' }: CategoryGridProps) => {
    const responsive = useResponsive();
    const active = useMemo(() => categories.filter((c) => c.active), [categories]);

    // O pai já aplica a margem lateral da página; aqui calculamos apenas a
    // largura que sobra dentro da coluna de conteúdo.
    const innerWidth = Math.max(
      GRID_ITEM_MIN_WIDTH.categoryTile,
      Math.min(responsive.width - responsive.gutter * 2, responsive.maxContentWidth)
    );

    const columns = useMemo(() => {
      const bySpace = responsive.columnsFor(
        innerWidth,
        GRID_ITEM_MIN_WIDTH.categoryTile,
        spacing.sm
      );
      return Math.min(bySpace, responsive.categoryColumns);
    }, [innerWidth, responsive]);

    const mode = layout === 'auto' ? (responsive.isLarge ? 'grid' : 'horizontal') : layout;

    const renderTile = (category: Category, style?: object) => (
      <CategoryTile
        key={category.id}
        category={category}
        selected={category.id === selectedCategoryId}
        onPress={() => onPressCategory(category)}
        style={style}
      />
    );

    const [canScrollRight, setCanScrollRight] = useState(false);
    const scrollRef = useRef<ScrollView>(null);

    const updateScrollHint = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      const hasMore = contentOffset.x + layoutMeasurement.width < contentSize.width - 4;
      setCanScrollRight(hasMore);
    }, []);

    if (mode === 'grid') {
      const widthPercent = columnWidthPercent(columns);

      return (
        <View
          style={styles.grid}
          accessibilityRole="list"
          accessibilityLabel={`Categorias, ${columns} por linha`}
        >
          {active.map((category) =>
            renderTile(category, {
              width: widthPercent,
              paddingRight: spacing.sm,
            })
          )}
        </View>
      );
    }

    return (
      <View style={styles.horizontalWrap}>
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}
          accessibilityRole="list"
          onScroll={updateScrollHint}
          scrollEventThrottle={16}
          onContentSizeChange={() => setCanScrollRight(true)}
        >
          {active.map((category) => renderTile(category))}
        </ScrollView>
        {canScrollRight && (
          <View style={styles.scrollHint} pointerEvents="none">
            <MaterialCommunityIcons name="chevron-right" size={16} color={colors.textMuted} />
          </View>
        )}
      </View>
    );
  }
);

CategoryGrid.displayName = 'CategoryGrid';

const CategoryTile = React.memo(function CategoryTile({
  category,
  selected = false,
  onPress,
  style,
}: {
  category: Category;
  selected?: boolean;
  onPress: () => void;
  style?: object;
}) {
  const tone = getCategoryTone(category.slug);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={
        selected ? `${category.label}, filtrando por esta categoria` : category.label
      }
      style={({ pressed }: { pressed: boolean }) => [
        styles.tile,
        { backgroundColor: selected ? tone.soft : colors.surfaceRaised },
        selected && styles.tileSelected,
        pressed && !selected && styles.tilePressed,
        style,
      ]}
    >
      <View style={[styles.iconWell, { backgroundColor: tone.soft }]}>
        <MaterialCommunityIcons
          name={getCategoryIcon(category.slug)}
          size={24}
          color={tone.fg}
        />
      </View>
      <Text
        numberOfLines={2}
        style={[styles.label, { color: selected ? tone.fg : colors.textSecondary }]}
      >
        {category.label}
      </Text>
      {selected ? (
        <View style={[styles.checkBadge, { backgroundColor: tone.base }]}>
          <MaterialCommunityIcons name="check" size={12} color={colors.onPrimary} />
        </View>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
    paddingVertical: spacing.xxs,
    // `paddingRight` para o último tile não encostar na borda da tela quando o
    // usuário rola até o fim.
    paddingRight: spacing.base,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.sm,
  },
  tile: {
    width: 92,
    minHeight: 96,
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.tile,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.sm,
  },
  tileSelected: {
    borderWidth: 2,
    backgroundColor: colors.primarySoft,
  },
  tilePressed: {
    backgroundColor: colors.surfaceHighlight,
  },
  horizontalWrap: {
    position: 'relative',
  },
  scrollHint: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(254, 250, 243, 0.92)',
  },
  iconWell: {
    width: 52,
    height: 52,
    // Raio menor que o do tile: o poço do ícone recua e o conjunto continua
    // legível como um bloco só.
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  label: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.semibold,
    textAlign: 'center',
    lineHeight: fontSize.caption * lineHeight.tight,
  },
  checkBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
});
