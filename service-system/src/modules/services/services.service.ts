import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Service, ServiceDocument } from './schemas/service.schema';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@Injectable()
export class ServicesService {
  constructor(@InjectModel(Service.name) private serviceModel: Model<ServiceDocument>) {}

  async create(createServiceDto: CreateServiceDto): Promise<Service> {
    // Check if service already exists
    const existingService = await this.serviceModel.findOne({
      name: createServiceDto.name,
    });
    if (existingService) {
      throw new ConflictException('Service already exists with this name');
    }

    const createdService = new this.serviceModel(createServiceDto);
    return createdService.save();
  }

  async findAll(): Promise<Service[]> {
    return this.serviceModel
      .find()
      .populate('created_by')
      .populate('modified_by')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<Service> {
    const service = await this.serviceModel
      .findById(id)
      .populate('created_by')
      .populate('modified_by')
      .exec();

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    return service;
  }

  async update(id: string, updateServiceDto: UpdateServiceDto): Promise<Service> {
    const service = await this.serviceModel.findById(id);
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    // Check if name is being updated and if it already exists
    if (updateServiceDto.name && updateServiceDto.name !== service.name) {
      const existingService = await this.serviceModel.findOne({
        name: updateServiceDto.name,
      });
      if (existingService) {
        throw new ConflictException('Name already in use by another service');
      }
    }

    const updatedService = await this.serviceModel
      .findByIdAndUpdate(
        id,
        { ...updateServiceDto, updatedAt: new Date() },
        { new: true },
      )
      .populate('created_by')
      .populate('modified_by')
      .exec();

    if (!updatedService) {
      throw new NotFoundException('Service not found');
    }

    return updatedService;
  }

  async remove(id: string): Promise<void> {
    const result = await this.serviceModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Service not found');
    }
  }
}
