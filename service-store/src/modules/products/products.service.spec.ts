import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { ProductsService } from './products.service';
import { Product } from './schemas/product.schema';

describe('ProductsService', () => {
  let service: ProductsService;
  const model = {
    find: jest.fn(),
    countDocuments: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getModelToken(Product.name), useValue: model },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  it('create should set created_by/modified_by', async () => {
    const save = jest.fn().mockResolvedValue({ ok: true });
    const ctor = jest.fn().mockImplementation(() => ({ save }));
    (service as any).productModel = Object.assign(ctor, model);

    await service.create({ name: 'p' } as any, 'u1');
    expect(ctor).toHaveBeenCalledWith(
      expect.objectContaining({ created_by: 'u1', modified_by: 'u1' }),
    );
    expect(save).toHaveBeenCalled();
  });

  it('find should apply store scoping and pagination', async () => {
    const exec = jest.fn().mockResolvedValue([{ category_id: { name: 'c' } }]);
    const chain: any = {
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec,
    };
    model.find.mockReturnValue(chain);
    model.countDocuments.mockReturnValue({ exec: jest.fn().mockResolvedValue(1) });

    const res = await service.find('S1', {
      page: 2,
      limit: 10,
      category: new Types.ObjectId().toHexString(),
      publishedOnly: true,
      inStock: true,
      search: 'abc',
    });

    expect(model.find).toHaveBeenCalledWith(
      expect.objectContaining({ listed_at: 'S1', isActive: true, is_publish: true }),
    );
    expect(chain.skip).toHaveBeenCalledWith(10);
    expect(res.total).toBe(1);
    expect(res.items[0]).toHaveProperty('category');
  });
});

