import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MasterStatus, MasterStatusDocument } from './schemas/master-status.schema';
import { CreateMasterStatusDto } from './dto/create-master-status.dto';
import { UpdateMasterStatusDto } from './dto/update-master-status.dto';

@Injectable()
export class MasterStatusService {
  constructor(
    @InjectModel(MasterStatus.name) private masterStatusModel: Model<MasterStatusDocument>,
  ) {}

  async create(createDto: CreateMasterStatusDto): Promise<MasterStatus> {
    const created = new this.masterStatusModel(createDto);
    return created.save();
  }

  async findAll(category?: string): Promise<MasterStatus[]> {
    const query = category ? { category, isActive: true } : { isActive: true };
    return this.masterStatusModel.find(query).sort({ sortOrder: 1, label: 1 }).exec();
  }

  async findOne(id: string): Promise<MasterStatus> {
    const status = await this.masterStatusModel.findById(id).exec();
    if (!status) throw new NotFoundException(`MasterStatus with ID ${id} not found`);
    return status;
  }

  async update(id: string, updateDto: UpdateMasterStatusDto): Promise<MasterStatus> {
    const updated = await this.masterStatusModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
    if (!updated) throw new NotFoundException(`MasterStatus with ID ${id} not found`);
    return updated;
  }

  async remove(id: string): Promise<void> {
    const result = await this.masterStatusModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException(`MasterStatus with ID ${id} not found`);
  }
}
