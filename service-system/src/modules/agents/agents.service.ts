import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateAgentDto } from './dto/create-agent.dto';
import { UpdateAgentDto } from './dto/update-agent.dto';
import { Agent, AgentDocument } from './schemas/agent.schema';
import { QueryAgentsDto } from './dto/query-agents.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';

@Injectable()
export class AgentsService {
  constructor(
    @InjectModel(Agent.name) private agentModel: Model<AgentDocument>,
  ) {}

  async create(createAgentDto: CreateAgentDto): Promise<Agent> {
    const createdAgent = new this.agentModel(createAgentDto);
    return createdAgent.save();
  }

  async findAll(
    queryDto: QueryAgentsDto,
  ): Promise<PaginationResponseDto<Agent>> {
    const { skip, limit, filter, sortObject, projection } =
      buildQueryOptions<AgentDocument>(this.agentModel, queryDto);

    const [total, data] = await Promise.all([
      this.agentModel.countDocuments(filter as any).exec(),
      this.agentModel
        .find(filter as any, projection)
        .sort(sortObject as any)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page: queryDto.page || 1,
      limit,
      totalPages,
    };
  }

  async findOne(id: string): Promise<Agent | null> {
    return this.agentModel.findById(id).exec();
  }

  async update(
    id: string,
    updateAgentDto: UpdateAgentDto,
  ): Promise<Agent | null> {
    return this.agentModel
      .findByIdAndUpdate(id, updateAgentDto, { new: true })
      .exec();
  }

  async remove(id: string): Promise<Agent | null> {
    return this.agentModel.findByIdAndDelete(id).exec();
  }
}
