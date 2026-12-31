'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Modal } from '@/components/ui/Modal';
import type {
  BalanceType,
  Party,
  PartyPayload,
  PartyType,
} from '../types/party.types';

interface PartyFormModalProps {
  open: boolean;
  onClose: () => void;
  partyType: Extract<PartyType, 'SUPPLIER' | 'CUSTOMER'>;
  initialParty?: Party | null;
  onSubmit: (payload: PartyPayload) => Promise<void>;
}

export function PartyFormModal({
  open,
  onClose,
  partyType,
  initialParty,
  onSubmit,
}: PartyFormModalProps) {
  const isEdit = Boolean(initialParty);
  const label = partyType === 'SUPPLIER' ? 'Supplier' : 'Customer';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [openingBalance, setOpeningBalance] = useState('0');
  const [balanceType, setBalanceType] = useState<BalanceType>(
    partyType === 'SUPPLIER' ? 'PAYABLE' : 'RECEIVABLE',
  );
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialParty) {
      setName(initialParty.name);
      setPhone(initialParty.phone ?? '');
      setPanNumber(initialParty.panNumber ?? '');
      setAddress(initialParty.address ?? '');
      setEmail(initialParty.email ?? '');
      setOpeningBalance(String(initialParty.openingBalance ?? 0));
      setBalanceType(
        initialParty.balanceType ??
          (partyType === 'SUPPLIER' ? 'PAYABLE' : 'RECEIVABLE'),
      );
    } else {
      setName('');
      setPhone('');
      setPanNumber('');
      setAddress('');
      setEmail('');
      setOpeningBalance('0');
      setBalanceType(partyType === 'SUPPLIER' ? 'PAYABLE' : 'RECEIVABLE');
    }
    setFormError(null);
  }, [open, initialParty, partyType]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setFormError('Name, Phone Number, and Address are required.');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await onSubmit({
        type: partyType,
        name: name.trim(),
        phone: phone.trim(),
        panNumber: panNumber.trim() || undefined,
        address: address.trim(),
        email: email.trim() || undefined,
        openingBalance: Number(openingBalance) || 0,
        balanceType,
      });
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : `Failed to save ${label.toLowerCase()}`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `Edit ${label}` : `Add ${label}`}
      subtitle={`Enter ${label.toLowerCase()} contact and opening balance details`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
            {formError}
          </div>
        ) : null}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            {isEdit ? `${label} Name *` : `New ${label} Name *`}
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={`Enter ${label.toLowerCase()} name`}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Phone Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 98XXXXXXXX"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              PAN / VAT Number
            </label>
            <input
              type="text"
              value={panNumber}
              onChange={(e) => setPanNumber(e.target.value)}
              placeholder="Optional PAN / VAT"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Address *
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="City / Street address"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Opening Balance (Rs.)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={openingBalance}
              onChange={(e) => setOpeningBalance(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Balance Type
            </label>
            <select
              value={balanceType}
              onChange={(e) => setBalanceType(e.target.value as BalanceType)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            >
              <option value="RECEIVABLE">Receive (rec)</option>
              <option value="PAYABLE">Give (give)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-amber-500 px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-60"
          >
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
