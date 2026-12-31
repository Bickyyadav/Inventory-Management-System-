'use client';

import { Calendar, Package, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { formatCurrency, formatDate } from '@/lib/format';
import { fetchStockAdjustments } from '../services/products.api';
import type {
  Product,
  StockAdjustmentLogItem,
} from '../types/product.types';

interface AdjustmentLogModalProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
}

export function AdjustmentLogModal({
  open,
  onClose,
  products,
}: AdjustmentLogModalProps) {
  const [logs, setLogs] = useState<StockAdjustmentLogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedProductId, setSelectedProductId] = useState<string>('ALL');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    fetchStockAdjustments()
      .then((data) => {
        setLogs(data);
        setSelectedLogId(data[0]?.id ?? null);
      })
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : 'Failed to load adjustment log',
        ),
      )
      .finally(() => setLoading(false));
  }, [open]);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (selectedProductId !== 'ALL' && log.productId !== selectedProductId) {
        return false;
      }
      if (selectedDate) {
        const logDate = new Date(log.adjustmentDate)
          .toISOString()
          .slice(0, 10);
        if (logDate !== selectedDate) return false;
      }
      return true;
    });
  }, [logs, selectedProductId, selectedDate]);

  useEffect(() => {
    if (
      filteredLogs.length > 0 &&
      !filteredLogs.some((l) => l.id === selectedLogId)
    ) {
      setSelectedLogId(filteredLogs[0].id);
    } else if (filteredLogs.length === 0) {
      setSelectedLogId(null);
    }
  }, [filteredLogs, selectedLogId]);

  const selectedLog = useMemo(
    () => filteredLogs.find((l) => l.id === selectedLogId) ?? null,
    [filteredLogs, selectedLogId],
  );

  const selectedProduct = useMemo(() => {
    const targetId =
      selectedLog?.productId ??
      (selectedProductId !== 'ALL' ? selectedProductId : null);
    if (!targetId) return null;
    return products.find((p) => p.id === targetId) ?? null;
  }, [products, selectedLog, selectedProductId]);

  const totals = useMemo(() => {
    let added = 0;
    let reduced = 0;
    for (const log of filteredLogs) {
      if (log.direction === 'INCREASE') added += log.quantity;
      else reduced += log.quantity;
    }
    return { count: filteredLogs.length, added, reduced };
  }, [filteredLogs]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Adjustment Log"
      subtitle="Filter by item or date, and select any entry to inspect full details"
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-4">
        {/* Item & Date Filter Controls */}
        <div className="grid gap-3 rounded-xl border border-white/10 bg-black/30 p-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
              <Package className="h-3.5 w-3.5 text-amber-400" />
              Select Item
            </label>
            <Select
              value={selectedProductId}
              onChange={setSelectedProductId}
              ariaLabel="Select Item"
              options={[
                { value: 'ALL', label: `All Items (${products.length})` },
                ...products.map((product) => ({
                  value: product.id,
                  label: `${product.name} (${product.sku})`,
                })),
              ]}
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
              <Calendar className="h-3.5 w-3.5 text-amber-400" />
              Filter by Date
            </label>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#080b11] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500/70 focus:outline-none"
              />
              {selectedDate ? (
                <button
                  type="button"
                  onClick={() => setSelectedDate('')}
                  title="Clear date filter"
                  className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl border border-white/8 bg-white/[0.02] px-3.5 py-2.5">
            <span className="text-zinc-400">Entries</span>
            <p className="mt-0.5 text-base font-semibold text-white tabular-nums">
              {totals.count}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/15 px-3.5 py-2.5">
            <span className="text-emerald-300/80">Total Added</span>
            <p className="mt-0.5 text-base font-semibold text-emerald-300 tabular-nums">
              +{totals.added}
            </p>
          </div>
          <div className="rounded-xl border border-rose-500/20 bg-rose-950/15 px-3.5 py-2.5">
            <span className="text-rose-300/80">Total Reduced</span>
            <p className="mt-0.5 text-base font-semibold text-rose-300 tabular-nums">
              -{totals.reduced}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="py-6 text-center text-sm text-zinc-400">
            Loading adjustment history...
          </p>
        ) : error ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-sm text-rose-200">
            {error}
          </div>
        ) : (
          <div className="max-h-60 overflow-y-auto rounded-xl border border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-[#0b0f17] text-zinc-400 uppercase">
                <tr className="border-b border-white/8">
                  <th className="px-3 py-2.5">Ref</th>
                  <th className="px-3 py-2.5">Product</th>
                  <th className="px-3 py-2.5">Type</th>
                  <th className="px-3 py-2.5 text-right">Qty</th>
                  <th className="px-3 py-2.5">Reason</th>
                  <th className="px-3 py-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-3 py-6 text-center text-zinc-500"
                    >
                      No stock adjustments match the selected item or date.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => {
                    const isSelected = log.id === selectedLogId;
                    return (
                      <tr
                        key={log.id}
                        onClick={() => setSelectedLogId(log.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-amber-500/12'
                            : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <td className="px-3 py-2.5 font-mono text-zinc-200">
                          {log.adjustmentNo}
                        </td>
                        <td className="px-3 py-2.5">
                          <p className="font-medium text-zinc-100">
                            {log.productName}
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            {log.productSku}
                          </p>
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                              log.direction === 'INCREASE'
                                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                                : 'border-rose-500/30 bg-rose-500/15 text-rose-300'
                            }`}
                          >
                            {log.direction === 'INCREASE' ? '+ Add' : '- Reduce'}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold text-zinc-100 tabular-nums">
                          {log.quantity} {log.unit}
                        </td>
                        <td className="px-3 py-2.5 text-zinc-300">
                          {log.reason}
                        </td>
                        <td className="px-3 py-2.5 text-zinc-400">
                          {formatDate(log.adjustmentDate)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Selected Item & Adjustment Details Box */}
        {selectedLog || selectedProduct ? (
          <div className="rounded-xl border border-amber-500/25 bg-amber-950/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-2.5">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-amber-400 uppercase">
                  Selected Item Details
                </p>
                <p className="text-sm font-semibold text-white">
                  {selectedProduct?.name ?? selectedLog?.productName}{' '}
                  <span className="font-mono text-xs text-zinc-400">
                    ({selectedProduct?.sku ?? selectedLog?.productSku})
                  </span>
                </p>
              </div>
              {selectedLog ? (
                <span className="rounded-lg border border-white/10 bg-black/40 px-2.5 py-1 font-mono text-xs text-zinc-200">
                  {selectedLog.adjustmentNo} &bull;{' '}
                  {new Date(selectedLog.adjustmentDate).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              ) : null}
            </div>

            <div className="mt-3 grid gap-3 text-xs sm:grid-cols-4">
              <div>
                <p className="text-zinc-400">Current Stock</p>
                <p className="mt-0.5 font-semibold text-emerald-300 tabular-nums">
                  {selectedProduct
                    ? `${selectedProduct.currentStock} ${selectedProduct.unit}`
                    : '—'}
                </p>
              </div>
              <div>
                <p className="text-zinc-400">Purchase / Sales</p>
                <p className="mt-0.5 font-medium text-zinc-200 tabular-nums">
                  {selectedProduct
                    ? `${formatCurrency(selectedProduct.purchasePrice)} / ${formatCurrency(selectedProduct.salesPrice)}`
                    : '—'}
                </p>
              </div>
              <div>
                <p className="text-zinc-400">Adjusted Qty</p>
                <p className="mt-0.5 font-semibold text-white tabular-nums">
                  {selectedLog
                    ? `${selectedLog.direction === 'INCREASE' ? '+' : '-'}${selectedLog.quantity} ${selectedLog.unit}`
                    : '—'}
                </p>
              </div>
              <div>
                <p className="text-zinc-400">Reason / Notes</p>
                <p className="mt-0.5 text-zinc-200">
                  {selectedLog
                    ? [selectedLog.reason, selectedLog.description]
                        .filter(Boolean)
                        .join(' — ')
                    : '—'}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
