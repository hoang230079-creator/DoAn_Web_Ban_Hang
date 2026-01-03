// server/src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express'; // <--- Import cái này
import { join } from 'path';

async function bootstrap() {
  // Phải thêm <NestExpressApplication> vào đây
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors();

  // --- CẤU HÌNH QUAN TRỌNG ĐỂ XEM ẢNH ---
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });
  // ---------------------------------------

  await app.listen(3000);
}
bootstrap();