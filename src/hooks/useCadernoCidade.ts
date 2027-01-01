import { useState, useEffect, useCallback } from 'react';
import type { CitySummary, ExternalReport } from '@/types/cadernoCidade';
import { getCitySummary, getExternalReports } from '@/services/cadernoCidade/cadernoCidade';

/**
 * Dados externos do Caderno da Cidade (Chapecó) para a home.
 *
 * Falha aqui nunca derruba a tela: summary/relatos ficam vazios e a home
 * segue com os dados próprios do vCidade. O erro é discreto, só para o
 * card mostrar um aviso com opção de tentar de novo.
 */
export function useCadernoCidade() {
  const [summary, setSummary] = useState<CitySummary | null>(null);
  const [externalReports, setExternalReports] = useState<ExternalReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (forceRefresh: boolean) => {
    setLoading(true);
    const [summaryResult, reportsResult] = await Promise.allSettled([
      getCitySummary(forceRefresh),
      getExternalReports(forceRefresh),
    ]);

    if (summaryResult.status === 'fulfilled') {
      setSummary(summaryResult.value);
      setError(null);
    } else {
      console.warn('[useCadernoCidade] resumo indisponível', summaryResult.reason);
      setError('Não foi possível carregar os dados de Chapecó agora.');
    }

    if (reportsResult.status === 'fulfilled') {
      setExternalReports(reportsResult.value);
    } else {
      console.warn('[useCadernoCidade] relatos externos indisponíveis', reportsResult.reason);
      setExternalReports([]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  const refresh = useCallback(() => load(true), [load]);

  return { summary, externalReports, loading, error, refresh };
}
