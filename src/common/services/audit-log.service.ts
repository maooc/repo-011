import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../../entities/audit-log.entity';
import { ReturnRequest } from '../../entities/return-request.entity';
import { User } from '../../entities/user.entity';
import { ActionType } from '../enums/action-type.enum';
import { ReturnStatus } from '../enums/return-status.enum';

@Injectable()
export class AuditLogService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async log(
    actionType: string,
    details: string,
    operator?: User,
    returnRequest?: ReturnRequest,
    fromStatus?: ReturnStatus,
    toStatus?: ReturnStatus,
  ): Promise<AuditLog> {
    const log = this.auditLogRepository.create({
      actionType,
      details,
      operator,
      returnRequest,
      fromStatus,
      toStatus,
    });
    return this.auditLogRepository.save(log);
  }

  async findByReturnRequest(returnRequestId: string): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: { returnRequest: { id: returnRequestId } },
      relations: ['operator'],
      order: { createdAt: 'DESC' },
    });
  }

  async findAll(
    page: number = 1,
    limit: number = 20,
    actionType?: ActionType,
  ): Promise<[AuditLog[], number]> {
    const where: Record<string, unknown> = {};
    if (actionType) {
      where.actionType = actionType;
    }

    return this.auditLogRepository.findAndCount({
      where,
      relations: ['operator', 'returnRequest'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }
}
