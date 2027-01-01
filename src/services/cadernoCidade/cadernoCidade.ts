import AsyncStorage from '@react-native-async-storage/async-storage';
import type { BudgetFunction, CitySummary, ExternalReport } from '@/types/cadernoCidade';

/**
 * Integração somente leitura com os dados abertos do Caderno da Cidade.
 *
 * API gratuita, sem chave nem cadastro:
 * https://cadernodacidade.com.br/dados-abertos
 *
 * Licença CC BY 4.0 na compilação (camadas geográficas sob ODbL):
 * a atribuição "Fonte: Caderno da Cidade, com dados de [fonte]" é
 * obrigatória e aparece nos componentes que exibem estes dados.
 *
 * Cidade-alvo do MVP: Chapecó/SC, a única com relatos ativos de moradores
 * e cobertura completa de resumo/orçamento. O slug é uma constante para
 * a expansão futura (as 295 cidades de SC já têm resumo) ser trivial.
 */
export const CADERNO_CIDADE_SLUG = 'chapeco';
export const CADERNO_CIDADE_NAME = 'Chapecó';

const API_BASE = 'https://cadernodacidade.com.br/api/v1/cities';
const SUMMARY_TTL_MS = 24 * 60 * 60 * 1000;
const REPORTS_TTL_MS = 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 10000;

interface CacheEntry<T> {
  fetchedAt: number;
  data: T;
}

function cacheKey(kind: 'summary' | 'reports'): string {
  return `vcidade.cadernoCidade.${kind}.${CADERNO_CIDADE_SLUG}`;
}

async function readCache<T>(kind: 'summary' | 'reports'): Promise<CacheEntry<T> | null> {
  try {
    const raw = await AsyncStorage.getItem(cacheKey(kind));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || typeof parsed.fetchedAt !== 'number' || !('data' in parsed)) {
      return null;
    }
    return { fetchedAt: parsed.fetchedAt, data: parsed.data as T };
  } catch {
    return null;
  }
}

async function writeCache<T>(kind: 'summary' | 'reports', data: T): Promise<void> {
  try {
    const entry: CacheEntry<T> = { fetchedAt: Date.now(), data };
    await AsyncStorage.setItem(cacheKey(kind), JSON.stringify(entry));
  } catch {
    // Cache é otimização: sem ele, a próxima abertura busca de novo.
  }
}

