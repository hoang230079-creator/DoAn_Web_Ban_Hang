import { Controller, Get, Body, Patch, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
// Import đúng file vừa tạo
import { AuthGuard } from '../auth/auth.guard'; 

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // 1. Lấy thông tin cá nhân (Profile)
  @UseGuards(AuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    // req.user được lấy từ token JWT giải mã ở AuthGuard
    return this.usersService.findOne(req.user.username);
  }

  // 2. Cập nhật thông tin cá nhân
  @UseGuards(AuthGuard)
  @Patch('profile')
  async updateProfile(@Request() req, @Body() body: any) {
    return this.usersService.updateProfile(req.user.username, body);
  }
}