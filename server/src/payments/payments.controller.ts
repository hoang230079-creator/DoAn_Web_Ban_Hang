import { Controller, Post, Body } from '@nestjs/common';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('create-intent')
  createIntent(@Body() body: { amount: number }) {
    // Gọi service để tạo phiên thanh toán với số tiền Frontend gửi lên
    return this.paymentsService.createPaymentIntent(body.amount);
  }
}