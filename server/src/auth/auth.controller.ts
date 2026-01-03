import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('login')
  signIn(@Body() signInDto: Record<string, any>) {
    // SỬA TẠI ĐÂY: Đổi từ .signIn(...) thành .login(...) cho khớp với Service
    return this.authService.login(signInDto.username, signInDto.password);
  }

  // API ĐĂNG KÝ (Nếu bạn chưa có thì nên thêm vào đây luôn cho đủ bộ)
  @Post('register')
  register(@Body() signUpDto: Record<string, any>) {
    return this.authService.register(signUpDto);
  }

  // API QUÊN MẬT KHẨU
  @Post('forgot-password')
  async forgotPassword(@Body() body: { username: string; email: string; newPass: string }) {
    return this.authService.forgotPassword(body.username, body.email, body.newPass);
  }
}