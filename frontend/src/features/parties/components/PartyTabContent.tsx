'use client';

import {
  Bell,
  BookOpen,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { KpiCard } from '@/components/ui/KpiCard';
import { Select } from '@/components/ui/Select';
import { formatCurrency } from '@/lib/format';
import { useParties } from '../hooks/useParties';
import type {
  Party,
  PartyStatusFilter,
  PartyType,
} from '../types/party.types';
import { PartyFormModal } from './PartyFormModal';
import { PartyLedgerModal } from './PartyLedgerModal';
import { PartyReminderModal } from './PartyReminderModal';

interface PartyTabContentProps {
  partyType: Extract<PartyType, 'SUPPLIER' | 'CUSTOMER'>;
}

export function PartyTabContent({ partyType }: PartyTabContentProps) {
  const isSupplier = partyType === 'SUPPLIER';
  const label = isSupplier ? 'Supplier' : 'Customer';

  const {
    items,
    summary,
    loading,
    error,
    search,
    setSearch,
    status,
    setStatus,
    createParty,
    updateParty,
    deleteParty,
  } = useParties(partyType);

  const [formOpen, setFormOpen] = useState(false);
  const [editingParty, setEditingParty] = useState<Party | null>(null);
  const [ledgerParty, setLedgerParty] = useState<Party | null>(null);
  const [reminderParty, setReminderParty] = useState<Party | null>(null);

  const handleOpenCreate = () => {
    setEditingParty(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (party: Party) => {
    setEditingParty(party);
    setFormOpen(true);
  };

  const handleDelete = async (party: Party) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${party.name}?`,
    );
    if (!confirmed) return;
    await deleteParty(party.id);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">
            {label}s Directory
          </h2>
          <p className="text-xs text-slate-400">
            Manage {label.toLowerCase()} contacts, opening balances, and ledgers
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-[0_0_24px_rgba(245,158,11,0.28)] transition-all hover:bg-amber-400"
        >
          <Plus className="h-4 w-4" />
          Add {label}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label={`Total ${label}`}
          value={summary.totalCount}
          icon={<Users className="h-4 w-4 text-slate-300" />}
        />
        <KpiCard
          label={isSupplier ? 'To Give Balance' : 'Total to Receive'}
          value={formatCurrency(
            isSupplier ? summary.totalToGive : summary.totalToReceive,
          )}
          accent={isSupplier ? 'amber' : 'emerald'}
          icon={<Wallet className="h-4 w-4 text-amber-300" />}
        />
        <KpiCard
          label={`No. of Pending ${label}`}
          value={summary.pendingCount}
          accent="sky"
          icon={<Clock className="h-4 w-4 text-sky-300" />}
        />
      </div>

      <div className="relative z-20 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${label.toLowerCase()} by name, phone, email, or PAN...`}
            className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pr-4 pl-10 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/70 focus:outline-none"
          />
        </div>

        <Select<PartyStatusFilter>
          value={status}
          onChange={setStatus}
          ariaLabel="Filter by status"
          className="sm:w-48"
          options={[
            { value: 'all', label: 'All Status' },
            { value: 'active', label: 'Active' },
            { value: 'pending', label: 'Pending Balance' },
            { value: 'inactive', label: 'Inactive' },
          ]}
        />
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/8 bg-black/30 text-[11px] tracking-wider text-zinc-400 uppercase">
                <th className="px-4 py-3.5 font-medium">Name</th>
                <th className="px-4 py-3.5 font-medium">Contact Detail</th>
                <th className="px-4 py-3.5 text-right font-medium">
                  Opening Balance
                </th>
                <th className="px-4 py-3.5 text-right font-medium">
                  {isSupplier ? 'To Give' : 'To Receive'}
                </th>
                <th className="px-4 py-3.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-sm text-slate-400"
                  >
                    Loading {label.toLowerCase()}s...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    No {label.toLowerCase()}s found. Click &ldquo;Add {label}
                    &rdquo; to create one.
                  </td>
                </tr>
              ) : (
                items.map((party) => (
                  <tr key={party.id} className="hover:bg-slate-800/30">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-100">{party.name}</p>
                      <p className="text-xs text-slate-400">
                        {party.code ?? '—'}
                        {party.panNumber ? ` • PAN: ${party.panNumber}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-200">{party.phone ?? '—'}</p>
                      <p className="text-xs text-slate-400">
                        {[party.address, party.email]
                          .filter(Boolean)
                          .join(' • ') || '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-200">
                      {formatCurrency(party.openingBalance)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold">
                      <span
                        className={
                          isSupplier ? 'text-amber-300' : 'text-emerald-300'
                        }
                      >
                        {formatCurrency(
                          isSupplier ? party.toGive : party.toReceive,
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setLedgerParty(party)}
                          title="Ledger"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          Ledger
                        </button>
                        <button
                          type="button"
                          onClick={() => setReminderParty(party)}
                          title="Reminder"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                        >
                          <Bell className="h-3.5 w-3.5" />
                          Reminder
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(party)}
                          title="Edit"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(party)}
                          title="Delete"
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1.5 text-xs text-rose-300 hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <PartyFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        partyType={partyType}
        initialParty={editingParty}
        onSubmit={async (payload) => {
          if (editingParty) {
            await updateParty(editingParty.id, payload);
          } else {
            await createParty(payload);
          }
        }}
      />

      <PartyLedgerModal
        party={ledgerParty}
        onClose={() => setLedgerParty(null)}
      />

      <PartyReminderModal
        party={reminderParty}
        onClose={() => setReminderParty(null)}
      />
    </div>
  );
}
