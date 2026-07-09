import { Test, TestingModule } from '@nestjs/testing';
import { HubsController } from './hubs.controller';
import { HubsService } from './hubs.service';
import { CreateHubDto } from './dto/create-hub.dto';
import { UpdateHubDto } from './dto/update-hub.dto';
import { QueryHubsDto } from './dto/query-hubs.dto';
// import { GatewayAuthGuard } from '../../auth/gateway-auth.guard';
import { ExecutionContext } from '@nestjs/common';

describe('HubsController', () => {
  let controller: HubsController;
  let service: HubsService;

  const mockHub = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Test Hub',
    desc: 'Test Description',
    colorDisplay: '#FF5733',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockHubsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  const mockAuthGuard = {
    canActivate: (context: ExecutionContext) => {
      return true;
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HubsController],
      providers: [
        {
          provide: HubsService,
          useValue: mockHubsService,
        },
      ],
    })
      // .overrideGuard(GatewayAuthGuard)
      // .useValue(mockAuthGuard)
      .compile();

    controller = module.get<HubsController>(HubsController);
    service = module.get<HubsService>(HubsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    const createHubDto: CreateHubDto = {
      name: 'New Hub',
      desc: 'New Description',
      colorDisplay: '#00FF00',
    };

    it('should create a new hub', async () => {
      mockHubsService.create.mockResolvedValue(mockHub);

      const result = await controller.create(createHubDto);

      expect(service.create).toHaveBeenCalledWith(createHubDto);
      expect(result.message).toBe('Hub created successfully');
      expect(result.result).toEqual(mockHub);
      expect(result.success).toBe(true);
    });
  });

  describe('findAll', () => {
    const queryDto: QueryHubsDto = {
      page: 1,
      limit: 10,
    };

    const filter = {};

    it('should return all hubs with pagination', async () => {
      const paginatedResult = {
        data: [mockHub],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      mockHubsService.findAll.mockResolvedValue(paginatedResult);

      const result = await controller.findAll(queryDto, filter);

      expect(service.findAll).toHaveBeenCalledWith({
        ...queryDto,
        filter,
      });
      expect(result.message).toBe('Hubs retrieved successfully');
      expect(result.result).toEqual(paginatedResult);
      expect(result.success).toBe(true);
    });
  });

  describe('findOne', () => {
    it('should return a single hub', async () => {
      mockHubsService.findOne.mockResolvedValue(mockHub);

      const result = await controller.findOne(mockHub._id);

      expect(service.findOne).toHaveBeenCalledWith(mockHub._id);
      expect(result.message).toBe('Hub retrieved successfully');
      expect(result.result).toEqual(mockHub);
      expect(result.success).toBe(true);
    });
  });

  describe('update (PATCH)', () => {
    const updateHubDto: UpdateHubDto = {
      name: 'Updated Hub',
      desc: 'Updated Description',
    };

    it('should update a hub with PATCH', async () => {
      const updatedHub = { ...mockHub, ...updateHubDto };
      mockHubsService.update.mockResolvedValue(updatedHub);

      const result = await controller.update(mockHub._id, updateHubDto);

      expect(service.update).toHaveBeenCalledWith(mockHub._id, updateHubDto);
      expect(result.message).toBe('Hub updated successfully');
      expect(result.result).toEqual(updatedHub);
      expect(result.success).toBe(true);
    });
  });

  describe('replace (PUT)', () => {
    const updateHubDto: UpdateHubDto = {
      name: 'Replaced Hub',
      desc: 'Replaced Description',
      colorDisplay: '#0000FF',
    };

    it('should replace a hub with PUT', async () => {
      const replacedHub = { ...mockHub, ...updateHubDto };
      mockHubsService.update.mockResolvedValue(replacedHub);

      const result = await controller.replace(mockHub._id, updateHubDto);

      expect(service.update).toHaveBeenCalledWith(mockHub._id, updateHubDto);
      expect(result.message).toBe('Hub updated successfully');
      expect(result.result).toEqual(replacedHub);
      expect(result.success).toBe(true);
    });
  });

  describe('remove', () => {
    it('should delete a hub', async () => {
      mockHubsService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(mockHub._id);

      expect(service.remove).toHaveBeenCalledWith(mockHub._id);
      expect(result.message).toBe('Hub deleted successfully');
      expect(result.result).toBeNull();
      expect(result.success).toBe(true);
    });
  });
});
