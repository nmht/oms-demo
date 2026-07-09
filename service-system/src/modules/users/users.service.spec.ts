import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { User, UserDocument } from './schemas/user.schema';
import {
  UserRole,
  UserRoleDocument,
} from '../user-roles/schemas/user-role.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUsersDto } from './dto/query-users.dto';
import { Store } from '../stores/schemas/store.schema';
import { Page } from '../pages/schemas/page.schema';
import { Hub } from '../hubs/schemas/hub.schema';

describe('UsersService', () => {
  let service: UsersService;
  let userModel: Model<UserDocument>;
  let userRoleModel: Model<UserRoleDocument>;

  const mockUser = {
    _id: '507f1f77bcf86cd799439011',
    email: 'test@example.com',
    pwd: 'hashedpassword',
    role_ids: ['507f1f77bcf86cd799439013'],
    store_ids: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUserRole = {
    _id: '507f1f77bcf86cd799439012',
    user_id: '507f1f77bcf86cd799439011',
    role_id: { _id: '507f1f77bcf86cd799439013', name: 'Admin' },
    hub_id: { _id: '507f1f77bcf86cd799439014', name: 'Main Hub' },
  };

  const mockUserModel: any = jest.fn().mockImplementation((dto) => ({
    save: jest.fn().mockResolvedValue(mockUser),
  }));
  Object.assign(mockUserModel, {
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    countDocuments: jest.fn(),
    create: jest.fn(),
    exec: jest.fn(),
  });

  const mockUserRoleModel = {
    find: jest.fn(),
    findOne: jest.fn(),
    deleteMany: jest.fn(),
  };

  const mockStoreModel = {
    findById: jest.fn(),
    find: jest.fn(),
    updateOne: jest.fn(),
  };

  const mockPageModel = {
    findById: jest.fn(),
    find: jest.fn(),
  };

  const mockHubModel = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
        {
          provide: getModelToken(UserRole.name),
          useValue: mockUserRoleModel,
        },
        {
          provide: getModelToken(Store.name),
          useValue: mockStoreModel,
        },
        {
          provide: getModelToken(Page.name),
          useValue: mockPageModel,
        },
        {
          provide: getModelToken(Hub.name),
          useValue: mockHubModel,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    userModel = module.get<Model<UserDocument>>(getModelToken(User.name));
    userRoleModel = module.get<Model<UserRoleDocument>>(
      getModelToken(UserRole.name),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createUserDto: CreateUserDto = {
      email: 'newuser@example.com',
      pwd: 'password123',
      role_ids: ['507f1f77bcf86cd799439013'],
    };

    it('should create a new user successfully', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(null);

      const saveMock = jest.fn().mockResolvedValue(mockUser);
      mockUserModel.constructor = jest.fn().mockImplementation(() => ({
        save: saveMock,
      }));

      const result = await service.create(createUserDto);

      expect(userModel.findOne).toHaveBeenCalledWith({
        email: createUserDto.email,
      });
    });

    it('should throw ConflictException if email already exists', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValue(mockUser as any);

      await expect(service.create(createUserDto)).rejects.toThrow(
        new ConflictException('User already exists with this email'),
      );
    });
  });

  describe('findAll', () => {
    const queryDto: QueryUsersDto = {
      page: 1,
      limit: 10,
    };

    it('should return paginated users with roles', async () => {
      const mockUsers = [mockUser];
      const mockTotal = 1;

      const populateMock = jest.fn().mockReturnThis();
      const sortMock = jest.fn().mockReturnThis();
      const skipMock = jest.fn().mockReturnThis();
      const limitMock = jest.fn().mockReturnThis();
      const leanMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(mockUsers);
      const countExecMock = jest.fn().mockResolvedValue(mockTotal);

      jest.spyOn(userModel, 'countDocuments').mockReturnValue({
        exec: countExecMock,
      } as any);

      jest.spyOn(userModel, 'find').mockReturnValue({
        populate: populateMock,
        sort: sortMock,
        skip: skipMock,
        limit: limitMock,
        lean: leanMock,
        exec: execMock,
      } as any);

      const userRoleExecMock = jest.fn().mockResolvedValue([mockUserRole]);
      jest.spyOn(userRoleModel, 'find').mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: userRoleExecMock,
      } as any);

      const result = await service.findAll(queryDto);

      expect(result.data).toBeDefined();
      expect(result.total).toBe(mockTotal);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });
  });

  describe('findOne', () => {
    it('should return a user by id', async () => {
      const populateMock = jest.fn().mockReturnThis();
      const leanMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(mockUser);

      jest.spyOn(userModel, 'findById').mockReturnValue({
        populate: populateMock,
        lean: leanMock,
        exec: execMock,
      } as any);

      const result = await service.findOne(mockUser._id);

      expect(userModel.findById).toHaveBeenCalledWith(mockUser._id, undefined);
      expect(result).toBeDefined();
    });

    it('should throw NotFoundException if user not found', async () => {
      const populateMock = jest.fn().mockReturnThis();
      const leanMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(null);

      jest.spyOn(userModel, 'findById').mockReturnValue({
        populate: populateMock,
        lean: leanMock,
        exec: execMock,
      } as any);

      await expect(service.findOne('nonexistent-id')).rejects.toThrow(
        new NotFoundException('User not found'),
      );
    });
  });

  describe('update', () => {
    const updateUserDto: UpdateUserDto = {
      email: 'updated@example.com',
    };

    it('should update a user successfully', async () => {
      const updatedUser = { ...mockUser, ...updateUserDto };

      jest.spyOn(userModel, 'findById').mockResolvedValue(mockUser as any);

      const populateMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(updatedUser);

      jest.spyOn(userModel, 'findByIdAndUpdate').mockReturnValue({
        populate: populateMock,
        exec: execMock,
      } as any);

      const result = await service.update(mockUser._id, updateUserDto);

      expect(userModel.findByIdAndUpdate).toHaveBeenCalledWith(
        mockUser._id,
        updateUserDto,
        { new: true },
      );
      expect(result).toEqual(updatedUser);
    });

    it('should throw NotFoundException if user not found', async () => {
      jest.spyOn(userModel, 'findById').mockResolvedValue(null);

      await expect(
        service.update('nonexistent-id', updateUserDto),
      ).rejects.toThrow(new NotFoundException('User not found'));
    });

    it('should throw ConflictException if updated email already exists', async () => {
      const updateDto: UpdateUserDto = {
        email: 'existing@example.com',
      };

      const existingUser = { ...mockUser, email: 'existing@example.com' };

      jest.spyOn(userModel, 'findById').mockResolvedValue(mockUser as any);
      jest.spyOn(userModel, 'findOne').mockResolvedValue(existingUser as any);

      await expect(service.update(mockUser._id, updateDto)).rejects.toThrow(
        new ConflictException('Email already in use by another user'),
      );
    });
  });

  describe('findProfile', () => {
    it('should return user profile with roles', async () => {
      const leanMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(mockUser);

      jest.spyOn(userModel, 'findById').mockReturnValue({
        lean: leanMock,
        exec: execMock,
      } as any);

      const userRoleExecMock = jest.fn().mockResolvedValue([mockUserRole]);
      jest.spyOn(userRoleModel, 'find').mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: userRoleExecMock,
      } as any);

      const result = await service.findProfile(mockUser._id);

      expect(result).toBeDefined();
    });

    it('should throw NotFoundException if user not found', async () => {
      const leanMock = jest.fn().mockReturnThis();
      const execMock = jest.fn().mockResolvedValue(null);

      jest.spyOn(userModel, 'findById').mockReturnValue({
        lean: leanMock,
        exec: execMock,
      } as any);

      await expect(service.findProfile('nonexistent-id')).rejects.toThrow(
        new NotFoundException('User not found'),
      );
    });
  });

  describe('remove', () => {
    it('should delete a user and cascade delete user roles', async () => {
      const execMock = jest.fn().mockResolvedValue(mockUser);
      jest.spyOn(userModel, 'findByIdAndDelete').mockReturnValue({
        exec: execMock,
      } as any);

      const deleteExecMock = jest.fn().mockResolvedValue({ deletedCount: 1 });
      jest.spyOn(userRoleModel, 'deleteMany').mockReturnValue({
        exec: deleteExecMock,
      } as any);

      await service.remove(mockUser._id);

      expect(userModel.findByIdAndDelete).toHaveBeenCalledWith(mockUser._id);
      expect(userRoleModel.deleteMany).toHaveBeenCalledWith({
        user_id: mockUser._id,
      });
    });

    it('should throw NotFoundException if user not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(userModel, 'findByIdAndDelete').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(service.remove('nonexistent-id')).rejects.toThrow(
        new NotFoundException('User not found'),
      );
    });
  });
});
