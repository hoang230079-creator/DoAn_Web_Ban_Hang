import { Controller, Get, Post, Body, Delete, Param } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Price } from './schemas/price.schema';

@Controller('prices')
export class PricesController {
  constructor(@InjectModel(Price.name) private priceModel: Model<Price>) {}

  @Post()
  create(@Body() body: { label: string; min: number; max: number }) {
    return new this.priceModel(body).save();
  }

  @Get()
  findAll() {
    // Sắp xếp theo giá thấp nhất tăng dần để hiển thị đẹp
    return this.priceModel.find().sort({ min: 1 }).exec();
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.priceModel.findByIdAndDelete(id);
  }
}