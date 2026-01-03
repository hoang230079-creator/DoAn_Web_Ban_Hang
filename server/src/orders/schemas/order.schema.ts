import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type OrderDocument = HydratedDocument<Order>;

@Schema({ timestamps: true })
export class Order {
  @Prop({ required: true })
  username: string; 

  // --- BẮT BUỘC PHẢI CÓ 3 DÒNG NÀY ---
  @Prop({ default: "" }) customerName: string; 
  @Prop({ default: "" }) phone: string;
  @Prop({ default: "" }) address: string;
  // ------------------------------------

  @Prop({ required: true })
  items: Record<string, any>[]; 

  @Prop({ required: true })
  totalAmount: number;

  @Prop({ required: true })
  paymentMethod: string;

  @Prop({ default: 'PENDING' })
  status: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);