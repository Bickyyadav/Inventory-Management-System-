import { Body, Controller, Get, Post } from '@nestjs/common';
import { CreateStockAdjustmentDto } from './dto/create-stock-adjustment.dto.js';
import { StockAdjustmentsService } from './stock-adjustments.service.js';

@Controller('stock-adjustments')
export class StockAdjustmentsController {
  constructor(
    private readonly stockAdjustmentsService: StockAdjustmentsService,
  ) {}

  @Get()
  findAll() {
    return this.stockAdjustmentsService.findAll();
  }

  @Post()
  create(@Body() dto: CreateStockAdjustmentDto) {
    return this.stockAdjustmentsService.create(dto);
  }
}
