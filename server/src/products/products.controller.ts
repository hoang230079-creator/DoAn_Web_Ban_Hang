import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, Query } from '@nestjs/common';
import { ProductsService } from './products.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

// Cấu hình lưu file (Dùng chung cho cả Tạo và Sửa)
const storageConfig = diskStorage({
  destination: './uploads',
  filename: (req, file, callback) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = extname(file.originalname);
    callback(null, `${uniqueSuffix}${ext}`);
  },
});

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // 1. TẠO SẢN PHẨM (Giữ nguyên)
  @Post()
  @UseInterceptors(FileInterceptor('file', { storage: storageConfig }))
  create(@Body() createProductDto: any, @UploadedFile() file: Express.Multer.File) {
    const imagePath = file ? `/uploads/${file.filename}` : '';
    return this.productsService.create({ ...createProductDto, image: imagePath });
  }

  // 2. LẤY DANH SÁCH (Giữ nguyên)
  @Get()
  findAll(@Query() query: any) {
    // Truyền toàn bộ query (ví dụ: ?category=laptop&q=macbook) xuống service
    return this.productsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  // 3. CẬP NHẬT SẢN PHẨM (ĐÃ NÂNG CẤP)
  @Patch(':id')
  @UseInterceptors(FileInterceptor('file', { storage: storageConfig })) // Thêm dòng này để bắt file
  update(@Param('id') id: string, @Body() updateProductDto: any, @UploadedFile() file: Express.Multer.File) {
    // Nếu có file ảnh mới gửi lên thì cập nhật đường dẫn, nếu không thì giữ nguyên
    if (file) {
      updateProductDto.image = `/uploads/${file.filename}`;
    }
    return this.productsService.update(id, updateProductDto);
  }

  // 4. XÓA (Giữ nguyên)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}