import { Platform } from 'react-native';

/**
 * Design tokens do vCidade.
 * Toda a interface deve consumir estes tokens — nunca literais hex avulsos.
 *
 * Identidade: "cidade viva".
 *
 * A paleta parte de uma folha de papel levemente quente em vez do cinza
 * neutro dos apps SaaS, com tinta em marrom-escuro no lugar do preto puro.
 * Isso tira a temperatura metálica da tela e deixa a interface com a sensação
 * de papel — o mesmo gesto de um mural de avisos de bairro, que é exatamente o
 * produto. O verde-petróleo carrega a marca (cívico, de rua) e o ocre entra
 * como destaque quente nas ações e nos pontos que pedem atenção.
 *
 * Nenhum hex deste arquivo foi escolhido por "combina com o componente":
 * todos têm um papel definido e são contrastados abaixo.
 */

/** Neutros quentes — papel e tinta, na mesma família de temperatura. */
export const palette = {
  // Papel (base e superfícies) — aquecido, menos cinza, mais orgânico
  paper50: '#FEFAF3',
  paper100: '#F8F3EA',
  paper200: '#F3EDE0',
  paper300: '#EAE0D1',

  // Tinta (texto e divisórias)
  ink100: '#E6DACB',
  ink200: '#CEC1AD',
  ink300: '#B2A28F',
  ink400: '#8F806B',
  ink500: '#716456',
  ink600: '#574E3E',
  ink700: '#40382D',
  ink800: '#2A241D',
  ink900: '#1A1610',

  // Marca — verde petróleo (cívico, moderno, com personalidade)
  teal50: '#F0F9F7',
  teal100: '#D9F1ED',
  teal200: '#B5E1DA',
  teal300: '#7CC7BE',
  teal500: '#1A7F73',
  teal600: '#0F6B5D',
  teal700: '#0B524A',
  teal900: '#042E28',

  // Destaque — ocre quente (ação, atenção, viveza funcional)
  ochre50: '#FEF7EC',
  ochre100: '#FBE7C9',
  ochre200: '#F5CC8C',
  ochre300: '#EEAA4C',
  ochre600: '#B45A0D',
  ochre700: '#8B4507',

  // Semânticos
  green50: '#F1FAF4',
  green100: '#D7F0DE',
  green600: '#15744A',
  green700: '#0F5A34',

  red50: '#FEF3F1',
  red100: '#FBD9D4',
  red600: '#B72A23',
  red700: '#8F1E18',

  violet50: '#F5F2FC',
  violet100: '#E7DEF8',
  violet600: '#5E40AF',
  violet700: '#47328C',

  // Cores de suporte para identidade própria
  bronze50: '#FBF6EF',
  bronze100: '#F5EBDD',
  bronze200: '#E8D2B5',
  bronze300: '#D7B78C',
  bronze600: '#8C6A3E',
} as const;

/**
 * Cores semânticas. Estados NUNCA são comunicados só por cor:
 * todo badge de status carrega ícone + rótulo textual.
 */
