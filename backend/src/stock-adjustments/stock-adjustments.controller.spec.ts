import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StockAdjustmentsController } from './stock-adjustments.controller.js';
import { StockAdjustmentsService } from './stock-adjustments.service.js';

describe('StockAdjustmentsController', () => {
  let controller: StockAdjustmentsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StockAdjustmentsController],
      providers: [
        {
          provide: StockAdjustmentsService,
          useValue: {
            findAll: vi.fn(),
            create: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<StockAdjustmentsController>(
      StockAdjustmentsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
