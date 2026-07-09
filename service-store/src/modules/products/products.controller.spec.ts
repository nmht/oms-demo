import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { GatewayAuthService } from '../../auth/gateway-auth.service';

describe('ProductsController', () => {
  let controller: ProductsController;

  const productsService = {
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  const authService = {
    requireStoreAccess: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        { provide: ProductsService, useValue: productsService },
        { provide: GatewayAuthService, useValue: authService },
      ],
    }).compile();

    controller = module.get(ProductsController);
  });

  it('create should bind listed_at to storeId and check store access', async () => {
    productsService.create.mockResolvedValue({ id: 'p1' });

    const dto: any = { name: 'p' };
    const user = { id: 'u1', storeIds: ['store1'] } as any;
    const res = await controller.create('store1', dto, user);

    expect(authService.requireStoreAccess).toHaveBeenCalledWith(user, 'store1');
    expect(dto.listed_at).toBe('store1');
    expect(productsService.create).toHaveBeenCalledWith(dto, 'u1');
    expect(res.success).toBe(true);
  });

  it('list should require store access (sync) and return products', async () => {
    // No user.storeIds match → requireStoreAccess throws
    authService.requireStoreAccess.mockImplementation(() => {
      throw new ForbiddenException('You are not authorized for this store');
    });

    await expect(
      controller.list('store1', { id: 'u1', storeIds: [] } as any, {}),
    ).rejects.toBeInstanceOf(ForbiddenException);

    // Reset to passing
    authService.requireStoreAccess.mockImplementation(() => {});
    productsService.find.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      pages: 1,
    });

    const res = await controller.list(
      'store1',
      { id: 'u1', storeIds: ['store1'] } as any,
      { page: '1', limit: '10' },
    );

    expect(authService.requireStoreAccess).toHaveBeenCalled();
    expect(res.result).toHaveProperty('items');
  });

  it('findOne should enforce store scoping', async () => {
    authService.requireStoreAccess.mockImplementation(() => {});

    productsService.findOne.mockResolvedValue({
      listed_at: 'store2',
      isActive: true,
    });

    await expect(
      controller.findOne('store1', 'p1'),
    ).rejects.toBeInstanceOf(NotFoundException);

    productsService.findOne.mockResolvedValue({
      listed_at: 'store1',
      isActive: true,
    });

    const res = await controller.findOne('store1', 'p1');
    expect(res.success).toBe(true);
  });
});
