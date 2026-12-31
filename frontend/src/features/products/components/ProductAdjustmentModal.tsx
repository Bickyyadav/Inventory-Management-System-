'use client';

import { Minus, Plus } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Modal } from '@/components/ui/Modal';
import type {
  AdjustmentDirection,
  Product,
  StockAdjustmentPayload,
} from '../types/product.types';

interface ProductAdjustmentModalProps {
  product: Product | null;
  onClose: () => void;
  onSubmit: (payload: StockAdjustmentPayload) => Promise<void>;
}

export function ProductAdjustmentModal({
  product,
  onClose,
  onSubmit,
}: ProductAdjustmentModalProps) {
  const [direction, setDirection] = useState<AdjustmentDirection>('INCREASE');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [adjustedBy, setAdjustedBy] = useState('Admin');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;
    setDirection('INCREASE');
    setQuantity('');
    setReason('');
    setDescription('');
    setAdjustedBy('Admin');
    setError(null);
  }, [product]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!product) return;

    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      setError('Quantity must be greater than 0.');
      return;
    }
    if (!reason.trim()) {
      setError('Reason is required.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        productId: product.id,
        direction,
        quantity: qty,
        reason: reason.trim(),
        description: description.trim() || undefined,
        adjustedBy: adjustedBy.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to adjust product stock',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title="Product Adjustment"
      subtitle={
        product
          ? `${product.name} (${product.sku}) — Current stock: ${product.currentStock} ${product.unit}`
          : undefined
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setDirection('INCREASE')}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
              direction === 'INCREASE'
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.12)]'
                : 'border-white/10 bg-black/30 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Plus className="h-4 w-4" />
            + Add Product
          </button>

          <button
            type="button"
            onClick={() => setDirection('DECREASE')}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
              direction === 'DECREASE'
                ? 'border-rose-400/50 bg-rose-500/15 text-rose-300 shadow-[0_0_20px_rgba(244,63,94,0.12)]'
                : 'border-white/10 bg-black/30 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Minus className="h-4 w-4" />
            - Reduce Product
          </button>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Quantity ({product?.unit ?? 'pcs'}) *
          </label>
          <input
            type="number"
            required
            min="0.001"
            step="0.001"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Enter quantity to adjust"
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/70 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Reason *
          </label>
          <input
            type="text"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Damaged blocks, physical stock recount, production batch"
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/70 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Description
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional adjustment notes"
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/70 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            By (Admin / Manager)
          </label>
          <select
            value={adjustedBy}
            onChange={(e) => setAdjustedBy(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-amber-500/70 focus:outline-none"
          >
            <option value="Admin">Admin</option>
            <option value="Manager">Manager</option>
          </select>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-white/8 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/[0.06]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-amber-500 px-5 py-2 text-sm font-semibold text-zinc-950 shadow-[0_0_20px_rgba(245,158,11,0.25)] hover:bg-amber-400 disabled:opacity-60"
          >
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
