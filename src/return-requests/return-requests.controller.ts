import { Controller, Get, Post, Put, Param, Body, Query, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ReturnRequestsService } from './return-requests.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/enums/role.enum';
import { CreateReturnRequestDto } from './dto/create-return-request.dto';
import { ReceiveReturnDto } from './dto/receive-return.dto';
import { InspectReturnDto } from './dto/inspect-return.dto';
import { CreateResolutionDto } from './dto/create-resolution.dto';
import { CloseReturnDto } from './dto/close-return.dto';
import { RejectReturnDto } from './dto/reject-return.dto';

@Controller('return-requests')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ReturnRequestsController {
  constructor(private readonly returnRequestsService: ReturnRequestsService) {}

  @Post()
  @Roles(Role.DEALER, Role.ADMIN)
  async create(@Body() dto: CreateReturnRequestDto, @Request() req) {
    return this.returnRequestsService.create(dto, req.user);
  }

  @Get()
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Request() req,
  ) {
    const [data, total] = await this.returnRequestsService.findAll(
      req.user,
      parseInt(page),
      parseInt(limit),
    );
    return {
      data,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    return this.returnRequestsService.findOne(id, req.user);
  }

  @Post(':id/receive')
  @Roles(Role.WAREHOUSE, Role.ADMIN)
  async receive(@Param('id') id: string, @Body() dto: ReceiveReturnDto, @Request() req) {
    return this.returnRequestsService.receive(id, dto, req.user);
  }

  @Post(':id/inspect')
  @Roles(Role.INSPECTOR, Role.ADMIN)
  async inspect(@Param('id') id: string, @Body() dto: InspectReturnDto, @Request() req) {
    return this.returnRequestsService.inspect(id, dto, req.user);
  }

  @Post(':id/resolve')
  @Roles(Role.CUSTOMER_SERVICE, Role.ADMIN)
  async resolve(@Param('id') id: string, @Body() dto: CreateResolutionDto, @Request() req) {
    return this.returnRequestsService.resolve(id, dto, req.user);
  }

  @Post(':id/close')
  @Roles(Role.CUSTOMER_SERVICE, Role.ADMIN)
  async close(@Param('id') id: string, @Body() dto: CloseReturnDto, @Request() req) {
    return this.returnRequestsService.close(id, dto, req.user);
  }

  @Post(':id/reject')
  @Roles(Role.WAREHOUSE, Role.CUSTOMER_SERVICE, Role.ADMIN)
  async reject(@Param('id') id: string, @Body() dto: RejectReturnDto, @Request() req) {
    return this.returnRequestsService.reject(id, dto, req.user);
  }

  @Get(':id/transitions')
  async getPossibleTransitions(@Param('id') id: string, @Request() req) {
    const transitions = await this.returnRequestsService.getPossibleTransitions(id, req.user);
    return {
      possibleTransitions: transitions,
    };
  }
}
