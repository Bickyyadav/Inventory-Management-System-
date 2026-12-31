import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ProductCategory, StockMovementType } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductDto } from './dto/query-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveUnitId(unitName?: string): Promise<string | null> {
    const trimmed = unitName?.trim();
    if (!trimmed) return null;

    const existing = await this.prisma.unit.findFirst({
      where: {
        OR: [
          { shortName: { equals: trimmed, mode: 'insensitive' } },
          { name: { equals: trimmed, mode: 'insensitive' } },
        ],
      },
    });
    if (existing) return existing.id;

    const created = await this.prisma.unit.create({
      data: {
        name: trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase(),
        shortName: trimmed.toLowerCase(),
      },
    });
    return created.id;
  }

  private async generateSku(category: ProductCategory): Promise<string> {
    const prefixMap: Record<ProductCategory, string> = {
      RED_BLOCK: 'BLK-RED',
      WHITE_BLOCK: 'BLK-WHT',
      RAW_MATERIAL: 'RAW',
      OTHER: 'PRD',
    };
    const count = await this.prisma.product.count({ where: { category } });
    return `${prefixMap[category]}-${String(count + 1).padStart(4, '0')}`;
  }

  async findAll(query: QueryProductDto) {
    const { search, category, lowStock } = query;

    const [products, stockBalances] = await Promise.all([
      this.prisma.product.findMany({
        where: {
          isDeleted: false,
          ...(category ? { category } : {}),
          ...(search
            ? {
                OR: [
                  { name: { contains: search, mode: 'insensitive' } },
                  { sku: { contains: search, mode: 'insensitive' } },
                  { description: { contains: search, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        include: {
          unit: { select: { id: true, name: true, shortName: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.stockBalance.findMany(),
    ]);

    const stockMap = new Map<string, number>();
    for (const sb of stockBalances) {
      stockMap.set(sb.productId, Number(sb.quantity));
    }

    const mapped = products.map((product) => {
      const currentStock =
        stockMap.get(product.id) ?? Number(product.openingStock);
      const purchasePrice = Number(product.purchasePrice);
      const salesPrice = Number(product.salesPrice);
      const mrp = product.mrp !== null ? Number(product.mrp) : null;
      const openingStock = Number(product.openingStock);
      const reorderLevel = Number(product.reorderLevel);
      const isLowStock = product.trackStock && currentStock <= reorderLevel;

      return {
        id: product.id,
        sku: product.sku,
        name: product.name,
        description: product.description,
        category: product.category,
        unit: product.unit?.shortName ?? 'pcs',
        unitName: product.unit?.name ?? 'Pieces',
        purchasePrice,
        salesPrice,
        mrp,
        openingStock,
        currentStock,
        reorderLevel,
        stockValueCost: Number((currentStock * purchasePrice).toFixed(2)),
        isLowStock,
        trackStock: product.trackStock,
        isActive: product.isActive,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
      };
    });

    const items =
      lowStock === 'true' ? mapped.filter((item) => item.isLowStock) : mapped;

    const totalProducts = mapped.length;
    const totalValueCost = Number(
      mapped.reduce((sum, item) => sum + item.stockValueCost, 0).toFixed(2),
    );
    const lowStockCount = mapped.filter((item) => item.isLowStock).length;

    return {
      summary: {
        totalProducts,
        totalValueCost,
        lowStockCount,
      },
      items,
    };
  }

  async create(dto: CreateProductDto) {
    const category = dto.category ?? ProductCategory.RED_BLOCK;
    const sku = dto.sku?.trim() || (await this.generateSku(category));

    const duplicate = await this.prisma.product.findUnique({ where: { sku } });
    if (duplicate) {
      throw new ConflictException(`Product with Unique ID "${sku}" already exists`);
    }

    const unitId = await this.resolveUnitId(dto.unitName ?? 'pcs');
    const openingStock = dto.openingStock ?? 0;

    return this.prisma.$transaction(
      async (tx) => {
        const product = await tx.product.create({
          data: {
            sku,
            name: dto.name.trim(),
            description: dto.description?.trim() || null,
            category,
            unitId,
            purchasePrice: dto.purchasePrice ?? 0,
            salesPrice: dto.salesPrice ?? 0,
            mrp: dto.mrp ?? null,
            openingStock,
            reorderLevel: dto.reorderLevel ?? 0,
            trackStock: dto.trackStock ?? true,
          },
          include: {
            unit: { select: { id: true, name: true, shortName: true } },
          },
        });

        await Promise.all([
          tx.stockBalance.create({
            data: {
              id: randomUUID(),
              productId: product.id,
              quantity: openingStock,
              updatedAt: new Date(),
            },
          }),
          ...(openingStock > 0
            ? [
                tx.stockMovement.create({
                  data: {
                    productId: product.id,
                    movementType: StockMovementType.OPENING,
                    quantityIn: openingStock,
                    quantityOut: 0,
                    unitCost: dto.purchasePrice ?? 0,
                    referenceType: 'PRODUCT_OPENING',
                    referenceId: product.id,
                    note: 'Initial opening stock',
                  },
                }),
              ]
            : []),
        ]);

        return product;
      },
      { maxWait: 10000, timeout: 20000 },
    );
  }

  async update(id: string, dto: UpdateProductDto) {
    const existing = await this.prisma.product.findFirst({
      where: { id, isDeleted: false },
    });
    if (!existing) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

    if (dto.sku && dto.sku.trim() !== existing.sku) {
      const conflict = await this.prisma.product.findUnique({
        where: { sku: dto.sku.trim() },
      });
      if (conflict) {
        throw new ConflictException(
          `Product with Unique ID "${dto.sku.trim()}" already exists`,
        );
      }
    }

    const unitId =
      dto.unitName !== undefined
        ? await this.resolveUnitId(dto.unitName)
        : undefined;

    return this.prisma.product.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.sku !== undefined ? { sku: dto.sku.trim() } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description?.trim() || null }
          : {}),
        ...(dto.category !== undefined ? { category: dto.category } : {}),
        ...(unitId !== undefined ? { unitId } : {}),
        ...(dto.purchasePrice !== undefined
          ? { purchasePrice: dto.purchasePrice }
          : {}),
        ...(dto.salesPrice !== undefined ? { salesPrice: dto.salesPrice } : {}),
        ...(dto.mrp !== undefined ? { mrp: dto.mrp } : {}),
        ...(dto.openingStock !== undefined
          ? { openingStock: dto.openingStock }
          : {}),
        ...(dto.reorderLevel !== undefined
          ? { reorderLevel: dto.reorderLevel }
          : {}),
        ...(dto.trackStock !== undefined ? { trackStock: dto.trackStock } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.product.findFirst({
      where: { id, isDeleted: false },
    });
    if (!existing) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

    await this.prisma.product.update({
      where: { id },
      data: { isDeleted: true, isActive: false },
    });

    return { deleted: true, id };
  }
}
