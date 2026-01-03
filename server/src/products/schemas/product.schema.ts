import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  price: number;

  @Prop({ required: true, default: 0 }) // THÊM DÒNG NÀY
  stock: number; // Số lượng tồn kho

  @Prop() // Không required để tránh lỗi dữ liệu cũ
  image: string; 
  
  @Prop({ required: true })
  category: string; // Ví dụ: 'dienthoai', 'laptop', 'amthanh'

  @Prop({ required: true })
  brand: string; // Ví dụ: 'apple', 'samsung', 'dell'
}
export const ProductSchema = SchemaFactory.createForClass(Product);