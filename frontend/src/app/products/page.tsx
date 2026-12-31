'use client';

import {
  AlertTriangle,
  Boxes,
  History,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { KpiCard } from '@/components/ui/KpiCard';
import { Select } from '@/components/ui/Select';
import { AdjustmentLogModal } from '@/features/products/components/AdjustmentLogModal';
import { ProductAdjustmentModal } from '@/features/products/components/ProductAdjustmentModal';
import { ProductFormModal } from '@/features/products/components/ProductFormModal';
import { useProducts } from '@/features/products/hooks/useProducts';
import type {
  Product,
  ProductCategory,
} from '@/features/products/types/product.types';
import { formatCurrency } from '@/lib/format';

const categoryLabels: Record<ProductCategory, string> = {
  RED_BLOCK: 'Red Block',
  WHITE_BLOCK: 'White Block',
  RAW_MATERIAL: 'Raw Material',
  OTHER: 'Other',
};

export default function ProductsPage() {
  const {
    items,
    summary,
    loading,
    error,
    search,
    setSearch,
    category,
    setCategory,
    lowStockOnly,
    setLowStockOnly,
    createProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
  } = useProducts();

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);
  const [logOpen, setLogOpen] = useState(false);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${product.name}?`,
    );
    if (!confirmed) return;
    await deleteProduct(product.id);
  };

  return (
    <AppShell
      eyebrow="Inventory Catalog"
      title="Product Mapping"
      actions={
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setLogOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/[0.08]"
          >
            <History className="h-3.5 w-3.5" />
            Adjustment Log
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 shadow-[0_0_24px_rgba(245,158,11,0.28)] transition-all hover:bg-amber-400"
          >
            <Plus className="h-4 w-4" />
            Add New Product
          </button>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Total No. of Product"
          value={summary.totalProducts}
          icon={<Boxes className="h-4 w-4 text-zinc-300" />}
        />
        <KpiCard
          label="Product Value Cost"
          value={formatCurrency(summary.totalValueCost)}
          accent="amber"
          icon={<Wallet className="h-4 w-4 text-amber-300" />}
        />
        <KpiCard
          label="Low Stock Items"
          value={summary.lowStockCount}
          accent={summary.lowStockCount > 0 ? 'rose' : 'emerald'}
          icon={<AlertTriangle className="h-4 w-4 text-rose-300" />}
        />
      </div>

      <div className="relative z-20 mt-6 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 backdrop-blur-sm md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product by name or Unique ID (SKU)..."
            className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pr-4 pl-10 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/70 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Select<ProductCategory | 'ALL'>
            value={category}
            onChange={setCategory}
            ariaLabel="Filter by category"
            className="w-44"
            options={[
              { value: 'ALL', label: 'All Categories' },
              { value: 'RED_BLOCK', label: 'Red Block' },
              { value: 'WHITE_BLOCK', label: 'White Block' },
              { value: 'RAW_MATERIAL', label: 'Raw Material' },
              { value: 'OTHER', label: 'Other' },
            ]}
          />

          <button
            type="button"
            onClick={() => setLowStockOnly((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-all ${lowStockOnly
                ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                : 'border-white/10 bg-black/40 text-zinc-300 hover:border-white/20'
              }`}
          >
            <AlertTriangle className="h-4 w-4" />
            Low Stock
          </button>
        </div>
      </div>

      {error ? (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/8 bg-black/30 text-[11px] tracking-wider text-zinc-400 uppercase">
                <th className="px-4 py-3.5 font-medium">Name</th>
                <th className="px-4 py-3.5 font-medium">Category</th>
                <th className="px-4 py-3.5 text-right font-medium">Purchase</th>
                <th className="px-4 py-3.5 text-right font-medium">Sales</th>
                <th className="px-4 py-3.5 text-right font-medium">MRP</th>
                <th className="px-4 py-3.5 text-right font-medium">No. Stock</th>
                <th className="px-4 py-3.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-sm text-zinc-400"
                  >
                    Loading products...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-sm text-zinc-500"
                  >
                    No products found. Click &ldquo;Add New Product&rdquo; to
                    create one.
                  </td>
                </tr>
              ) : (
                items.map((product) => (
                  <tr
                    key={product.id}
                    className="transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-white">{product.name}</p>
                      <p className="font-mono text-xs text-zinc-400">
                        {product.sku}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs text-zinc-300">
                        {categoryLabels[product.category]}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right text-zinc-200 tabular-nums">
                      {formatCurrency(product.purchasePrice)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-zinc-200 tabular-nums">
                      {formatCurrency(product.salesPrice)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-zinc-400 tabular-nums">
                      {product.mrp !== null
                        ? formatCurrency(product.mrp)
                        : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${product.isLowStock
                            ? 'text-rose-300'
                            : 'text-emerald-300'
                          }`}
                      >
                        {product.currentStock} {product.unit}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setAdjustingProduct(product)}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          Adjust
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(product)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.06]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(product)}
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

      <ProductFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initialProduct={editingProduct}
        onSubmit={async (payload) => {
          if (editingProduct) {
            await updateProduct(editingProduct.id, payload);
          } else {
            await createProduct(payload);
          }
        }}
      />

      <ProductAdjustmentModal
        product={adjustingProduct}
        onClose={() => setAdjustingProduct(null)}
        onSubmit={adjustStock}
      />

      <AdjustmentLogModal
        open={logOpen}
        onClose={() => setLogOpen(false)}
        products={items}
      />
    </AppShell>
  );
}
