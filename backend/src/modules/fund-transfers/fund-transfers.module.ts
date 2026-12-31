import { Module } from '@nestjs/common';
import { FundTransfersController } from './fund-transfers.controller.js';
import { FundTransfersService } from './fund-transfers.service.js';

@Module({
  controllers: [FundTransfersController],
  providers: [FundTransfersService]
})
export class FundTransfersModule {}
