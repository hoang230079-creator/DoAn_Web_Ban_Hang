import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  // 1. TẠO USER (Đăng Ký)
  async create(createUserDto: CreateUserDto) {
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);
    const newUser = new this.userModel({ ...createUserDto, password: hashedPassword });
    return newUser.save();
  }

  // 2. TÌM USER
  async findOne(username: string) {
    return this.userModel.findOne({ username }).exec();
  }

  // 3. CẬP NHẬT PROFILE (Đã thêm logic đổi Username)
  async updateProfile(username: string, updateData: any) {
    const { 
        newUsername, // <--- Trường mới để đổi tên đăng nhập
        fullName, phone, address, email, dob,
        bankName, bankAccount, bankHolder,
        visaNumber, visaHolder, visaExpiry 
    } = updateData;

    let updateFields: any = { 
        fullName, phone, address, email, dob,
        bankName, bankAccount, bankHolder,
        visaNumber, visaHolder, visaExpiry
    };

    // Logic đổi tên đăng nhập
    if (newUsername && newUsername !== username) {
        // Kiểm tra xem tên mới có bị trùng không
        const existingUser = await this.userModel.findOne({ username: newUsername });
        if (existingUser) {
            throw new BadRequestException('Tên tài khoản này đã được sử dụng, vui lòng chọn tên khác.');
        }
        updateFields.username = newUsername; // Chấp nhận đổi tên
    }

    return this.userModel.findOneAndUpdate(
      { username }, // Tìm theo tên cũ
      updateFields,
      { new: true }
    ).select('-password');
  }

  // 4. ĐỔI MẬT KHẨU
  async changePassword(username: string, oldPass: string, newPass: string) {
    const user = await this.userModel.findOne({ username });
    if (!user) throw new BadRequestException('User not found');

    const isMatch = await bcrypt.compare(oldPass, user.password);
    if (!isMatch) throw new BadRequestException('Mật khẩu cũ không chính xác');

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(newPass, salt);

    user.password = hashedPassword;
    return user.save();
  }

  // HÀM RESET MẬT KHẨU (Dành cho quên mật khẩu)
  async resetPassword(username: string, newPass: string) {
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(newPass, salt);

    return this.userModel.findOneAndUpdate(
      { username },
      { password: hashedPassword },
      { new: true }
    );
  }
}