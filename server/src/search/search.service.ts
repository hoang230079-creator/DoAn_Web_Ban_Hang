import { Injectable } from '@nestjs/common';
import { ElasticsearchService } from '@nestjs/elasticsearch';

@Injectable()
export class SearchService {
  constructor(private readonly elasticsearchService: ElasticsearchService) {}

  // Hàm này sẽ được gọi mỗi khi có sản phẩm mới
  async indexProduct(product: any) {
    return this.elasticsearchService.index({
      index: 'products',
      // Xóa dòng 'body:', đưa document ra ngoài luôn
      document: {
        id: product._id,
        name: product.name,
        description: product.description,
        price: product.price,
      },
    });
  }

  // Hàm tìm kiếm (chúng ta sẽ dùng sau)
  async search(text: string) {
    // Thêm "as any" vào cuối object để TypeScript không báo lỗi đỏ
    return this.elasticsearchService.search({
      index: 'products',
      query: {
        multi_match: {
          query: text,
          fields: ['name', 'description'],
        },
      },
    } as any); 
  }
}