export const colors = {
  // Superfícies — níveis diferenciados para criar profundidade sem exagero
  background: palette.paper100,
  backgroundSecondary: palette.bronze50,
  surface: palette.paper50,
  surfaceMuted: palette.paper200,
  surfaceSunken: palette.paper300,
  /** Superfície elevada — usada em cards/blocos com destaque */
  surfaceRaised: '#FFFFFF',
  /** Tapete/contexto para áreas de destaque */
  surfaceHighlight: palette.teal50,
  /** Fundo sutil para áreas de ação */
  surfaceAction: palette.bronze100,

  // Texto — hierarquia de 3 níveis, todos medidos e aprovados em WCAG AA
  // contra `surface` (#FEFAF3)
  text: palette.ink900,          // 16.9:1
  textSecondary: palette.ink700, // 10.6:1
  textMuted: palette.ink600,     //  7.3:1
  textDisabled: palette.ink400,  //  3.1:1 (mínimo de elemento não-textual)
  textInverse: '#FFFFFF',

  // Marca
  primary: palette.teal600,        // 6.2:1 em surface
  primaryPressed: palette.teal700,
  primarySoft: palette.teal50,
  primaryBorder: palette.teal200,
  onPrimary: '#FFFFFF',

  /** Destaque quente: ação secundária de peso e pontos de atenção. */
  accent: palette.ochre600,
  accentPressed: palette.ochre700,
  accentSoft: palette.ochre50,
  accentBorder: palette.ochre200,
  onAccent: '#FFFFFF',

  // Bordas — quentes, para não desenhar linhas frias sobre papel
  border: palette.ink100,
  borderStrong: palette.ink200,
  divider: palette.paper300,

  // Feedback
  success: palette.green600,
  successSoft: palette.green50,
  successBorder: palette.green100,
  onSuccessSoft: palette.green700,

  warning: palette.ochre700,
  warningSoft: palette.ochre50,
  warningBorder: palette.ochre100,
  onWarningSoft: palette.ochre700,

  danger: palette.red700,
  dangerSoft: palette.red50,
  dangerBorder: palette.red100,
  onDangerSoft: palette.red700,

  info: palette.teal700,
  infoSoft: palette.teal50,
  infoBorder: palette.teal100,

  // Focus / acessibilidade
  focus: palette.teal500,

  /** Scrim de modais — precisa de alpha, então vive aqui como token. */
  overlay: 'rgba(25, 20, 16, 0.58)',
  /** Badge sobre miniatura de foto. */
  overlayStrong: 'rgba(25, 20, 16, 0.74)',
  /** Malha decorativa de fundo: presente, mas nunca competindo com o texto. */
  texture: 'rgba(15, 107, 93, 0.06)',
  textureBronze: 'rgba(140, 106, 62, 0.08)',
  /** Destaque suave para blocos hero */
  glowPrimary: 'rgba(255, 255, 255, 0.12)',
} as const;

/** Estados de ocorrência — corSEMPRE acompanhada de ícone e rótulo. */
export type StatusToneKey = 'danger' | 'warning' | 'success' | 'neutral';

export const statusTone: Record<
  StatusToneKey,
  { fg: string; bg: string; border: string; solid: string }
> = {
  danger: {
    fg: palette.red700,
    bg: palette.red50,
    border: palette.red100,
    solid: palette.red600,
  },
  warning: {
    fg: palette.ochre700,
    bg: palette.ochre50,
    border: palette.ochre100,
    solid: palette.ochre600,
  },
  success: {
    fg: palette.green700,
    bg: palette.green50,
    border: palette.green100,
    solid: palette.green600,
  },
  neutral: {
    fg: palette.ink600,
    bg: palette.paper200,
    border: palette.ink100,
    solid: palette.ink500,
  },
};

/**
 * Matiz por categoria.
 *
 * Cada tipo de problema recebe um par (base, soft) com contraste medido. Isso
 * é funcional antes de ser decorativo: o usuário passa a reconhecer "isto é um
 * buraco" ou "isto é iluminação" pela cor do marcador antes de ler o texto —
 * o que importa numa lista que o usuário percorre rápido.
 *
 * O matiz nunca é a única pista: cada uso vem acompanhado de ícone e rótulo.
 */
export const CATEGORY_TONE: Record<
  string,
  { base: string; soft: string; fg: string }
> = {
  buraco: { base: '#8A5A2B', soft: '#F7EDE1', fg: '#6B431C' },
  iluminacao: { base: '#B8860B', soft: '#FBF1D9', fg: '#7A5A08' },
  alagamento: { base: '#1F6F9C', soft: '#E4F0F7', fg: '#14506F' },
  calcada: { base: '#6B6257', soft: '#F1EDE7', fg: '#4A423A' },
  lixo: { base: '#4A7C2F', soft: '#ECF3E3', fg: '#34561F' },
  transito: { base: '#B3261E', soft: '#FBE6E3', fg: '#8C1D17' },
  arvore: { base: '#2E7D53', soft: '#E5F1E9', fg: '#1D5637' },
  acessibilidade: { base: '#5B3BA8', soft: '#EFEAF9', fg: '#452C84' },
  obra: { base: '#A85B18', soft: '#F8EADB', fg: '#7A4110' },
  outro: { base: '#0E6E62', soft: '#EAF6F4', fg: '#0A544B' },
};

