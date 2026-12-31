import { Injectable } from '@nestjs/common';
import {
  BalanceType,
  DocumentStatus,
  IncomeExpenseType,
} from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';

export type DashboardPeriod = 'day' | 'month' | 'year';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) { }

  async getOverview(period: DashboardPeriod = 'month') {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);

    const [
      parties,
      accounts,
      todaySalesAgg,
      todayPurchasesAgg,
      extraExpenseAgg,
      products,
      stockBalances,
      recentSales,
      recentPurchases,
      recentPayments,
      recentExpenses,
    ] = await Promise.all([
      this.prisma.party.findMany({
        where: { isDeleted: false },
        include: {
          ledgerEntries: { select: { debit: true, credit: true } },
        },
      }),
      this.prisma.account.findMany({
        where: { isActive: true },
        select: { currentBalance: true },
      }),
      this.prisma.sale.aggregate({
        where: {
          status: { not: DocumentStatus.CANCELLED },
          invoiceDate: { gte: startOfToday, lt: endOfToday },
        },
        _sum: { total: true },
      }),
      this.prisma.purchase.aggregate({
        where: {
          status: { not: DocumentStatus.CANCELLED },
          billDate: { gte: startOfToday, lt: endOfToday },
        },
        _sum: { total: true },
      }),
      this.prisma.incomeExpense.aggregate({
        where: { type: IncomeExpenseType.EXPENSE },
        _sum: { amount: true },
      }),
      this.prisma.product.findMany({
        where: { isDeleted: false, isActive: true, trackStock: true },
        include: { unit: { select: { shortName: true } } },
      }),
      this.prisma.stockBalance.findMany(),
      this.prisma.sale.findMany({
        take: 5,
        orderBy: { invoiceDate: 'desc' },
        include: { customer: { select: { name: true } } },
      }),
      this.prisma.purchase.findMany({
        take: 5,
        orderBy: { billDate: 'desc' },
        include: { supplier: { select: { name: true } } },
      }),
      this.prisma.payment.findMany({
        take: 5,
        orderBy: { paymentDate: 'desc' },
        include: { party: { select: { name: true } } },
      }),
      this.prisma.incomeExpense.findMany({
        take: 5,
        orderBy: { entryDate: 'desc' },
      }),
    ]);

    let toReceive = 0;
    let toGive = 0;

    for (const party of parties) {
      const opening = Number(party.openingBalance);
      const openingSigned =
        party.balanceType === BalanceType.RECEIVABLE
          ? opening
          : party.balanceType === BalanceType.PAYABLE
            ? -opening
            : 0;
      const debit = party.ledgerEntries.reduce(
        (s, e) => s + Number(e.debit),
        0,
      );
      const credit = party.ledgerEntries.reduce(
        (s, e) => s + Number(e.credit),
        0,
      );
      const net = openingSigned + debit - credit;
      if (net > 0) toReceive += net;
      if (net < 0) toGive += Math.abs(net);
    }

    const accountBalance = accounts.reduce(
      (sum, acc) => sum + Number(acc.currentBalance),
      0,
    );

    const stockByProduct = new Map<string, number>();
    for (const sb of stockBalances) {
      stockByProduct.set(sb.productId, Number(sb.quantity));
    }

    const lowStockAlerts = products
      .map((product) => {
        const currentStock =
          stockByProduct.get(product.id) ?? Number(product.openingStock);
        const reorderLevel = Number(product.reorderLevel);
        return {
          id: product.id,
          sku: product.sku,
          name: product.name,
          category: product.category,
          unit: product.unit?.shortName ?? 'pcs',
          currentStock,
          reorderLevel,
        };
      })
      .filter((item) => item.currentStock <= item.reorderLevel)
      .slice(0, 8);

    const salesPurchaseOverview = await this.buildSalesPurchaseChart(period);

    const recentTransactions = [
      ...recentSales.map((s) => ({
        id: s.id,
        type: 'SALE' as const,
        reference: s.invoiceNumber,
        partyName: s.customer.name,
        amount: Number(s.total),
        date: s.invoiceDate,
        status: s.status,
      })),
      ...recentPurchases.map((p) => ({
        id: p.id,
        type: 'PURCHASE' as const,
        reference: p.billNumber,
        partyName: p.supplier.name,
        amount: Number(p.total),
        date: p.billDate,
        status: p.status,
      })),
      ...recentPayments.map((pay) => ({
        id: pay.id,
        type:
          pay.direction === 'IN'
            ? ('PAYMENT_IN' as const)
            : ('PAYMENT_OUT' as const),
        reference: pay.voucherNo,
        partyName: pay.party?.name ?? 'Direct',
        amount: Number(pay.amount),
        date: pay.paymentDate,
        status: pay.method,
      })),
      ...recentExpenses.map((exp) => ({
        id: exp.id,
        type: exp.type,
        reference: exp.entryNo,
        partyName: exp.title,
        amount: Number(exp.amount),
        date: exp.entryDate,
        status: exp.category ?? exp.type,
      })),
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);

    return {
      summary: {
        toReceive: Number(toReceive.toFixed(2)),
        toGive: Number(toGive.toFixed(2)),
        extraExpense: Number(Number(extraExpenseAgg._sum.amount ?? 0).toFixed(2)),
        todayPurchase: Number(
          Number(todayPurchasesAgg._sum.total ?? 0).toFixed(2),
        ),
        todaySales: Number(Number(todaySalesAgg._sum.total ?? 0).toFixed(2)),
        accountBalance: Number(accountBalance.toFixed(2)),
      },
      salesPurchaseOverview,
      lowStockAlerts,
      recentTransactions,
    };
  }

  private async buildSalesPurchaseChart(period: DashboardPeriod) {
    const now = new Date();
    const buckets: {
      label: string;
      start: Date;
      end: Date;
      sales: number;
      purchase: number;
    }[] = [];

    if (period === 'day') {
      for (let i = 6; i >= 0; i--) {
        const start = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - i,
        );
        const end = new Date(start);
        end.setDate(end.getDate() + 1);
        buckets.push({
          label: start.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          }),
          start,
          end,
          sales: 0,
          purchase: 0,
        });
      }
    } else if (period === 'month') {
      for (let i = 5; i >= 0; i--) {
        const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
        buckets.push({
          label: start.toLocaleDateString('en-US', { month: 'short' }),
          start,
          end,
          sales: 0,
          purchase: 0,
        });
      }
    } else {
      for (let i = 4; i >= 0; i--) {
        const year = now.getFullYear() - i;
        const start = new Date(year, 0, 1);
        const end = new Date(year + 1, 0, 1);
        buckets.push({
          label: String(year),
          start,
          end,
          sales: 0,
          purchase: 0,
        });
      }
    }

    const rangeStart = buckets[0].start;
    const rangeEnd = buckets[buckets.length - 1].end;

    const [sales, purchases] = await Promise.all([
      this.prisma.sale.findMany({
        where: {
          status: { not: DocumentStatus.CANCELLED },
          invoiceDate: { gte: rangeStart, lt: rangeEnd },
        },
        select: { invoiceDate: true, total: true },
      }),
      this.prisma.purchase.findMany({
        where: {
          status: { not: DocumentStatus.CANCELLED },
          billDate: { gte: rangeStart, lt: rangeEnd },
        },
        select: { billDate: true, total: true },
      }),
    ]);

    for (const sale of sales) {
      const bucket = buckets.find(
        (b) => sale.invoiceDate >= b.start && sale.invoiceDate < b.end,
      );
      if (bucket) bucket.sales += Number(sale.total);
    }

    for (const purchase of purchases) {
      const bucket = buckets.find(
        (b) => purchase.billDate >= b.start && purchase.billDate < b.end,
      );
      if (bucket) bucket.purchase += Number(purchase.total);
    }

    return buckets.map(({ label, sales: s, purchase: p }) => ({
      label,
      sales: Number(s.toFixed(2)),
      purchase: Number(p.toFixed(2)),
    }));
  }
}
