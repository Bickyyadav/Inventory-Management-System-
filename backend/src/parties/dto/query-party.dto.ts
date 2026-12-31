import { IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { PartyType } from '../../generated/prisma/enums.js';

export class QueryPartyDto {
  @IsEnum(PartyType)
  @IsOptional()
  type?: PartyType;

  @IsString()
  @IsOptional()
  search?: string;

  @IsIn(['all', 'active', 'inactive', 'pending'])
  @IsOptional()
  status?: 'all' | 'active' | 'inactive' | 'pending';
}