export const CATEGORY_TONE_FALLBACK = CATEGORY_TONE.outro;

/** Tom de uma categoria; cai na cor da marca para slugs desconhecidos. */
export function getCategoryTone(slug?: string | null) {
  return (slug && CATEGORY_TONE[slug]) || CATEGORY_TONE_FALLBACK;
}

/** Escala de espaçamento base 4px (proximidade de Gestalt). */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

/**
 * Raios.
 *
 * Os cards e superfícies grandes usam raios generosos, mas os controles
 * compactos (botões, pílulas, campos) usam raios menores: um botão com raio
 * grande demais lê como "blob" e enfraquece a hierarquia — o elemento mais
 * importante da tela precisa ter o contorno mais firme.
 */
export const radii = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 28,
  /** Tiles e blocos de destaque. */
  tile: 18,
  pill: 999,
} as const;

/** Escala tipográfica enxuta — evita excesso de tamanhos diferentes. */
export const fontSize = {
  caption: 12,
  small: 14,
  body: 16,
  title: 18,
  headline: 22,
  display: 28,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const lineHeight = {
  tight: 1.25,
  snug: 1.4,
  normal: 1.55,
} as const;

/**
 * Altura mínima de toque. WCAG 2.2 (Target Size, Minimum) pede 24px;
 * usamos 48px para accommodating público diversificado e dedos maiores.
 */
export const HIT_SIZE = 48;

/**
 * Sombra multiplataforma: iOS usa shadow*, Android usa elevation, web usa
 * boxShadow.
 *
 * A cor do sombreado é marrom quente (`#2A2118`), nunca preto ou azul: sombra
 * cinza-azulada sobre papel quente faz a interface "esfriar" e denuncia origem
 * genérica. Os níveis são usados com intenção — cada um sobe um plano:
 * surface → md (cartão) → lg (destaque/flutua).
 */
export const shadow = {
  none: {},
  sm: Platform.select({
    ios: {
      shadowColor: '#1A1610',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
    },
    android: { elevation: 2 },
    default: {
      boxShadow: '0 1px 3px rgba(26, 22, 16, 0.1)',
    },
  }),
  md: Platform.select({
    ios: {
      shadowColor: '#1A1610',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.12,
      shadowRadius: 12,
    },
    android: { elevation: 4 },
    default: {
      boxShadow: '0 4px 16px rgba(26, 22, 16, 0.12)',
    },
  }),
  lg: Platform.select({
    ios: {
      shadowColor: '#1A1610',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.16,
      shadowRadius: 26,
    },
    android: { elevation: 10 },
    default: {
      boxShadow: '0 10px 32px rgba(26, 22, 16, 0.16)',
    },
  }),
  /** Vinculado à marca: só na ação primária e no destaque do topo. */
  brand: Platform.select({
    ios: {
      shadowColor: '#0B524A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 14,
    },
    android: { elevation: 8 },
    default: {
      boxShadow: '0 6px 20px rgba(11, 82, 74, 0.32)',
    },
  }),
} as const;

/**
 * Layout base.
 *
 * Estes valores são o *piso* — telas devem usar `useResponsive()` para obter
 * `maxContentWidth`, `mapHeight` e afins já resolvidos para o tier atual.
 * Mantidos aqui para componentes realmente neutros (ex.: skeleton) e para
 * não quebrar nenhum import existente.
 */
export const layout = {
  maxContentWidth: 720,
  mapHeight: 320,
  /** Raio/altura de folha inferior (bottom sheet) em telas grandes. */
  sheetMaxWidth: 640,
  /** Altura máxima de um diálogo antes de virar folha inferior. */
  dialogMaxWidth: 600,
} as const;