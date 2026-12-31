import { Module } from '@nestjs/common';
import { StockAdjustmentsController } from './stock-adjustments.controller.js';
import { StockAdjustmentsService } from './stock-adjustments.service.js';

@Module({
  controllers: [StockAdjustmentsController],
  providers: [StockAdjustmentsService]
})
export class StockAdjustmentsModule {}
