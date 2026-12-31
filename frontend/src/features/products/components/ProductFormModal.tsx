'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import type {
  Product,
  ProductCategory,
  ProductPayload,
} from '../types/product.types';

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  initialProduct?: Product | null;
  onSubmit: (payload: ProductPayload) => Promise<void>;
}

const categoryOptions: { value: ProductCategory; label: string }[] = [
  { value: 'RED_BLOCK', label: 'Red Block' },
  { value: 'WHITE_BLOCK', label: 'White Block' },
  { value: 'RAW_MATERIAL', label: 'Raw Material' },
  { value: 'OTHER', label: 'Other' },
];

const unitOptions = ['pcs', 'bags', 'unit', 'kg', 'ton', 'cft'];

export function ProductFormModal({
  open,
  onClose,
  initialProduct,
  onSubmit,
}: ProductFormModalProps) {
  const isEdit = Boolean(initialProduct);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState<ProductCategory>('RED_BLOCK');
  const [unitName, setUnitName] = useState('pcs');
  const [purchasePrice, setPurchasePrice] = useState('0');
  const [salesPrice, setSalesPrice] = useState('0');
  const [mrp, setMrp] = useState('');
  const [openingStock, setOpeningStock] = useState('0');
  const [reorderLevel, setReorderLevel] = useState('0');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialProduct) {
      setName(initialProduct.name);
      setSku(initialProduct.sku);
      setCategory(initialProduct.category);
      setUnitName(initialProduct.unit || 'pcs');
      setPurchasePrice(String(initialProduct.purchasePrice));
      setSalesPrice(String(initialProduct.salesPrice));
      setMrp(initialProduct.mrp !== null ? String(initialProduct.mrp) : '');
      setOpeningStock(String(initialProduct.openingStock));
      setReorderLevel(String(initialProduct.reorderLevel));
    } else {
      setName('');
      setSku('');
      setCategory('RED_BLOCK');
      setUnitName('pcs');
      setPurchasePrice('0');
      setSalesPrice('0');
      setMrp('');
      setOpeningStock('0');
      setReorderLevel('0');
    }
    setFormError(null);
  }, [open, initialProduct]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Product Name is required.');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await onSubmit({
        name: name.trim(),
        sku: sku.trim() || undefined,
        category,
        unitName,
        purchasePrice: Number(purchasePrice) || 0,
        salesPrice: Number(salesPrice) || 0,
        mrp: mrp.trim() ? Number(mrp) : undefined,
        openingStock: Number(openingStock) || 0,
        reorderLevel: Number(reorderLevel) || 0,
      });
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save product',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Product' : 'Add Product'}
      subtitle="Configure block or material pricing, unit, and low-stock threshold"
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
            {formError}
          </div>
        ) : null}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Product Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Red Block 6 inch"
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/70 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Unique Id (SKU)
            </label>
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="Auto-generated if empty"
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/70 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Category Option
            </label>
            <Select<ProductCategory>
              value={category}
              onChange={setCategory}
              ariaLabel="Category Option"
              options={categoryOptions}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Unit Option
            </label>
            <Select
              value={unitName}
              onChange={setUnitName}
              ariaLabel="Unit Option"
              options={unitOptions.map((unit) => ({ value: unit, label: unit }))}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Purchase Price (Rs.)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-amber-500/70 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Sales Price (Rs.)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={salesPrice}
              onChange={(e) => setSalesPrice(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-amber-500/70 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              MRP (Rs.)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={mrp}
              onChange={(e) => setMrp(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/70 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Opening Stock
            </label>
            <input
              type="number"
              min="0"
              step="0.001"
              value={openingStock}
              onChange={(e) => setOpeningStock(e.target.value)}
              disabled={isEdit}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-amber-500/70 focus:outline-none disabled:opacity-50"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              No. Low Stock (Reorder Level)
            </label>
            <input
              type="number"
              min="0"
              step="0.001"
              value={reorderLevel}
              onChange={(e) => setReorderLevel(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-amber-500/70 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-white/8 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.06]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-amber-500 px-5 py-2 text-sm font-semibold text-zinc-950 shadow-[0_0_20px_rgba(245,158,11,0.25)] transition-all hover:bg-amber-400 disabled:opacity-60"
          >
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
