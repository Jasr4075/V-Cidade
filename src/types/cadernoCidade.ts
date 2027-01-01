/**
 * Tipos da integração somente leitura com o Caderno da Cidade
 * (https://cadernodacidade.com.br/dados-abertos).
 *
 * Estes dados são externos: nunca são gravados na tabela `reports` do
 * Supabase nem misturados com as ocorrências próprias do vCidade.
 */

export interface BudgetFunction {
  code: string;
  name: string;
  empenhadoCents: number;
  liquidadoCents: number;
  pagoCents: number;
  sharePct: number;
  perCapitaCents: number;
  /** Slugs de categorias de relato ligadas a esta função orçamentária. */
  reportCategories: string[];
}

export interface CitySummary {
  cityName: string;
  state: string;
  slug: string;
  population: number;
  populationYear: number;
  budgetYear: number;
  expensePerCapitaCents: number;
  revenueNetPerCapitaCents: number;
  /** Nome da fonte primária do orçamento, ex.: "Tesouro Nacional (SICONFI - DCA)". */
  budgetSourceName: string;
  functions: BudgetFunction[];
  generatedAt: string | null;
}

export type ExternalReportStatus = 'aberto' | 'resolvido' | string;

export interface ExternalReport {
  id: string;
  kind: string;
  status: ExternalReportStatus;
  title: string;
  neighborhoodName: string | null;
  categorySlug: string;
  categoryName: string;
  supportsCount: number;
  /** Coordenadas aproximadas (~110 m), por privacidade. */
  latitude: number;
  longitude: number;
  createdAt: string;
  resolvedAt: string | null;
}
