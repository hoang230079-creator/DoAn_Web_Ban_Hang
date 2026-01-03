import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from './schemas/product.schema';
// Import từ thư mục search nằm ngang hàng với thư mục products
import { SearchModule } from '../search/search.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }]),
    SearchModule, // Đã có thể dùng được sau khi import ở trên
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}