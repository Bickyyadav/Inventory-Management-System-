import { Module } from '@nestjs/common';
import { SalesReturnsController } from './sales-returns.controller.js';
import { SalesReturnsService } from './sales-returns.service.js';

@Module({
  controllers: [SalesReturnsController],
  providers: [SalesReturnsService]
})
export class SalesReturnsModule {}
