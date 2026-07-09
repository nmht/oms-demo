import { Test, TestingModule } from '@nestjs/testing';
import {
  CanActivate,
  ExecutionContext,
  INestApplication,
} from '@nestjs/common';
import request from 'supertest';
import mongoose from 'mongoose';
import { AppModule } from '../src/app.module';
import { GatewayAuthService } from '../src/auth/gateway-auth.service';
import { GatewayAuthGuard } from '../src/auth/gateway-auth.guard';

const STORE_ID = 'store_abc123';

describe('service-store e2e: Products (direct)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.MONGODB_URI_STORE =
      process.env.MONGODB_URI_STORE ||
      'mongodb://root:example@localhost:27099/store_test_db?authSource=admin';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(GatewayAuthService)
      .useValue({
        requireStoreAccess: jest.fn().mockReturnValue(undefined),
      })
      .overrideGuard(GatewayAuthGuard)
      .useValue({
        canActivate: (ctx: ExecutionContext) => {
          const req = ctx.switchToHttp().getRequest();
          req.user = {
            id: 'u1',
            storeIds: [STORE_ID],
            activeStoreId: STORE_ID,
          };
          return true;
        },
      } as CanActivate)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await mongoose.disconnect();
  });

  afterEach(async () => {
    const db = mongoose.connection.db;
    if (db) {
      const collections = await db.collections();
      await Promise.all(collections.map((c) => c.deleteMany({})));
    }
  });

  it(`POST /store/:storeId/products creates product`, async () => {
    const res = await request(app.getHttpServer())
      .post(`/store/${STORE_ID}/products`)
      .send({
        name: 'P1',
        price: 10,
        desc: 'D',
        stock_quantity: 5,
        category_id: [],
        isActive: true,
        is_publish: true,
      })
      .expect(201);

    expect(res.body).toHaveProperty('success', true);
    expect(res.body.result).toHaveProperty('listed_at', STORE_ID);
  });

  it(`GET /store/:storeId/products lists products`, async () => {
    // Seed directly
    await mongoose.connection.collection('products').insertOne({
      name: 'P1',
      price: 10,
      desc: 'D',
      listed_at: STORE_ID,
      isActive: true,
      is_publish: true,
      created_by: 'u1',
      modified_by: 'u1',
    });

    const res = await request(app.getHttpServer())
      .get(`/store/${STORE_ID}/products`)
      .query({ page: '1', limit: '10' })
      .expect(200);

    expect(res.body).toHaveProperty('success', true);
    expect(res.body.result).toHaveProperty('items');
    expect(res.body.result.items.length).toBeGreaterThanOrEqual(1);
  });
});
