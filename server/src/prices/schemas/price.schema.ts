import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PriceDocument = HydratedDocument<Price>;

@Schema({ timestamps: true })
export class Price {
  @Prop({ required: true })
  label: string; // Tên hiển thị: "Dưới 5 triệu"

  @Prop({ required: true })
  min: number; // 0

  @Prop({ required: true })
  max: number; // 5000000
}
export const PriceSchema = SchemaFactory.createForClass(Price);