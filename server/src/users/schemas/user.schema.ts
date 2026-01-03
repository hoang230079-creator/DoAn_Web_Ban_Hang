import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ required: true })
  password: string;

  @Prop({ default: 'USER' })
  role: string;

  @Prop({ default: "" }) fullName: string;
  @Prop({ default: "" }) email: string;
  @Prop({ default: "" }) phone: string;
  @Prop({ default: "" }) address: string;
  @Prop({ default: "" }) dob: string;

  // --- THÔNG TIN NGÂN HÀNG ---
  @Prop({ default: "" }) bankName: string;      // Tên ngân hàng (Vietcombank...)
  @Prop({ default: "" }) bankAccount: string;   // Số tài khoản
  @Prop({ default: "" }) bankHolder: string;    // Tên chủ tài khoản

  // --- THÔNG TIN THẺ VISA (Lưu ý: Chỉ demo, thực tế không nên lưu số thẻ trần trụi) ---
  @Prop({ default: "" }) visaNumber: string;    // Số thẻ
  @Prop({ default: "" }) visaHolder: string;    // Tên chủ thẻ
  @Prop({ default: "" }) visaExpiry: string;    // Hạn dùng (MM/YY)
}

export const UserSchema = SchemaFactory.createForClass(User);