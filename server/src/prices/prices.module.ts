import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PricesController } from './prices.controller';
import { Price, PriceSchema } from './schemas/price.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Price.name, schema: PriceSchema }])],
  controllers: [PricesController],
})
export class PricesModule {}