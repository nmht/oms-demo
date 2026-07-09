import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { RolesService } from './roles.service';
import { Role, RoleDocument } from './schemas/role.schema';
import { HubsService } from '../hubs/hubs.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { QueryRolesDto } from './dto/query-roles.dto';

describe('RolesService', () => {
  let service: RolesService;
  let model: Model<RoleDocument>;
  let hubsService: HubsService;

  const mockRole = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Admin',
    desc: 'Administrator role',
    colorDisplay: '#FF5733',
    hub_id: '507f1f77bcf86cd799439012',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockHub = {
    _id: '507f1f77bcf86cd799439012',
    name: 'Main Hub',
    desc: 'Main hub',
    colorDisplay: '#00FF00',
  };

  const mockRoleModel: any = jest.fn().mockImplementation(() => ({
    save: jest.fn().mockResolvedValue(mockRole),
  }));
  Object.assign(mockRoleModel, {
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    countDocuments: jest.fn(),
    create: jest.fn(),
    exec: jest.fn(),
    schema: { paths: { name: {}, desc: {}, colorDisplay: {}, hub_id: {} } },
  });

  const mockHubsService = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesService,
        {
          provide: getModelToken(Role.name),
          useValue: mockRoleModel,
        },
        {
          provide: HubsService,
          useValue: mockHubsService,
        },
      ],
    }).compile();

    service = module.get<RolesService>(RolesService);
    model = module.get<Model<RoleDocument>>(getModelToken(Role.name));
    hubsService = module.get<HubsService>(HubsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createRoleDto: CreateRoleDto = {
      name: 'New Role',
      desc: 'New role description',
      colorDisplay: '#0000FF',
      hub_id: '507f1f77bcf86cd799439012',
    };

    it('should create a new role successfully', async () => {
      jest
        .spyOn(model, 'findOne')
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null);
      mockHubsService.findOne.mockResolvedValue(mockHub);

      const saveMock = jest.fn().mockResolvedValue(mockRole);
      mockRoleModel.constructor = jest.fn().mockImplementation(() => ({
        save: saveMock,
      }));

      const result = await service.create(createRoleDto);

      expect(model.findOne).toHaveBeenCalledWith({ name: createRoleDto.name });
      expect(hubsService.findOne).toHaveBeenCalledWith(createRoleDto.hub_id);
    });

    it('should throw ConflictException if role name already exists', async () => {
      jest.spyOn(model, 'findOne').mockResolvedValue(mockRole as any);

      await expect(service.create(createRoleDto)).rejects.toThrow(
        new ConflictException('Role already exists with this name'),
      );
    });

    it('should throw ConflictException if color already exists', async () => {
      jest
        .spyOn(model, 'findOne')
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(mockRole as any);
      mockHubsService.findOne.mockResolvedValue(mockHub);

      await expect(service.create(createRoleDto)).rejects.toThrow(
        new ConflictException('This color is already in use by another role'),
      );
    });

    it('should validate hub_id if provided', async () => {
      jest.spyOn(model, 'findOne').mockResolvedValue(null);
      mockHubsService.findOne.mockRejectedValue(
        new NotFoundException('Hub not found'),
      );

      await expect(service.create(createRoleDto)).rejects.toThrow(
        new NotFoundException('Hub not found'),
      );
    });
  });

  describe('findAll', () => {
    const queryDto: QueryRolesDto = {
      page: 1,
      limit: 10,
    };

    it('should return paginated roles with hub transformation', async () => {
      const mockRoles = [
        {
          ...mockRole,
          hub_id: { _id: mockHub._id, name: mockHub.name },
        },
      ];
      const mockTotal = 1;

      const populateMock = jest.fn().mockReturnThis();
      const sortMock = jest.fn().mockReturnThis();
      const skipMock = jest.fn().mockReturnThis();
      const limitMock = jest.fn().mockReturnThis();
      const leanMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(mockRoles);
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
      expect((result.data[0] as any).hub).toBe(mockHub.name);
      expect((result.data[0] as any).hub_id).toBeUndefined();
      expect(result.total).toBe(mockTotal);
    });
  });

  describe('findOne', () => {
    it('should return a role by id', async () => {
      const populateMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(mockRole);

      jest.spyOn(model, 'findById').mockReturnValue({
        populate: populateMock,
        exec: execMock,
      } as any);

      const result = await service.findOne(mockRole._id);

      expect(model.findById).toHaveBeenCalledWith(mockRole._id);
      expect(result).toEqual(mockRole);
    });

    it('should throw NotFoundException if role not found', async () => {
      const populateMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(null);

      jest.spyOn(model, 'findById').mockReturnValue({
        populate: populateMock,
        exec: execMock,
      } as any);

      await expect(service.findOne('nonexistent-id')).rejects.toThrow(
        new NotFoundException('Role not found'),
      );
    });
  });

  describe('findByName', () => {
    it('should return a role by name', async () => {
      const populateMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(mockRole);

      jest.spyOn(model, 'findOne').mockReturnValue({
        populate: populateMock,
        exec: execMock,
      } as any);

      const result = await service.findByName(mockRole.name);

      expect(model.findOne).toHaveBeenCalledWith({ name: mockRole.name });
      expect(result).toEqual(mockRole);
    });

    it('should return null if role not found', async () => {
      const populateMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(null);

      jest.spyOn(model, 'findOne').mockReturnValue({
        populate: populateMock,
        exec: execMock,
      } as any);

      const result = await service.findByName('NonExistent');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    const updateRoleDto: UpdateRoleDto = {
      name: 'Updated Role',
      desc: 'Updated description',
    };

    it('should update a role successfully', async () => {
      const updatedRole = { ...mockRole, ...updateRoleDto };

      jest.spyOn(model, 'findOne').mockResolvedValue(null);

      const populateMock = jest.fn().mockReturnThis();
      const findExecMock = jest.fn().mockResolvedValue(mockRole);

      jest.spyOn(model, 'findById').mockReturnValue({
        populate: populateMock,
        exec: findExecMock,
      } as any);

      const execMock = jest.fn().mockResolvedValue(updatedRole);
      jest.spyOn(model, 'findByIdAndUpdate').mockReturnValue({
        exec: execMock,
      } as any);

      const result = await service.update(mockRole._id, updateRoleDto);

      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        mockRole._id,
        updateRoleDto,
        { new: true },
      );
      expect(result).toEqual(updatedRole);
    });

    it('should throw ConflictException if updated name already exists', async () => {
      jest.spyOn(model, 'findOne').mockResolvedValue(mockRole as any);

      await expect(service.update(mockRole._id, updateRoleDto)).rejects.toThrow(
        new ConflictException('Role name already exists'),
      );
    });

    it('should throw ConflictException if hub_id is the same', async () => {
      const updateDto: UpdateRoleDto = {
        hub_id: mockRole.hub_id,
      };

      jest.spyOn(model, 'findOne').mockResolvedValue(null);

      const populateMock = jest.fn().mockReturnThis();
      const findExecMock = jest.fn().mockResolvedValue(mockRole);

      jest.spyOn(model, 'findById').mockReturnValue({
        populate: populateMock,
        exec: findExecMock,
      } as any);

      await expect(service.update(mockRole._id, updateDto)).rejects.toThrow(
        new ConflictException(
          'New hub_id must be different from the current one',
        ),
      );
    });
  });

  describe('remove', () => {
    it('should delete a role successfully', async () => {
      const execMock = jest.fn().mockResolvedValue(mockRole);
      jest.spyOn(model, 'findByIdAndDelete').mockReturnValue({
        exec: execMock,
      } as any);

      await service.remove(mockRole._id);

      expect(model.findByIdAndDelete).toHaveBeenCalledWith(mockRole._id);
    });

    it('should throw NotFoundException if role not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(model, 'findByIdAndDelete').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(service.remove('nonexistent-id')).rejects.toThrow(
        new NotFoundException('Role not found'),
      );
    });
  });
});
