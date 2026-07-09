import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  NotFoundException,
  Query,
} from '@nestjs/common';
import { AgentsService } from './agents.service';
import { CreateAgentDto } from './dto/create-agent.dto';
import { UpdateAgentDto } from './dto/update-agent.dto';
import { QueryAgentsDto } from './dto/query-agents.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Agent } from './schemas/agent.schema';

@Controller('agents')
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Post()
  async create(
    @Body() createAgentDto: CreateAgentDto,
  ): Promise<SuccessResponse<Agent>> {
    const agent = await this.agentsService.create(createAgentDto);
    return new SuccessResponse('Agent created successfully.', agent);
  }

  @Get()
  async findAll(
    @Query() queryAgentsDto: QueryAgentsDto,
  ): Promise<SuccessResponse<any>> {
    const agents = await this.agentsService.findAll(queryAgentsDto);
    return new SuccessResponse('Agents retrieved successfully.', agents);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<Agent>> {
    const agent = await this.agentsService.findOne(id);
    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }
    return new SuccessResponse('Agent retrieved successfully.', agent);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateAgentDto: UpdateAgentDto,
  ): Promise<SuccessResponse<Agent>> {
    const agent = await this.agentsService.update(id, updateAgentDto);
    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }
    return new SuccessResponse('Agent updated successfully.', agent);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    const agent = await this.agentsService.remove(id);
    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }
    return new SuccessResponse('Agent deleted successfully.', null);
  }
}
