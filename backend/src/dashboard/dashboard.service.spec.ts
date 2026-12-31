import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BalanceType, PartyType } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DashboardService } from './dashboard.service.js';

describe('DashboardService', () => {
  let service: DashboardService;

  const mockPrisma = {
    party: { findMany: vi.fn() },
    account: { findMany: vi.fn() },
    sale: { aggregate: vi.fn(), findMany: vi.fn() },
    purchase: { aggregate: vi.fn(), findMany: vi.fn() },
    incomeExpense: { aggregate: vi.fn(), findMany: vi.fn() },
    product: { findMany: vi.fn() },
    stockBalance: { findMany: vi.fn() },
    payment: { findMany: vi.fn() },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
  });

  it('aggregates summary KPIs, low stock alerts, and chart buckets', async () => {
    mockPrisma.party.findMany.mockResolvedValue([
      {
        type: PartyType.CUSTOMER,
        openingBalance: 10000,
        balanceType: BalanceType.RECEIVABLE,
        ledgerEntries: [],
      },
      {
        type: PartyType.SUPPLIER,
        openingBalance: 4000,
        balanceType: BalanceType.PAYABLE,
        ledgerEntries: [],
      },
    ]);
    mockPrisma.account.findMany.mockResolvedValue([{ currentBalance: 25000 }]);
    mockPrisma.sale.aggregate.mockResolvedValue({ _sum: { total: 8500 } });
    mockPrisma.purchase.aggregate.mockResolvedValue({ _sum: { total: 3200 } });
    mockPrisma.incomeExpense.aggregate.mockResolvedValue({
      _sum: { amount: 1200 },
    });
    mockPrisma.product.findMany.mockResolvedValue([
      {
        id: 'prod1',
        sku: 'BLK-RED-01',
        name: 'Red Block 6-inch',
        category: 'RED_BLOCK',
        openingStock: 50,
        reorderLevel: 100,
        unit: { shortName: 'pcs' },
      },
    ]);
    mockPrisma.stockBalance.findMany.mockResolvedValue([
      { productId: 'prod1', quantity: 40 },
    ]);
    mockPrisma.sale.findMany.mockResolvedValue([]);
    mockPrisma.purchase.findMany.mockResolvedValue([]);
    mockPrisma.payment.findMany.mockResolvedValue([]);
    mockPrisma.incomeExpense.findMany.mockResolvedValue([]);

    const overview = await service.getOverview('month');

    expect(overview.summary).toEqual({
      toReceive: 10000,
      toGive: 4000,
      extraExpense: 1200,
      todayPurchase: 3200,
      todaySales: 8500,
      accountBalance: 25000,
    });
    expect(overview.lowStockAlerts).toHaveLength(1);
    expect(overview.lowStockAlerts[0].currentStock).toBe(40);
    expect(overview.salesPurchaseOverview).toHaveLength(6);
  });
});
