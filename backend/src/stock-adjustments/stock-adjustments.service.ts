import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  AdjustmentDirection,
  StockMovementType,
} from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateStockAdjustmentDto } from './dto/create-stock-adjustment.dto.js';

@Injectable()
export class StockAdjustmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const adjustments = await this.prisma.stockAdjustment.findMany({
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                sku: true,
                name: true,
                unit: { select: { shortName: true } },
              },
            },
          },
        },
        createdBy: { select: { id: true, name: true } },
      },
      orderBy: { adjustmentDate: 'desc' },
      take: 50,
    });

    return adjustments.map((adj) => {
      const firstItem = adj.items[0];
      return {
        id: adj.id,
        adjustmentNo: adj.adjustmentNo,
        direction: adj.direction,
        reason: adj.reason,
        description: adj.description,
        adjustmentDate: adj.adjustmentDate,
        createdByName: adj.createdBy?.name ?? 'Admin / Manager',
        productId: firstItem?.product.id ?? null,
        productName: firstItem?.product.name ?? '—',
        productSku: firstItem?.product.sku ?? '—',
        unit: firstItem?.product.unit?.shortName ?? 'pcs',
        quantity: firstItem ? Number(firstItem.quantity) : 0,
      };
    });
  }

  async create(dto: CreateStockAdjustmentDto) {
    const product = await this.prisma.product.findFirst({
      where: { id: dto.productId, isDeleted: false },
    });
    if (!product) {
      throw new NotFoundException(`Product with id ${dto.productId} not found`);
    }

    const existingBalance = await this.prisma.stockBalance.findUnique({
      where: { productId: product.id },
    });
    const currentQty = existingBalance
      ? Number(existingBalance.quantity)
      : Number(product.openingStock);

    const nextQty =
      dto.direction === AdjustmentDirection.INCREASE
        ? currentQty + dto.quantity
        : currentQty - dto.quantity;

    if (nextQty < 0) {
      throw new BadRequestException(
        `Cannot reduce stock below 0 (current stock: ${currentQty})`,
      );
    }

    const count = await this.prisma.stockAdjustment.count();
    const adjustmentNo = `ADJ-${String(count + 1).padStart(4, '0')}`;

    const fullDescription = [
      dto.description?.trim(),
      dto.adjustedBy?.trim() ? `By: ${dto.adjustedBy.trim()}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    return this.prisma.$transaction(
      async (tx) => {
        const adjustment = await tx.stockAdjustment.create({
          data: {
            adjustmentNo,
            direction: dto.direction,
            reason: dto.reason.trim(),
            description: fullDescription || null,
            items: {
              create: {
                productId: product.id,
                quantity: dto.quantity,
              },
            },
          },
          include: {
            items: true,
          },
        });

        await Promise.all([
          tx.stockBalance.upsert({
            where: { productId: product.id },
            update: {
              quantity: nextQty,
              updatedAt: new Date(),
            },
            create: {
              id: randomUUID(),
              productId: product.id,
              quantity: nextQty,
              updatedAt: new Date(),
            },
          }),
          tx.stockMovement.create({
            data: {
              productId: product.id,
              movementType: StockMovementType.ADJUSTMENT,
              quantityIn:
                dto.direction === AdjustmentDirection.INCREASE
                  ? dto.quantity
                  : 0,
              quantityOut:
                dto.direction === AdjustmentDirection.DECREASE
                  ? dto.quantity
                  : 0,
              unitCost: product.purchasePrice,
              referenceType: 'STOCK_ADJUSTMENT',
              referenceId: adjustment.id,
              note: dto.reason.trim(),
            },
          }),
        ]);

        return {
          ...adjustment,
          previousStock: currentQty,
          newStock: nextQty,
        };
      },
      { maxWait: 10000, timeout: 20000 },
    );
  }
}
