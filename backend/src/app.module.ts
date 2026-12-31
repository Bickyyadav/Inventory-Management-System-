import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { RolesModule } from './roles/roles.module.js';
import { PermissionsModule } from './permissions/permissions.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { PartiesModule } from './parties/parties.module.js';
import { ProductsModule } from './products/products.module.js';
import { UnitsModule } from './units/units.module.js';
import { PurchasesModule } from './purchases/purchases.module.js';
import { SalesModule } from './sales/sales.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { AccountsModule } from './accounts/accounts.module.js';
import { InventoryModule } from './inventory/inventory.module.js';
import { StockAdjustmentsModule } from './stock-adjustments/stock-adjustments.module.js';
import { SalesReturnsModule } from './modules/sales-returns/sales-returns.module.js';
import { PurchaseReturnsModule } from './modules/purchase-returns/purchase-returns.module.js';
import { QuotationsModule } from './modules/quotations/quotations.module.js';
import { LedgerModule } from './modules/ledger/ledger.module.js';
import { FundTransfersModule } from './modules/fund-transfers/fund-transfers.module.js';
import { IncomeExpensesModule } from './modules/income-expenses/income-expenses.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    RolesModule,
    PermissionsModule,
    DashboardModule,
    PartiesModule,
    ProductsModule,
    UnitsModule,
    PurchasesModule,
    SalesModule,
    PaymentsModule,
    AccountsModule,
    InventoryModule,
    StockAdjustmentsModule,
    SalesReturnsModule,
    PurchaseReturnsModule,
    QuotationsModule,
    LedgerModule,
    FundTransfersModule,
    IncomeExpensesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