async function fetchJson(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Caderno da Cidade respondeu ${response.status}`);
    }
    return (await response.json()) as unknown;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Busca com cache e fallback: dentro do TTL usa o cache; fora dele tenta a
 * rede e, se a API falhar, devolve o cache vencido em vez de quebrar a tela.
 * Só lança erro quando não há nem rede nem cache.
 */
async function loadWithCache<T>(
  kind: 'summary' | 'reports',
  ttlMs: number,
  url: string,
  parse: (raw: unknown) => T,
  forceRefresh: boolean
): Promise<T> {
  const cached = await readCache<T>(kind);
  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < ttlMs) {
    return cached.data;
  }
  try {
    const data = parse(await fetchJson(url));
    await writeCache(kind, data);
    return data;
  } catch (error) {
    if (cached) return cached.data;
    throw error;
  }
}

export function getCitySummary(forceRefresh = false): Promise<CitySummary> {
  return loadWithCache(
    'summary',
    SUMMARY_TTL_MS,
    `${API_BASE}/${CADERNO_CIDADE_SLUG}/summary`,
    parseCitySummary,
    forceRefresh
  );
}

export function getExternalReports(forceRefresh = false): Promise<ExternalReport[]> {
  return loadWithCache(
    'reports',
    REPORTS_TTL_MS,
    `${API_BASE}/${CADERNO_CIDADE_SLUG}/reports.json`,
    parseExternalReports,
    forceRefresh
  );
}

/**
 * Cruzamento categoria -> orçamento: o summary já mapeia cada função
 * orçamentária para os slugs de categoria de relato que ela financia
 * (ex.: Urbanismo -> ruas-calcadas, iluminacao-energia...).
 */
export function findBudgetFunctionForCategory(
  summary: CitySummary | null,
  categorySlug: string
): BudgetFunction | null {
  if (!summary) return null;
  return summary.functions.find((fn) => fn.reportCategories.includes(categorySlug)) ?? null;
}

// ---------------------------------------------------------------------------
// Parse defensivo: a API é externa e pode mudar de formato. Campo inválido
// vira erro tratável (card some, mapa continua), nunca crash.
// ---------------------------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function parseBudgetFunction(raw: unknown): BudgetFunction | null {
  if (!isRecord(raw)) return null;
  const code = asString(raw.code);
  const name = asString(raw.name);
  const empenhadoCents = asNumber(raw.empenhado_cents);
  if (!code || !name || empenhadoCents === null) return null;
  const categories = Array.isArray(raw.report_categories)
    ? raw.report_categories.filter((c): c is string => typeof c === 'string')
    : [];
  return {
    code,
    name,
    empenhadoCents,
    liquidadoCents: asNumber(raw.liquidado_cents) ?? 0,
    pagoCents: asNumber(raw.pago_cents) ?? 0,
    sharePct: asNumber(raw.share_pct) ?? 0,
    perCapitaCents: asNumber(raw.per_capita_cents) ?? 0,
    reportCategories: categories,
  };
}

function parseCitySummary(raw: unknown): CitySummary {
  if (!isRecord(raw) || !isRecord(raw.city) || !isRecord(raw.budget)) {
    throw new Error('Resumo da cidade em formato inesperado');
  }
  const city = raw.city;
  const budget = raw.budget;
  const source = isRecord(budget.source) ? budget.source : null;
  const functions = Array.isArray(budget.functions)
    ? budget.functions
        .map(parseBudgetFunction)
        .filter((fn): fn is BudgetFunction => fn !== null)
        .sort((a, b) => b.sharePct - a.sharePct)
    : [];

  const population = asNumber(city.population);
  const budgetYear = asNumber(budget.year);
  if (population === null || budgetYear === null || functions.length === 0) {
    throw new Error('Resumo da cidade incompleto');
  }

  return {
    cityName: asString(city.name) ?? CADERNO_CIDADE_NAME,
    state: asString(city.state) ?? 'SC',
    slug: asString(city.slug) ?? CADERNO_CIDADE_SLUG,
    population,
    populationYear: asNumber(city.population_year) ?? budgetYear,
    budgetYear,
    expensePerCapitaCents: asNumber(budget.expense_per_capita_cents) ?? 0,
    revenueNetPerCapitaCents: asNumber(budget.revenue_net_per_capita_cents) ?? 0,
    budgetSourceName: (source && asString(source.name)) ?? 'SICONFI',
    functions,
    generatedAt: asString(raw.generated_at),
  };
}

function parseExternalReport(raw: unknown): ExternalReport | null {
  if (!isRecord(raw)) return null;
  const id = asString(raw.id);
  const title = asString(raw.title);
  const latitude = asNumber(raw.approx_lat);
  const longitude = asNumber(raw.approx_lng);
  const createdAt = asString(raw.created_at);
  if (!id || !title || latitude === null || longitude === null || !createdAt) return null;
  return {
    id,
    kind: asString(raw.kind) ?? 'problema',
    status: asString(raw.status) ?? 'aberto',
    title,
    neighborhoodName: asString(raw.neighborhood_name),
    categorySlug: asString(raw.category_slug) ?? 'outro',
    categoryName: asString(raw.category_name) ?? 'Outro',
    supportsCount: asNumber(raw.supports_count) ?? 0,
    latitude,
    longitude,
    createdAt,
    resolvedAt: asString(raw.resolved_at),
  };
}

function parseExternalReports(raw: unknown): ExternalReport[] {
  if (!isRecord(raw) || !Array.isArray(raw.items)) {
    throw new Error('Relatos externos em formato inesperado');
  }
  return raw.items
    .map(parseExternalReport)
    .filter((report): report is ExternalReport => report !== null);
}

// ---------------------------------------------------------------------------
// Formatação pt-BR sem depender de Intl (suporte varia no Hermes).
// ---------------------------------------------------------------------------

/** 289170 -> "289.170" */
export function formatIntegerPtBr(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Centavos -> "R$ 1.231,33" */
export function formatBrlFromCents(cents: number): string {
  const negative = cents < 0;
  const absolute = Math.abs(Math.round(cents));
  const reais = Math.floor(absolute / 100);
  const centavos = absolute % 100;
  const formatted = `R$ ${formatIntegerPtBr(reais)},${String(centavos).padStart(2, '0')}`;
  return negative ? `-${formatted}` : formatted;
}

/** Centavos -> "R$ 348,0 mi" / "R$ 1,75 bi" para valores de orçamento. */
export function formatBrlCompactFromCents(cents: number): string {
  const reais = cents / 100;
  const absolute = Math.abs(reais);
  const withComma = (value: number, digits: number) =>
    value.toFixed(digits).replace('.', ',');
  if (absolute >= 1_000_000_000) return `R$ ${withComma(reais / 1_000_000_000, 2)} bi`;
  if (absolute >= 1_000_000) return `R$ ${withComma(reais / 1_000_000, 1)} mi`;
  if (absolute >= 1_000) return `R$ ${withComma(reais / 1_000, 1)} mil`;
  return formatBrlFromCents(cents);
}

/** 19.85 -> "19,9%" */
export function formatPctPtBr(value: number): string {
  return `${value.toFixed(1).replace('.', ',')}%`;
}
