import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { ConfigModule } from '@nestjs/config'; // 1. Thêm dòng này

@Module({
  imports: [ConfigModule], // 2. Thêm ConfigModule vào đây để nó đọc được file .env
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}