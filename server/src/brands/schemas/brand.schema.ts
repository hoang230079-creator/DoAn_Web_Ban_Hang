import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type BrandDocument = HydratedDocument<Brand>;

@Schema({ timestamps: true })
export class Brand {
  @Prop({ required: true })
  name: string; // Tên hãng: Apple, Samsung...
}
export const BrandSchema = SchemaFactory.createForClass(Brand);