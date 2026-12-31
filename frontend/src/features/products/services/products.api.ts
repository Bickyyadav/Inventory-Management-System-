import { apiRequest } from '@/lib/api-client';
import type {
  Product,
  ProductCategory,
  ProductPayload,
  ProductsListResponse,
  StockAdjustmentLogItem,
  StockAdjustmentPayload,
} from '../types/product.types';

export function fetchProducts(params: {
  search?: string;
  category?: ProductCategory | 'ALL';
  lowStock?: boolean;
}): Promise<ProductsListResponse> {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.category && params.category !== 'ALL') {
    query.set('category', params.category);
  }
  if (params.lowStock) query.set('lowStock', 'true');
  const qs = query.toString();
  return apiRequest<ProductsListResponse>(`/products${qs ? `?${qs}` : ''}`);
}

export function createProduct(payload: ProductPayload): Promise<Product> {
  return apiRequest<Product>('/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateProduct(
  id: string,
  payload: Partial<ProductPayload>,
): Promise<Product> {
  return apiRequest<Product>(`/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteProduct(id: string): Promise<{ deleted: boolean; id: string }> {
  return apiRequest<{ deleted: boolean; id: string }>(`/products/${id}`, {
    method: 'DELETE',
  });
}

export function createStockAdjustment(
  payload: StockAdjustmentPayload,
): Promise<unknown> {
  return apiRequest('/stock-adjustments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchStockAdjustments(): Promise<StockAdjustmentLogItem[]> {
  return apiRequest<StockAdjustmentLogItem[]>('/stock-adjustments');
}
