import { Injectable, NotFoundException } from '@nestjs/common';
import {
  BalanceType,
  PartyType,
  ReminderType,
} from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePartyReminderDto } from './dto/create-party-reminder.dto.js';
import { CreatePartyDto } from './dto/create-party.dto.js';
import { QueryPartyDto } from './dto/query-party.dto.js';
import { UpdatePartyDto } from './dto/update-party.dto.js';

export interface PartyBalanceView {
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
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class PartiesService {
  constructor(private readonly prisma: PrismaService) {}

  private computePartyBalances(
    openingBalance: number,
    balanceType: BalanceType | null,
    ledgerDebit: number,
    ledgerCredit: number,
  ): { toGive: number; toReceive: number } {
    const openingSigned =
      balanceType === BalanceType.RECEIVABLE
        ? openingBalance
        : balanceType === BalanceType.PAYABLE
          ? -openingBalance
          : 0;

    const net = openingSigned + ledgerDebit - ledgerCredit;
    return {
      toReceive: net > 0 ? Number(net.toFixed(2)) : 0,
      toGive: net < 0 ? Number(Math.abs(net).toFixed(2)) : 0,
    };
  }

  private async generatePartyCode(type: PartyType): Promise<string> {
    const prefix =
      type === PartyType.SUPPLIER
        ? 'SUP'
        : type === PartyType.CUSTOMER
          ? 'CUS'
          : 'PTY';
    const count = await this.prisma.party.count({ where: { type } });
    return `${prefix}-${String(count + 1).padStart(4, '0')}`;
  }

  async findAll(query: QueryPartyDto) {
    const { type, search, status = 'all' } = query;

    const typeFilter = type
      ? type === PartyType.BOTH
        ? undefined
        : { in: [type, PartyType.BOTH] }
      : undefined;

    const parties = await this.prisma.party.findMany({
      where: {
        isDeleted: false,
        ...(typeFilter ? { type: typeFilter } : {}),
        ...(status === 'active' ? { isActive: true } : {}),
        ...(status === 'inactive' ? { isActive: false } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { panNumber: { contains: search, mode: 'insensitive' } },
                { address: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        ledgerEntries: {
          select: { debit: true, credit: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const mapped: PartyBalanceView[] = parties.map((party) => {
      const ledgerDebit = party.ledgerEntries.reduce(
        (sum, entry) => sum + Number(entry.debit),
        0,
      );
      const ledgerCredit = party.ledgerEntries.reduce(
        (sum, entry) => sum + Number(entry.credit),
        0,
      );
      const opening = Number(party.openingBalance);
      const { toGive, toReceive } = this.computePartyBalances(
        opening,
        party.balanceType,
        ledgerDebit,
        ledgerCredit,
      );

      return {
        id: party.id,
        code: party.code,
        type: party.type,
        name: party.name,
        phone: party.phone,
        alternatePhone: party.alternatePhone,
        email: party.email,
        address: party.address,
        panNumber: party.panNumber,
        openingBalance: opening,
        balanceType: party.balanceType,
        toGive,
        toReceive,
        notes: party.notes,
        isActive: party.isActive,
        createdAt: party.createdAt,
        updatedAt: party.updatedAt,
      };
    });

    const items =
      status === 'pending'
        ? mapped.filter((p) =>
            type === PartyType.SUPPLIER
              ? p.toGive > 0
              : type === PartyType.CUSTOMER
                ? p.toReceive > 0
                : p.toGive > 0 || p.toReceive > 0,
          )
        : mapped;

    const totalToGive = Number(
      mapped.reduce((sum, p) => sum + p.toGive, 0).toFixed(2),
    );
    const totalToReceive = Number(
      mapped.reduce((sum, p) => sum + p.toReceive, 0).toFixed(2),
    );
    const pendingCount = mapped.filter((p) =>
      type === PartyType.SUPPLIER
        ? p.toGive > 0
        : type === PartyType.CUSTOMER
          ? p.toReceive > 0
          : p.toGive > 0 || p.toReceive > 0,
    ).length;

    return {
      summary: {
        totalCount: mapped.length,
        totalToGive,
        totalToReceive,
        pendingCount,
      },
      items,
    };
  }

  async findOne(id: string) {
    const party = await this.prisma.party.findFirst({
      where: { id, isDeleted: false },
      include: {
        ledgerEntries: {
          orderBy: { entryDate: 'desc' },
        },
        reminders: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!party) {
      throw new NotFoundException(`Party with id ${id} not found`);
    }

    const ledgerDebit = party.ledgerEntries.reduce(
      (sum, entry) => sum + Number(entry.debit),
      0,
    );
    const ledgerCredit = party.ledgerEntries.reduce(
      (sum, entry) => sum + Number(entry.credit),
      0,
    );
    const opening = Number(party.openingBalance);
    const { toGive, toReceive } = this.computePartyBalances(
      opening,
      party.balanceType,
      ledgerDebit,
      ledgerCredit,
    );

    return {
      ...party,
      openingBalance: opening,
      toGive,
      toReceive,
    };
  }

  async create(dto: CreatePartyDto) {
    const code = await this.generatePartyCode(dto.type);
    const defaultBalanceType =
      dto.balanceType ??
      (dto.type === PartyType.SUPPLIER
        ? BalanceType.PAYABLE
        : BalanceType.RECEIVABLE);

    const party = await this.prisma.party.create({
      data: {
        code,
        type: dto.type,
        name: dto.name.trim(),
        phone: dto.phone.trim(),
        alternatePhone: dto.alternatePhone?.trim() || null,
        email: dto.email?.trim() || null,
        address: dto.address.trim(),
        panNumber: dto.panNumber?.trim() || null,
        openingBalance: dto.openingBalance ?? 0,
        balanceType: defaultBalanceType,
        notes: dto.notes?.trim() || null,
        isActive: dto.isActive ?? true,
      },
    });

    return party;
  }

  async update(id: string, dto: UpdatePartyDto) {
    const existing = await this.prisma.party.findFirst({
      where: { id, isDeleted: false },
    });
    if (!existing) {
      throw new NotFoundException(`Party with id ${id} not found`);
    }

    return this.prisma.party.update({
      where: { id },
      data: {
        ...(dto.type !== undefined ? { type: dto.type } : {}),
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone.trim() } : {}),
        ...(dto.alternatePhone !== undefined
          ? { alternatePhone: dto.alternatePhone?.trim() || null }
          : {}),
        ...(dto.email !== undefined ? { email: dto.email?.trim() || null } : {}),
        ...(dto.address !== undefined ? { address: dto.address.trim() } : {}),
        ...(dto.panNumber !== undefined
          ? { panNumber: dto.panNumber?.trim() || null }
          : {}),
        ...(dto.openingBalance !== undefined
          ? { openingBalance: dto.openingBalance }
          : {}),
        ...(dto.balanceType !== undefined
          ? { balanceType: dto.balanceType }
          : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes?.trim() || null } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.party.findFirst({
      where: { id, isDeleted: false },
    });
    if (!existing) {
      throw new NotFoundException(`Party with id ${id} not found`);
    }

    await this.prisma.party.update({
      where: { id },
      data: {
        isDeleted: true,
        isActive: false,
      },
    });

    return { deleted: true, id };
  }

  async getLedger(id: string) {
    const party = await this.findOne(id);
    return {
      party: {
        id: party.id,
        name: party.name,
        type: party.type,
        phone: party.phone,
        openingBalance: party.openingBalance,
        balanceType: party.balanceType,
        toGive: party.toGive,
        toReceive: party.toReceive,
      },
      entries: party.ledgerEntries.map((entry) => ({
        id: entry.id,
        entryDate: entry.entryDate,
        referenceType: entry.referenceType,
        referenceId: entry.referenceId,
        description: entry.description,
        debit: Number(entry.debit),
        credit: Number(entry.credit),
      })),
    };
  }

  async createReminder(id: string, dto: CreatePartyReminderDto) {
    const party = await this.prisma.party.findFirst({
      where: { id, isDeleted: false },
    });
    if (!party) {
      throw new NotFoundException(`Party with id ${id} not found`);
    }

    const defaultType =
      party.type === PartyType.SUPPLIER
        ? ReminderType.TO_GIVE
        : party.type === PartyType.CUSTOMER
          ? ReminderType.TO_RECEIVE
          : ReminderType.CUSTOM;

    return this.prisma.reminder.create({
      data: {
        partyId: id,
        title: dto.title.trim(),
        type: dto.type ?? defaultType,
        dueAt: dto.dueAt ? new Date(dto.dueAt) : null,
        description: dto.description?.trim() || null,
      },
    });
  }
}
