import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { HubsService } from './hubs.service';
import { Hub, HubDocument } from './schemas/hub.schema';
import { CreateHubDto } from './dto/create-hub.dto';
import { UpdateHubDto } from './dto/update-hub.dto';
import { QueryHubsDto } from './dto/query-hubs.dto';

describe('HubsService', () => {
  let service: HubsService;
  let model: Model<HubDocument>;

  const mockHub = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Test Hub',
    desc: 'Test Description',
    colorDisplay: '#FF5733',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockHubModel: any = jest.fn().mockImplementation((dto) => ({
    save: jest.fn().mockResolvedValue(mockHub),
  }));
  Object.assign(mockHubModel, {
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    countDocuments: jest.fn(),
    create: jest.fn(),
    exec: jest.fn(),
    schema: { paths: { name: {}, desc: {}, colorDisplay: {} } },
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HubsService,
        {
          provide: getModelToken(Hub.name),
          useValue: mockHubModel,
        },
      ],
    }).compile();

    service = module.get<HubsService>(HubsService);
    model = module.get<Model<HubDocument>>(getModelToken(Hub.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createHubDto: CreateHubDto = {
      name: 'New Hub',
      desc: 'New Description',
      colorDisplay: '#00FF00',
    };

    it('should create a new hub successfully', async () => {
      jest
        .spyOn(model, 'findOne')
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null);

      const saveMock = jest.fn().mockResolvedValue(mockHub);
      (model as any).mockImplementation(() => ({
        save: saveMock,
      }));

      const result = await service.create(createHubDto);

      expect(model.findOne).toHaveBeenCalledWith({ name: createHubDto.name });
      expect(model.findOne).toHaveBeenCalledWith({
        colorDisplay: createHubDto.colorDisplay,
      });
    });

    it('should throw ConflictException if hub name already exists', async () => {
      jest.spyOn(model, 'findOne').mockResolvedValueOnce(mockHub as any);

      await expect(service.create(createHubDto)).rejects.toThrow(
        new ConflictException('Hub already exists with this name'),
      );
    });

    it('should throw ConflictException if color already exists', async () => {
      jest
        .spyOn(model, 'findOne')
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(mockHub as any);

      await expect(service.create(createHubDto)).rejects.toThrow(
        new ConflictException('This color is already in use by another hub'),
      );
    });
  });

  describe('findAll', () => {
    const queryDto: QueryHubsDto = {
      page: 1,
      limit: 10,
    };

    it('should return paginated hubs', async () => {
      const mockHubs = [mockHub];
      const mockTotal = 1;

      const execMock = jest.fn().mockResolvedValue(mockHubs);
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
        data: mockHubs,
        total: mockTotal,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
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
    it('should return a hub by id', async () => {
      const execMock = jest.fn().mockResolvedValue(mockHub);
      jest.spyOn(model, 'findById').mockReturnValue({
        exec: execMock,
      } as any);

      const result = await service.findOne(mockHub._id);

      expect(model.findById).toHaveBeenCalledWith(mockHub._id);
      expect(result).toEqual(mockHub);
    });

    it('should throw NotFoundException if hub not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(model, 'findById').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(service.findOne('nonexistent-id')).rejects.toThrow(
        new NotFoundException('Hub not found'),
      );
    });
  });

  describe('update', () => {
    const updateHubDto: UpdateHubDto = {
      name: 'Updated Hub',
      desc: 'Updated Description',
    };

    it('should update a hub successfully', async () => {
      const updatedHub = { ...mockHub, ...updateHubDto };

      jest.spyOn(model, 'findOne').mockResolvedValue(null);

      const execMock = jest.fn().mockResolvedValue(updatedHub);
      jest.spyOn(model, 'findByIdAndUpdate').mockReturnValue({
        exec: execMock,
      } as any);

      const result = await service.update(mockHub._id, updateHubDto);

      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        mockHub._id,
        updateHubDto,
        { new: true },
      );
      expect(result).toEqual(updatedHub);
    });

    it('should throw ConflictException if updated name already exists', async () => {
      jest.spyOn(model, 'findOne').mockResolvedValue(mockHub as any);

      await expect(service.update(mockHub._id, updateHubDto)).rejects.toThrow(
        new ConflictException('Hub name already exists'),
      );
    });

    it('should throw ConflictException if updated color already exists', async () => {
      const updateDto: UpdateHubDto = {
        name: 'Different Name',
        colorDisplay: '#FF5733',
      };

      jest
        .spyOn(model, 'findOne')
        .mockResolvedValueOnce(null) // name check passes
        .mockResolvedValueOnce(mockHub as any); // color check fails

      await expect(service.update(mockHub._id, updateDto)).rejects.toThrow(
        new ConflictException('This color is already in use by another hub'),
      );
    });

    it('should throw NotFoundException if hub not found', async () => {
      jest.spyOn(model, 'findOne').mockResolvedValue(null);

      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(model, 'findByIdAndUpdate').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(
        service.update('nonexistent-id', updateHubDto),
      ).rejects.toThrow(new NotFoundException('Hub not found'));
    });
  });

  describe('remove', () => {
    it('should delete a hub successfully', async () => {
      const execMock = jest.fn().mockResolvedValue(mockHub);
      jest.spyOn(model, 'findByIdAndDelete').mockReturnValue({
        exec: execMock,
      } as any);

      await service.remove(mockHub._id);

      expect(model.findByIdAndDelete).toHaveBeenCalledWith(mockHub._id);
    });

    it('should throw NotFoundException if hub not found', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      jest.spyOn(model, 'findByIdAndDelete').mockReturnValue({
        exec: execMock,
      } as any);

      await expect(service.remove('nonexistent-id')).rejects.toThrow(
        new NotFoundException('Hub not found'),
      );
    });
  });
});
