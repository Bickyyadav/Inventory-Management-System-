export type DashboardPeriod = 'day' | 'month' | 'year';

export interface DashboardSummary {
  toReceive: number;
  toGive: number;
  extraExpense: number;
  todayPurchase: number;
  todaySales: number;
  accountBalance: number;
}

export interface SalesPurchasePoint {
  label: string;
  sales: number;
  purchase: number;
}

export interface LowStockAlertItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  currentStock: number;
  reorderLevel: number;
}

export interface RecentTransactionItem {
  id: string;
  type: 'SALE' | 'PURCHASE' | 'PAYMENT_IN' | 'PAYMENT_OUT' | 'INCOME' | 'EXPENSE';
  reference: string;
  partyName: string;
  amount: number;
  date: string;
  status: string;
}

export interface DashboardOverview {
  summary: DashboardSummary;
  salesPurchaseOverview: SalesPurchasePoint[];
  lowStockAlerts: LowStockAlertItem[];
  recentTransactions: RecentTransactionItem[];
}
