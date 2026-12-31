import { IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { ProductCategory } from '../../generated/prisma/enums.js';

export class QueryProductDto {
  @IsString()
  @IsOptional()
  search?: string;

  @IsEnum(ProductCategory)
  @IsOptional()
  category?: ProductCategory;

  @IsIn(['true', 'false'])
  @IsOptional()
  lowStock?: 'true' | 'false';
}
