import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { ProductsService } from '../src/modules/products/products.service';
import mongoose from 'mongoose';

describe('service-store integration: Products', () => {
  let app: INestApplication;
  let productsService: ProductsService;

  beforeAll(async () => {
    // Ensure integration tests run against dedicated Mongo instance
    process.env.MONGODB_URI_STORE =
      process.env.MONGODB_URI_STORE ||
      'mongodb://root:example@localhost:27099/store_test_db?authSource=admin';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    productsService = app.get(ProductsService);
  });

  afterAll(async () => {
    await app.close();
    await mongoose.disconnect();
  });

  afterEach(async () => {
    const db = mongoose.connection.db;
    if (db) {
      const collections = await db.collections();
      await Promise.all(collections.map((c) => c.deleteMany({}))); // fast cleanup
    }
  });

  it('creates a product and lists by store code', async () => {
    const created: any = await productsService.create(
      {
        name: 'P1',
        price: 10,
        desc: 'D',
        listed_at: 'S1',
        isActive: true,
        is_publish: true,
      } as any,
      'u1',
    );

    expect(created).toBeTruthy();

    const res = await productsService.find('S1', {
      page: 1,
      limit: 10,
      publishedOnly: true,
    });

    expect(res.total).toBeGreaterThanOrEqual(1);
    expect(res.items[0]).toHaveProperty('listed_at', 'S1');
  });
});

