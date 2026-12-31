import { apiRequest } from '@/lib/api-client';
import type {
  PartiesListResponse,
  Party,
  PartyLedgerResponse,
  PartyPayload,
  PartyReminderPayload,
  PartyStatusFilter,
  PartyType,
} from '../types/party.types';

export function fetchParties(params: {
  type: PartyType;
  search?: string;
  status?: PartyStatusFilter;
}): Promise<PartiesListResponse> {
  const query = new URLSearchParams();
  query.set('type', params.type);
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.status && params.status !== 'all') {
    query.set('status', params.status);
  }
  return apiRequest<PartiesListResponse>(`/parties?${query.toString()}`);
}

export function createParty(payload: PartyPayload): Promise<Party> {
  return apiRequest<Party>('/parties', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateParty(
  id: string,
  payload: Partial<PartyPayload>,
): Promise<Party> {
  return apiRequest<Party>(`/parties/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteParty(id: string): Promise<{ deleted: boolean; id: string }> {
  return apiRequest<{ deleted: boolean; id: string }>(`/parties/${id}`, {
    method: 'DELETE',
  });
}

export function fetchPartyLedger(id: string): Promise<PartyLedgerResponse> {
  return apiRequest<PartyLedgerResponse>(`/parties/${id}/ledger`);
}

export function createPartyReminder(
  id: string,
  payload: PartyReminderPayload,
): Promise<unknown> {
  return apiRequest(`/parties/${id}/reminders`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
