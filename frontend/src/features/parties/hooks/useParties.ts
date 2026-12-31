'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  createParty,
  deleteParty,
  fetchParties,
  updateParty,
} from '../services/parties.api';
import type {
  PartiesSummary,
  Party,
  PartyPayload,
  PartyStatusFilter,
  PartyType,
} from '../types/party.types';

const emptySummary: PartiesSummary = {
  totalCount: 0,
  totalToGive: 0,
  totalToReceive: 0,
  pendingCount: 0,
};

export function useParties(activeTab: Extract<PartyType, 'SUPPLIER' | 'CUSTOMER'>) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<PartyStatusFilter>('all');
  const [items, setItems] = useState<Party[]>([]);
  const [summary, setSummary] = useState<PartiesSummary>(emptySummary);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchParties({
        type: activeTab,
        search,
        status,
      });
      setItems(response.items);
      setSummary(response.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load parties');
    } finally {
      setLoading(false);
    }
  }, [activeTab, search, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 200);
    return () => clearTimeout(timer);
  }, [load]);

  const handleCreate = async (payload: PartyPayload) => {
    await createParty(payload);
    await load();
  };

  const handleUpdate = async (id: string, payload: Partial<PartyPayload>) => {
    await updateParty(id, payload);
    await load();
  };

  const handleDelete = async (id: string) => {
    await deleteParty(id);
    await load();
  };

  return {
    items,
    summary,
    loading,
    error,
    search,
    setSearch,
    status,
    setStatus,
    reload: load,
    createParty: handleCreate,
    updateParty: handleUpdate,
    deleteParty: handleDelete,
  };
}
