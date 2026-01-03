// server/src/orders/dto/create-order.dto.ts

export class CreateOrderDto {
    username: string;
    items: any[];
    totalAmount: number;
    paymentMethod: string;
    status: string;
    
    // --- THÊM VÀO ĐÂY ---
    customerName?: string;
    phone?: string;
    address?: string;
}