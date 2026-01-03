import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'; 
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller'; // Import AppController
import { AppService } from './app.service';       // Import AppService

// Các module khác
import { ProductsModule } from './products/products.module';
import { SearchModule } from './search/search.module';
import { PaymentsModule } from './payments/payments.module';
import { OrdersModule } from './orders/orders.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { BrandsModule } from './brands/brands.module'; 
import { PricesModule } from './prices/prices.module';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '.env', isGlobal: true }),
    MongooseModule.forRoot('mongodb://localhost:27017/doan_ecommerce'),
    ProductsModule,
    SearchModule,
    PaymentsModule,
    OrdersModule,
    UsersModule,
    AuthModule,
    CategoriesModule,
    BrandsModule, 
    PricesModule,
  ],
  controllers: [AppController], // Đăng ký AppController
  providers: [AppService],
})
export class AppModule {}