'use client';

import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency, formatDate } from '@/lib/format';
import { fetchPartyLedger } from '../services/parties.api';
import type { Party, PartyLedgerResponse } from '../types/party.types';

interface PartyLedgerModalProps {
  party: Party | null;
  onClose: () => void;
}

export function PartyLedgerModal({ party, onClose }: PartyLedgerModalProps) {
  const [data, setData] = useState<PartyLedgerResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!party) return;
    setLoading(true);
    setError(null);
    fetchPartyLedger(party.id)
      .then(setData)
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load ledger'),
      )
      .finally(() => setLoading(false));
  }, [party]);

  return (
    <Modal
      open={Boolean(party)}
      onClose={onClose}
      title={party ? `Ledger — ${party.name}` : 'Party Ledger'}
      subtitle="Opening balance and transaction history"
      maxWidthClass="max-w-3xl"
    >
      {loading ? (
        <p className="py-6 text-center text-sm text-slate-400">
          Loading ledger entries...
        </p>
      ) : error ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-sm text-rose-200">
          {error}
        </div>
      ) : data ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="text-xs text-slate-400">Opening Balance</p>
              <p className="mt-1 text-base font-semibold text-slate-100">
                {formatCurrency(data.party.openingBalance)}
              </p>
            </div>
            <div className="rounded-xl border border-amber-500/20 bg-amber-950/10 p-3">
              <p className="text-xs text-slate-400">To Give</p>
              <p className="mt-1 text-base font-semibold text-amber-300">
                {formatCurrency(data.party.toGive)}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/10 p-3">
              <p className="text-xs text-slate-400">To Receive</p>
              <p className="mt-1 text-base font-semibold text-emerald-300">
                {formatCurrency(data.party.toReceive)}
              </p>
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 uppercase">
                <tr>
                  <th className="px-3 py-2.5">Date</th>
                  <th className="px-3 py-2.5">Reference</th>
                  <th className="px-3 py-2.5">Description</th>
                  <th className="px-3 py-2.5 text-right">Debit</th>
                  <th className="px-3 py-2.5 text-right">Credit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.entries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-3 py-6 text-center text-slate-500"
                    >
                      No ledger entries recorded yet.
                    </td>
                  </tr>
                ) : (
                  data.entries.map((entry) => (
                    <tr key={entry.id}>
                      <td className="px-3 py-2.5 text-slate-300">
                        {formatDate(entry.entryDate)}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-slate-200">
                        {entry.referenceType}
                      </td>
                      <td className="px-3 py-2.5 text-slate-400">
                        {entry.description ?? '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right text-emerald-300">
                        {entry.debit > 0 ? formatCurrency(entry.debit) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right text-amber-300">
                        {entry.credit > 0 ? formatCurrency(entry.credit) : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
