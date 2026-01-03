import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ timestamps: true })
export class Category {
  @Prop({ required: true })
  name: string; // Tên hiển thị (VD: Điện thoại)

  @Prop({ required: true, unique: true })
  slug: string; // Mã đường dẫn (VD: dienthoai) - dùng để lọc
}

export const CategorySchema = SchemaFactory.createForClass(Category);