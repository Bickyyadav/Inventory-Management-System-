import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdjustmentDirection } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { StockAdjustmentsService } from './stock-adjustments.service.js';

describe('StockAdjustmentsService', () => {
  let service: StockAdjustmentsService;

  const mockPrisma = {
    product: { findFirst: vi.fn() },
    stockBalance: { findUnique: vi.fn() },
    stockAdjustment: { findMany: vi.fn(), count: vi.fn() },
    $transaction: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StockAdjustmentsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<StockAdjustmentsService>(StockAdjustmentsService);
  });

  it('throws BadRequestException when decreasing below zero stock', async () => {
    mockPrisma.product.findFirst.mockResolvedValue({
      id: 'prod-1',
      openingStock: 5,
    });
    mockPrisma.stockBalance.findUnique.mockResolvedValue({
      productId: 'prod-1',
      quantity: 5,
    });

    await expect(
      service.create({
        productId: 'prod-1',
        direction: AdjustmentDirection.DECREASE,
        quantity: 10,
        reason: 'Damaged blocks',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
