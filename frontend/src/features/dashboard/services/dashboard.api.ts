import { apiRequest } from '@/lib/api-client';
import type {
  DashboardOverview,
  DashboardPeriod,
} from '../types/dashboard.types';

export function fetchDashboardOverview(
  period: DashboardPeriod,
): Promise<DashboardOverview> {
  return apiRequest<DashboardOverview>(`/dashboard?period=${period}`);
}
