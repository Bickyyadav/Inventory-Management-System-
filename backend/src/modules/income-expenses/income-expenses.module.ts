import { Module } from '@nestjs/common';
import { IncomeExpensesController } from './income-expenses.controller.js';
import { IncomeExpensesService } from './income-expenses.service.js';

@Module({
  controllers: [IncomeExpensesController],
  providers: [IncomeExpensesService]
})
export class IncomeExpensesModule {}
