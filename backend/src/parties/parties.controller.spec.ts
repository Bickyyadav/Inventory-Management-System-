import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PartiesController } from './parties.controller.js';
import { PartiesService } from './parties.service.js';

describe('PartiesController', () => {
  let controller: PartiesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PartiesController],
      providers: [
        {
          provide: PartiesService,
          useValue: {
            findAll: vi.fn(),
            create: vi.fn(),
            findOne: vi.fn(),
            update: vi.fn(),
            remove: vi.fn(),
            getLedger: vi.fn(),
            createReminder: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<PartiesController>(PartiesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
