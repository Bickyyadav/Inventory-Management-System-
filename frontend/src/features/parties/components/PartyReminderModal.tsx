'use client';

import { useState, type FormEvent } from 'react';
import { Modal } from '@/components/ui/Modal';
import { createPartyReminder } from '../services/parties.api';
import type { Party } from '../types/party.types';

interface PartyReminderModalProps {
  party: Party | null;
  onClose: () => void;
}

export function PartyReminderModal({ party, onClose }: PartyReminderModalProps) {
  const [title, setTitle] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!party || !title.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await createPartyReminder(party.id, {
        title: title.trim(),
        dueAt: dueAt || undefined,
        description: description.trim() || undefined,
      });
      setTitle('');
      setDueAt('');
      setDescription('');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to create reminder',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(party)}
      onClose={onClose}
      title={party ? `Set Reminder — ${party.name}` : 'Set Reminder'}
      subtitle="Schedule a payment follow-up reminder"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        ) : null}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Reminder Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Follow up on pending balance"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Due Date
          </label>
          <input
            type="date"
            value={dueAt}
            onChange={(e) => setDueAt(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Notes
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional reminder notes"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-amber-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-60"
          >
            {submitting ? 'Saving...' : 'Save Reminder'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
