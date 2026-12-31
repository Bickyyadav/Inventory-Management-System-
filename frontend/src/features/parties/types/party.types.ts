export type PartyType = 'SUPPLIER' | 'CUSTOMER' | 'BOTH';
export type BalanceType = 'RECEIVABLE' | 'PAYABLE';
export type PartyStatusFilter = 'all' | 'active' | 'inactive' | 'pending';

export interface Party {
  id: string;
  code: string | null;
  type: PartyType;
  name: string;
  phone: string | null;
  alternatePhone: string | null;
  email: string | null;
  address: string | null;
  panNumber: string | null;
  openingBalance: number;
  balanceType: BalanceType | null;
  toGive: number;
  toReceive: number;
  notes: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PartiesSummary {
  totalCount: number;
  totalToGive: number;
  totalToReceive: number;
  pendingCount: number;
}

export interface PartiesListResponse {
  summary: PartiesSummary;
  items: Party[];
}

export interface PartyPayload {
  type: PartyType;
  name: string;
  phone: string;
  panNumber?: string;
  address: string;
  email?: string;
  openingBalance?: number;
  balanceType?: BalanceType;
  notes?: string;
}

export interface PartyLedgerResponse {
  party: {
    id: string;
    name: string;
    type: PartyType;
    phone: string | null;
    openingBalance: number;
    balanceType: BalanceType | null;
    toGive: number;
    toReceive: number;
  };
  entries: {
    id: string;
    entryDate: string;
    referenceType: string;
    referenceId: string;
    description: string | null;
    debit: number;
    credit: number;
  }[];
}

export interface PartyReminderPayload {
  title: string;
  dueAt?: string;
  description?: string;
}
