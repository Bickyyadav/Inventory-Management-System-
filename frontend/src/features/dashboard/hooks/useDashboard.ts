'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchDashboardOverview } from '../services/dashboard.api';
import type {
  DashboardOverview,
  DashboardPeriod,
} from '../types/dashboard.types';

export function useDashboard() {
  const [period, setPeriod] = useState<DashboardPeriod>('month');
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (selectedPeriod: DashboardPeriod) => {
    setLoading(true);
    setError(null);
    try {
      const overview = await fetchDashboardOverview(selectedPeriod);
      setData(overview);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load dashboard overview',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(period);
  }, [period, load]);

  return {
    period,
    setPeriod,
    data,
    loading,
    error,
    reload: () => load(period),
  };
}
