import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category } from './schemas/category.schema';

@Injectable()
export class CategoriesService {
  constructor(@InjectModel(Category.name) private categoryModel: Model<Category>) {}

  async create(name: string, slug: string) {
    return new this.categoryModel({ name, slug }).save();
  }

  async findAll() {
    return this.categoryModel.find().exec();
  }

  async remove(id: string) {
    return this.categoryModel.findByIdAndDelete(id);
  }
}