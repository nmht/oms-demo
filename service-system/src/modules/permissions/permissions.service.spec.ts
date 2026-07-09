import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { Permission, PermissionDocument } from './schemas/permission.schema';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { QueryPermissionsDto } from './dto/query-permissions.dto';

describe('PermissionsService', () => {
  let service: PermissionsService;
  let model: Model<PermissionDocument>;

  const mockPermission = {
    _id: '507f1f77bcf86cd799439011',
    name: 'read:users',
    desc: 'Read users permission',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPermissionModel: any = jest.fn().mockImplementation(() => ({
    save: jest.fn().mockResolvedValue(mockPermission),
  }));

  Object.assign(mockPermissionModel, {
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    countDocuments: jest.fn(),
    create: jest.fn(),
    exec: jest.fn(),
    schema: { paths: { name: {}, desc: {} } },
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PermissionsService,
        {
          provide: getModelToken(Permission.name),
          useValue: mockPermissionModel,
        },
      ],
    }).compile();

    service = module.get<PermissionsService>(PermissionsService);
    model = module.get<Model<PermissionDocument>>(getModelToken(Permission.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createPermissionDto: CreatePermissionDto = {
      name: 'write:users',
      desc: 'Write users permission',
    };

    it('should create a new permission successfully', async () => {
      jest.spyOn(model, 'findOne').mockResolvedValue(null);

      const saveMock = jest.fn().mockResolvedValue(mockPermission);
      mockPermissionModel.constructor = jest.fn().mockImplementation(() => ({
        save: saveMock,
      }));

      const result = await service.create(createPermissionDto);

      expect(model.findOne).toHaveBeenCalledWith({ name: createPermissionDto.name });
    });

    it('should throw ConflictException if permission name already exists', async () => {
      jest.spyOn(model, 'findOne').mockResolvedValue(mockPermission as any);

      await expect(service.create(createPermissionDto)).rejects.toThrow(
        new ConflictException('Permission already exists with this name'),
      );
    });
  });

  describe('findAll', () => {
    const queryDto: QueryPermissionsDto = {
      page: 1,
      limit: 10,
    };

    it('should return paginated permissions', async () => {
      const mockPermissions = [mockPermission];
      const mockTotal = 1;

      const execMock = jest.fn().mockResolvedValue(mockPermissions);
      const countExecMock = jest.fn().mockResolvedValue(mockTotal);

      jest.spyOn(model, 'countDocuments').mockReturnValue({
        exec: countExecMock,
      } as any);

      jest.spyOn(model, 'find').mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: execMock,
      } as any);

      const result = await service.findAll(queryDto);

      expect(result).toEqual({
        data: mockPermissions,
        total: mockTotal,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });

    it('should apply regex filter for string fields', async () => {
      const mockPermissions = [mockPermission];
      const mockTotal = 1;

      const execMock = jest.fn().mockResolvedValue(mockPermissions);
      const countExecMock = jest.fn().mockResolvedValue(mockTotal);

      jest.spyOn(model, 'countDocuments').mockReturnValue({
        exec: countExecMock,
      } as any);

      jest.spyOn(model, 'find').mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: execMock,
      } as any);

      const queryDtoWithFilter: QueryPermissionsDto = { filter: { name: 'read' }, page: 1, limit: 10 };

      await service.findAll(queryDtoWithFilter);

      expect(model.countDocuments).toHaveBeenCalledWith({
        name: { $regex: /read/i },
      });
      expect(model.find).toHaveBeenCalledWith(
        { name: { $regex: /read/i } },
        expect.anything(),
      );
    });

    it('should handle empty results', async () => {
      const execMock = jest.fn().mockResolvedValue([]);
      const countExecMock = jest.fn().mockResolvedValue(0);

      jest.spyOn(model, 'countDocuments').mockReturnValue({
        exec: countExecMock,
      } as any);

      jest.spyOn(model, 'find').mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: execMock,
      } as any);

      const result = await service.findAll(queryDto);

      expect(result.data).toEqual([]);
      expect(result.total).toBe(0);
    });
  });

  describe('findOne', () => {
    it('should return a permission by id', async () => {
      const execMock = jest.fn().mockResolvedValue(mockPermission);
      jest.spyOn(model, 'findById').mockReturnValue({
        exec: execMock,
      } as any);

      const result = await service.findOne(mockPermission._id);

      expect(model.findById).toHaveBeenCalledWith(mockPermission._id);
      expect(result).toEqual(mockPermission);
    });

    it('should throw NotFoundException if permission not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(model, 'findById').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(service.findOne('nonexistent-id')).rejects.toThrow(
        new NotFoundException('Permission not found'),
      );
    });
  });

  describe('findByName', () => {
    it('should return a permission by name', async () => {
      const execMock = jest.fn().mockResolvedValue(mockPermission);
      jest.spyOn(model, 'findOne').mockReturnValue({
        exec: execMock,
      } as any);

      const result = await service.findByName(mockPermission.name);

      expect(model.findOne).toHaveBeenCalledWith({ name: mockPermission.name });
      expect(result).toEqual(mockPermission);
    });

    it('should return null if permission not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(model, 'findOne').mockReturnValue({
        exec: execMock,
      } as any);

      const result = await service.findByName('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    const updatePermissionDto: UpdatePermissionDto = {
      name: 'update:users',
      desc: 'Updated description',
    };

    it('should update a permission successfully', async () => {
      const updatedPermission = { ...mockPermission, ...updatePermissionDto };

      jest.spyOn(model, 'findOne').mockResolvedValue(null);

      const execMock = jest.fn().mockResolvedValue(updatedPermission);
      jest.spyOn(model, 'findByIdAndUpdate').mockReturnValue({
        exec: execMock,
      } as any);

      const result = await service.update(mockPermission._id, updatePermissionDto);

      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        mockPermission._id,
        updatePermissionDto,
        { new: true },
      );
      expect(result).toEqual(updatedPermission);
    });

    it('should throw ConflictException if updated name already exists', async () => {
      jest.spyOn(model, 'findOne').mockResolvedValue(mockPermission as any);

      await expect(service.update(mockPermission._id, updatePermissionDto)).rejects.toThrow(
        new ConflictException('Permission name already exists'),
      );
    });

    it('should throw NotFoundException if permission not found', async () => {
      jest.spyOn(model, 'findOne').mockResolvedValue(null);

      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(model, 'findByIdAndUpdate').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(service.update('nonexistent-id', updatePermissionDto)).rejects.toThrow(
        new NotFoundException('Permission not found'),
      );
    });
  });

  describe('remove', () => {
    it('should delete a permission successfully', async () => {
      const execMock = jest.fn().mockResolvedValue(mockPermission);
      jest.spyOn(model, 'findByIdAndDelete').mockReturnValue({
        exec: execMock,
      } as any);

      await service.remove(mockPermission._id);

      expect(model.findByIdAndDelete).toHaveBeenCalledWith(mockPermission._id);
    });

    it('should throw NotFoundException if permission not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(model, 'findByIdAndDelete').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(service.remove('nonexistent-id')).rejects.toThrow(
        new NotFoundException('Permission not found'),
      );
    });
  });
});

