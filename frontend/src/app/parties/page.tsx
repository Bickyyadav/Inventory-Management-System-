'use client';

import { Building2, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PartyTabContent } from '@/features/parties/components/PartyTabContent';

type PartyTab = 'SUPPLIER' | 'CUSTOMER';

export default function PartiesPage() {
  const [activeTab, setActiveTab] = useState<PartyTab>('SUPPLIER');

  return (
    <AppShell
      title="Parties"
      subtitle="Switch between Suppliers and Customers to manage balances, ledgers, and reminders"
    >
      <div className="mb-6 inline-flex rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab('SUPPLIER')}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
            activeTab === 'SUPPLIER'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          <Building2 className="h-4 w-4" />
          Supplier
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('CUSTOMER')}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
            activeTab === 'CUSTOMER'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          <UserCheck className="h-4 w-4" />
          Customer
        </button>
      </div>

      <PartyTabContent partyType={activeTab} />
    </AppShell>
  );
}
