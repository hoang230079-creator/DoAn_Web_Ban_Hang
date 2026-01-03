import { Controller, Get, Post, Body, Delete, Param } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Brand } from './schemas/brand.schema';

@Controller('brands')
export class BrandsController {
  constructor(@InjectModel(Brand.name) private brandModel: Model<Brand>) {}

  @Post()
  create(@Body() body: { name: string }) {
    return new this.brandModel({ name: body.name }).save();
  }

  @Get()
  findAll() {
    return this.brandModel.find().exec();
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.brandModel.findByIdAndDelete(id);
  }
}