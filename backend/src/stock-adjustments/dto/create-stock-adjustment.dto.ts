import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { AdjustmentDirection } from '../../generated/prisma/enums.js';

export class CreateStockAdjustmentDto {
  @IsString()
  @IsNotEmpty()
  productId: string;

  @IsEnum(AdjustmentDirection)
  direction: AdjustmentDirection;

  @Type(() => Number)
  @IsNumber()
  @Min(0.001)
  quantity: number;

  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  adjustedBy?: string;
}
