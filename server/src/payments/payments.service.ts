import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(private configService: ConfigService) {
    // Lấy key từ file .env
    const secretKey = this.configService.get<string>('STRIPE_SECRET_KEY');

    // Kiểm tra xem key có tồn tại không để tránh lỗi
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY not found in .env file');
    }

    this.stripe = new Stripe(secretKey, {
      apiVersion: '2024-12-18.acacia' as any, // Ép kiểu để tránh lỗi version TS
    });
  }

  async createPaymentIntent(amount: number) {
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: amount,
      currency: 'vnd',
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return {
      clientSecret: paymentIntent.client_secret,
    };
  }
}