export type ProductCategory =
  | 'RED_BLOCK'
  | 'WHITE_BLOCK'
  | 'RAW_MATERIAL'
  | 'OTHER';

export type AdjustmentDirection = 'INCREASE' | 'DECREASE';

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  category: ProductCategory;
  unit: string;
  unitName: string;
  purchasePrice: number;
  salesPrice: number;
  mrp: number | null;
  openingStock: number;
  currentStock: number;
  reorderLevel: number;
  stockValueCost: number;
  isLowStock: boolean;
  trackStock: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductsSummary {
  totalProducts: number;
  totalValueCost: number;
  lowStockCount: number;
}

export interface ProductsListResponse {
  summary: ProductsSummary;
  items: Product[];
}

export interface ProductPayload {
  name: string;
  sku?: string;
  description?: string;
  category: ProductCategory;
  unitName: string;
  purchasePrice: number;
  salesPrice: number;
  mrp?: number;
  openingStock: number;
  reorderLevel: number;
}

export interface StockAdjustmentPayload {
  productId: string;
  direction: AdjustmentDirection;
  quantity: number;
  reason: string;
  description?: string;
  adjustedBy?: string;
}

export interface StockAdjustmentLogItem {
  id: string;
  adjustmentNo: string;
  direction: AdjustmentDirection;
  reason: string;
  description: string | null;
  adjustmentDate: string;
  createdByName: string;
  productId: string | null;
  productName: string;
  productSku: string;
  unit: string;
  quantity: number;
}
