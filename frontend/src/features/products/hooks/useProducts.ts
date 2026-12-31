'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  createProduct,
  createStockAdjustment,
  deleteProduct,
  fetchProducts,
  updateProduct,
} from '../services/products.api';
import type {
  Product,
  ProductCategory,
  ProductPayload,
  ProductsSummary,
  StockAdjustmentPayload,
} from '../types/product.types';

const emptySummary: ProductsSummary = {
  totalProducts: 0,
  totalValueCost: 0,
  lowStockCount: 0,
};

export function useProducts() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ProductCategory | 'ALL'>('ALL');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [items, setItems] = useState<Product[]>([]);
  const [summary, setSummary] = useState<ProductsSummary>(emptySummary);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchProducts({
        search,
        category,
        lowStock: lowStockOnly,
      });
      setItems(response.items);
      setSummary(response.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [search, category, lowStockOnly]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 200);
    return () => clearTimeout(timer);
  }, [load]);

  const handleCreate = async (payload: ProductPayload) => {
    await createProduct(payload);
    await load();
  };

  const handleUpdate = async (id: string, payload: Partial<ProductPayload>) => {
    await updateProduct(id, payload);
    await load();
  };

  const handleDelete = async (id: string) => {
    await deleteProduct(id);
    await load();
  };

  const handleAdjust = async (payload: StockAdjustmentPayload) => {
    await createStockAdjustment(payload);
    await load();
  };

  return {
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
    reload: load,
    createProduct: handleCreate,
    updateProduct: handleUpdate,
    deleteProduct: handleDelete,
    adjustStock: handleAdjust,
  };
}
