import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BalanceType, PartyType } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { PartiesService } from './parties.service.js';

describe('PartiesService', () => {
  let service: PartiesService;

  const mockPrisma = {
    party: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
    },
    reminder: {
      create: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PartiesService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<PartiesService>(PartiesService);
  });

  it('creates a supplier with generated SUP code and PAYABLE default balanceType', async () => {
    mockPrisma.party.count.mockResolvedValue(2);
    mockPrisma.party.create.mockImplementation(({ data }) =>
      Promise.resolve({ id: 'p1', ...data }),
    );

    const created = await service.create({
      type: PartyType.SUPPLIER,
      name: 'Himal Cement Traders',
      phone: '9800000001',
      address: 'Kathmandu',
      openingBalance: 15000,
    });

    expect(created.code).toBe('SUP-0003');
    expect(created.balanceType).toBe(BalanceType.PAYABLE);
    expect(created.name).toBe('Himal Cement Traders');
  });

  it('computes summary totals and pending counts for suppliers', async () => {
    mockPrisma.party.findMany.mockResolvedValue([
      {
        id: 'p1',
        code: 'SUP-0001',
        type: PartyType.SUPPLIER,
        name: 'Supplier A',
        phone: '9800000001',
        alternatePhone: null,
        email: null,
        address: 'Lalitpur',
        panNumber: '123456789',
        openingBalance: 5000,
        balanceType: BalanceType.PAYABLE,
        notes: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        ledgerEntries: [{ debit: 1000, credit: 2000 }],
      },
      {
        id: 'p2',
        code: 'SUP-0002',
        type: PartyType.SUPPLIER,
        name: 'Supplier B',
        phone: '9800000002',
        alternatePhone: null,
        email: null,
        address: 'Bhaktapur',
        panNumber: null,
        openingBalance: 0,
        balanceType: BalanceType.PAYABLE,
        notes: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        ledgerEntries: [],
      },
    ]);

    const result = await service.findAll({ type: PartyType.SUPPLIER });

    expect(result.summary.totalCount).toBe(2);
    expect(result.summary.totalToGive).toBe(6000);
    expect(result.summary.pendingCount).toBe(1);
    expect(result.items[0].toGive).toBe(6000);
  });
});
