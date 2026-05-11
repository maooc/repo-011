import { Controller, Get, Param, Query, Request, UseGuards, BadRequestException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/enums/role.enum';
import { ActionType } from '../common/enums/action-type.enum';
import { AuditLogService } from '../common/services/audit-log.service';

@Controller('audit-logs')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class AuditLogsController {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Get()
  @Roles(Role.ADMIN)
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('actionType') actionType?: string,
  ) {
    let parsedActionType: ActionType | undefined;
    if (actionType) {
      const upperActionType = actionType.toUpperCase();
      if (!Object.values(ActionType).includes(upperActionType as ActionType)) {
        throw new BadRequestException(
          `Invalid actionType. Valid values are: ${Object.values(ActionType).join(', ')}`,
        );
      }
      parsedActionType = upperActionType as ActionType;
    }

    const [data, total] = await this.auditLogService.findAll(
      parseInt(page),
      parseInt(limit),
      parsedActionType,
    );
    return {
      data,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
    };
  }

  @Get('return-request/:returnRequestId')
  @Roles(Role.WAREHOUSE, Role.INSPECTOR, Role.CUSTOMER_SERVICE, Role.ADMIN)
  async findByReturnRequest(@Param('returnRequestId') returnRequestId: string) {
    return this.auditLogService.findByReturnRequest(returnRequestId);
  }
}
