import { Injectable, NotFoundException } from '@nestjs/common'; // Thêm NotFoundException
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order } from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(@InjectModel(Order.name) private orderModel: Model<Order>) {}

  async create(createOrderDto: CreateOrderDto) {
    // Dòng này sẽ lấy toàn bộ dữ liệu từ DTO (bao gồm cả tên, sđt, địa chỉ) để lưu
    const newOrder = new this.orderModel(createOrderDto);
    return newOrder.save();
  }

  // Lấy tất cả (Cho Admin)
  async findAll() {
    return this.orderModel.find().sort({ createdAt: -1 }).exec();
  }

  // Lấy danh sách của 1 user (Cho User)
  async findByUser(username: string) {
    return this.orderModel.find({ username }).sort({ createdAt: -1 }).exec();
  }

  // --- MỚI: Lấy chi tiết 1 đơn hàng theo ID ---
  async findOne(id: string) {
    const order = await this.orderModel.findById(id).exec();
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  // --- MỚI: Cập nhật trạng thái đơn hàng (Cho Admin) ---
  async updateStatus(id: string, status: string) {
    return this.orderModel.findByIdAndUpdate(
      id, 
      { status }, 
      { new: true }
    ).exec();
  }

  // --- THÊM HÀM XÓA ---
  async remove(id: string) {
    return this.orderModel.findByIdAndDelete(id).exec();
  }
}