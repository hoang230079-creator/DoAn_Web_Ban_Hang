import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product } from './schemas/product.schema';

@Injectable()
export class ProductsService {
  constructor(@InjectModel(Product.name) private productModel: Model<Product>) {}

  // 1. Tạo sản phẩm
  async create(createProductDto: any) {
    const newProduct = new this.productModel(createProductDto);
    return newProduct.save();
  }

  // 2. Lấy danh sách (NÂNG CẤP LẦN 2: Lọc sâu hơn)
  async findAll(queryObj: any) {
    const filter: any = {};

    // 1. Lọc theo Danh mục
    if (queryObj.category) {
      filter.category = queryObj.category;
    }

    // 2. Tìm kiếm theo tên
    if (queryObj.q) {
      filter.name = { $regex: queryObj.q, $options: 'i' };
    }

    // 3. Lọc theo Hãng (Brand) - MỚI
    if (queryObj.brand) {
      // Dùng regex để tìm không phân biệt hoa thường (ví dụ: apple tìm ra Apple)
      filter.brand = { $regex: queryObj.brand, $options: 'i' };
    }

    // 4. Lọc theo Khoảng Giá (Price Range) - MỚI
    if (queryObj.min || queryObj.max) {
      filter.price = {};
      if (queryObj.min) {
        filter.price.$gte = Number(queryObj.min); // Lớn hơn hoặc bằng min
      }
      if (queryObj.max) {
        filter.price.$lte = Number(queryObj.max); // Nhỏ hơn hoặc bằng max
      }
    }

    return this.productModel.find(filter).exec();
  }

  // 3. Lấy chi tiết 1 cái
  async findOne(id: string) {
    return this.productModel.findById(id).exec();
  }

  // 4. Tìm kiếm (Giữ lại để tương thích nếu chỗ nào còn dùng)
  async search(query: string) {
    return this.productModel.find({
      name: { $regex: query, $options: 'i' }, 
    }).exec();
  }

  // 5. Cập nhật
  async update(id: string, updateProductDto: any) {
    return this.productModel.findByIdAndUpdate(id, updateProductDto, { new: true });
  }

  // 6. Xóa
  async remove(id: string) {
    return this.productModel.findByIdAndDelete(id);
  }
}