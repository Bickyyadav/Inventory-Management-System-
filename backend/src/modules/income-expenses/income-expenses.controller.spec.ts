import { Test, TestingModule } from '@nestjs/testing';
import { IncomeExpensesController } from './income-expenses.controller.js';

describe('IncomeExpensesController', () => {
  let controller: IncomeExpensesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [IncomeExpensesController],
    }).compile();

    controller = module.get<IncomeExpensesController>(IncomeExpensesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
