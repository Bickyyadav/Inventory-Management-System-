import { Test, TestingModule } from '@nestjs/testing';
import { FundTransfersController } from './fund-transfers.controller.js';

describe('FundTransfersController', () => {
  let controller: FundTransfersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FundTransfersController],
    }).compile();

    controller = module.get<FundTransfersController>(FundTransfersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
