import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProductCategory } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductsService } from './products.service.js';

describe('ProductsService', () => {
  let service: ProductsService;

  const mockPrisma = {
    product: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    stockBalance: {
      findMany: vi.fn(),
    },
    unit: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  it('computes total products, total value cost, and low stock count', async () => {
    mockPrisma.product.findMany.mockResolvedValue([
      {
        id: 'prod-1',
        sku: 'BLK-RED-0001',
        name: 'Red Block 6 inch',
        description: null,
        category: ProductCategory.RED_BLOCK,
        unit: { id: 'u1', name: 'Pieces', shortName: 'pcs' },
        purchasePrice: 40,
        salesPrice: 55,
        mrp: 60,
        openingStock: 100,
        reorderLevel: 50,
        trackStock: true,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'prod-2',
        sku: 'RAW-0001',
        name: 'OPC Cement',
        description: null,
        category: ProductCategory.RAW_MATERIAL,
        unit: { id: 'u2', name: 'Bags', shortName: 'bags' },
        purchasePrice: 700,
        salesPrice: 750,
        mrp: null,
        openingStock: 20,
        reorderLevel: 25,
        trackStock: true,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
    mockPrisma.stockBalance.findMany.mockResolvedValue([
      { productId: 'prod-1', quantity: 100 },
      { productId: 'prod-2', quantity: 20 },
    ]);

    const result = await service.findAll({});

    expect(result.summary.totalProducts).toBe(2);
    expect(result.summary.totalValueCost).toBe(18000);
    expect(result.summary.lowStockCount).toBe(1);
    expect(result.items[1].isLowStock).toBe(true);
  });
});
