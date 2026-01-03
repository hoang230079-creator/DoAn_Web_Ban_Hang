export const jwtConstants = {
  // Thay mã cứng bằng biến môi trường hoặc một chuỗi an toàn không phải là key thật
  secret: process.env.JWT_SECRET || 'secretKey', 
};