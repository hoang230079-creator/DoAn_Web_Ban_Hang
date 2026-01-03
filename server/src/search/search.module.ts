import { Module } from '@nestjs/common';
import { SearchService } from './search.service';
import { ElasticsearchModule } from '@nestjs/elasticsearch';

@Module({
  imports: [
    // Cấu hình kết nối tới ElasticSearch đang chạy ở Docker
    ElasticsearchModule.register({
      node: 'http://localhost:9200',
    }),
  ],
  providers: [SearchService],
  exports: [SearchService], // Xuất ra để module Products dùng được
})
export class SearchModule {}