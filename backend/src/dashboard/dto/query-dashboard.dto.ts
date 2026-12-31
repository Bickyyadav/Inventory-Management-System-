import { IsIn, IsOptional } from 'class-validator';

export class QueryDashboardDto {
  @IsIn(['day', 'month', 'year'])
  @IsOptional()
  period?: 'day' | 'month' | 'year';
}
