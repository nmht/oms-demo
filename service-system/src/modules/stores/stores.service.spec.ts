import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { StoresService } from './stores.service';
import { Store, StoreDocument } from './schemas/store.schema';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { QueryStoresDto } from './dto/query-stores.dto';

describe('StoresService', () => {
  let service: StoresService;
  let model: Model<StoreDocument>;

  const mockStore = {
    _id: '507f1f77bcf86cd799439011',
    code: 'STORE001',
    name: 'Test Store',
    desc: 'Test store description',
    shop_ids: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockStoreModel: any = jest.fn().mockImplementation((dto) => ({
    save: jest.fn().mockResolvedValue(mockStore),
  }));
  Object.assign(mockStoreModel, {
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    countDocuments: jest.fn(),
    create: jest.fn(),
    exec: jest.fn(),
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StoresService,
        {
          provide: getModelToken(Store.name),
          useValue: mockStoreModel,
        },
      ],
    }).compile();

    service = module.get<StoresService>(StoresService);
    model = module.get<Model<StoreDocument>>(getModelToken(Store.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createStoreDto: CreateStoreDto = {
      code: 'STORE0',
      name: 'New Store',
      desc: 'New store description',
    };

    it('should create a new store successfully', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(model, 'findOne').mockReturnValue({
        exec: execMock,
      } as any);

      const saveMock = jest.fn().mockResolvedValue(mockStore);
      mockStoreModel.constructor = jest.fn().mockImplementation(() => ({
        save: saveMock,
      }));

      const result = await service.create(createStoreDto);

      expect(model.findOne).toHaveBeenCalledWith({ code: createStoreDto.code });
      expect(model.findOne).toHaveBeenCalledWith({ name: createStoreDto.name });
    });

    it('should throw ConflictException if store code already exists', async () => {
      const execMock = jest.fn().mockResolvedValue(mockStore);
      jest.spyOn(model, 'findOne').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(service.create(createStoreDto)).rejects.toThrow(
        new ConflictException(
          `Store with code '${createStoreDto.code}' already exists.`,
        ),
      );
    });

    it('should throw ConflictException if store name already exists', async () => {
      const execMock = jest
        .fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(mockStore);

      jest.spyOn(model, 'findOne').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(service.create(createStoreDto)).rejects.toThrow(
        new ConflictException(
          `Store with name '${createStoreDto.name}' already exists.`,
        ),
      );
    });
  });

  describe('findAll', () => {
    const queryDto: QueryStoresDto = {
      page: 1,
      limit: 10,
    };

    it('should return paginated stores with shops transformation', async () => {
      const mockStores = [mockStore];
      const mockTotal = 1;

      const populateMock = jest.fn().mockReturnThis();
      const sortMock = jest.fn().mockReturnThis();
      const skipMock = jest.fn().mockReturnThis();
      const limitMock = jest.fn().mockReturnThis();
      const leanMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(mockStores);
      const countExecMock = jest.fn().mockResolvedValue(mockTotal);

      jest.spyOn(model, 'countDocuments').mockReturnValue({
        exec: countExecMock,
      } as any);

      jest.spyOn(model, 'find').mockReturnValue({
        populate: populateMock,
        sort: sortMock,
        skip: skipMock,
        limit: limitMock,
        lean: leanMock,
        exec: execMock,
      } as any);

      const result = await service.findAll(queryDto);

      expect(result.data).toBeDefined();
      expect(result.total).toBe(mockTotal);
    });
  });

  describe('findOne', () => {
    it('should return a store by id', async () => {
      const execMock = jest.fn().mockResolvedValue(mockStore);
      jest.spyOn(model, 'findById').mockReturnValue({
        exec: execMock,
      } as any);

      const result = await service.findOne(mockStore._id);

      expect(model.findById).toHaveBeenCalledWith(mockStore._id);
      expect(result).toEqual(mockStore);
    });

    it('should throw NotFoundException if store not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(model, 'findById').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(service.findOne('nonexistent-id')).rejects.toThrow(
        new NotFoundException('Store with ID nonexistent-id not found'),
      );
    });
  });

  describe('update', () => {
    const updateStoreDto: UpdateStoreDto = {
      name: 'Updated Store',
      desc: 'Updated store description',
    };

    it('should update a store successfully', async () => {
      const updatedStore = { ...mockStore, ...updateStoreDto };

      const findExecMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(model, 'findOne').mockReturnValue({
        exec: findExecMock,
      } as any);

      const execMock = jest.fn().mockResolvedValue(updatedStore);
      jest.spyOn(model, 'findByIdAndUpdate').mockReturnValue({
        exec: execMock,
      } as any);

      const result = await service.update(mockStore._id, updateStoreDto);

      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        mockStore._id,
        updateStoreDto,
        { new: true },
      );
      expect(result).toEqual(updatedStore);
    });

    it('should throw ConflictException if updated code already exists', async () => {
      const updateDto: UpdateStoreDto = {
        code: 'EXISTING',
      };

      const execMock = jest.fn().mockResolvedValue(mockStore);
      jest.spyOn(model, 'findOne').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(service.update(mockStore._id, updateDto)).rejects.toThrow(
        new ConflictException(
          `Store with code '${updateDto.code}' already exists.`,
        ),
      );
    });

    it('should throw ConflictException if updated name already exists', async () => {
      const updateDto: UpdateStoreDto = {
        name: 'Existing Name',
      };

      const execMock = jest.fn().mockResolvedValue(mockStore);
      jest.spyOn(model, 'findOne').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(service.update(mockStore._id, updateDto)).rejects.toThrow(
        new ConflictException(
          `Store with name '${updateDto.name}' already exists.`,
        ),
      );
    });

    it('should throw NotFoundException if store not found', async () => {
      const findExecMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(model, 'findOne').mockReturnValue({
        exec: findExecMock,
      } as any);

      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(model, 'findByIdAndUpdate').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(
        service.update('nonexistent-id', updateStoreDto),
      ).rejects.toThrow(
        new NotFoundException('Store with ID nonexistent-id not found'),
      );
    });
  });

  describe('remove', () => {
    it('should delete a store successfully', async () => {
      const execMock = jest.fn().mockResolvedValue(mockStore);
      jest.spyOn(model, 'findByIdAndDelete').mockReturnValue({
        exec: execMock,
      } as any);

      const result = await service.remove(mockStore._id);

      expect(model.findByIdAndDelete).toHaveBeenCalledWith(mockStore._id);
      expect(result).toEqual(mockStore);
    });
  });
});
