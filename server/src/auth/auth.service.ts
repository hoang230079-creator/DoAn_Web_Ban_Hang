import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common'; // Import thêm NotFoundException
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt'; 

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  // 1. CHỨC NĂNG ĐĂNG KÝ
  async register(userDto: any) {
    const salt = await bcrypt.genSalt();
    const hashPassword = await bcrypt.hash(userDto.password, salt);

    return this.usersService.create({
      ...userDto, 
      password: hashPassword, 
      role: 'USER', 
    });
  }

  // 2. CHỨC NĂNG ĐĂNG NHẬP
  async login(username: string, pass: string) {
    const user = await this.usersService.findOne(username);

    if (!user) {
      throw new UnauthorizedException('Sai tên đăng nhập hoặc mật khẩu');
    }

    const isMatch = await bcrypt.compare(pass, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Sai tên đăng nhập hoặc mật khẩu');
    }

    const payload = { sub: user._id, username: user.username, role: user.role };
    
    return {
      access_token: await this.jwtService.signAsync(payload),
      role: user.role,
      username: user.username,
      fullName: user.fullName 
    };
  }

  // 3. CHỨC NĂNG QUÊN MẬT KHẨU (MỚI THÊM)
  async forgotPassword(username: string, email: string, newPass: string) {
    const user = await this.usersService.findOne(username);
    if (!user) throw new NotFoundException('Tài khoản không tồn tại');

    // Kiểm tra email (User phải cập nhật email trong profile rồi mới dùng tính năng này được)
    if (!user.email || user.email !== email) {
        throw new UnauthorizedException('Email không chính xác hoặc chưa được cập nhật trong hồ sơ.');
    }

    return this.usersService.resetPassword(username, newPass);
  }
}