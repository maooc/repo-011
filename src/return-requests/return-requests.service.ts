import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ReturnRequest } from '../entities/return-request.entity';
import { ReceivingRecord } from '../entities/receiving-record.entity';
import { InspectionRecord } from '../entities/inspection-record.entity';
import { ResolutionRecord } from '../entities/resolution-record.entity';
import { User } from '../entities/user.entity';
import { ReturnStatus } from '../common/enums/return-status.enum';
import { Role } from '../common/enums/role.enum';
import { StateMachineService } from '../common/services/state-machine.service';
import { AuditLogService } from '../common/services/audit-log.service';
import { MockAfterSalesProvider } from '../common/providers/mock-after-sales.provider';
import { CreateReturnRequestDto } from './dto/create-return-request.dto';
import { ReceiveReturnDto } from './dto/receive-return.dto';
import { InspectReturnDto } from './dto/inspect-return.dto';
import { CreateResolutionDto } from './dto/create-resolution.dto';
import { CloseReturnDto } from './dto/close-return.dto';
import { RejectReturnDto } from './dto/reject-return.dto';

@Injectable()
export class ReturnRequestsService {
  constructor(
    @InjectRepository(ReturnRequest)
    private returnRequestRepository: Repository<ReturnRequest>,
    @InjectRepository(ReceivingRecord)
    private receivingRecordRepository: Repository<ReceivingRecord>,
    @InjectRepository(InspectionRecord)
    private inspectionRecordRepository: Repository<InspectionRecord>,
    @InjectRepository(ResolutionRecord)
    private resolutionRecordRepository: Repository<ResolutionRecord>,
    private stateMachineService: StateMachineService,
    private auditLogService: AuditLogService,
    private mockAfterSalesProvider: MockAfterSalesProvider,
  ) {}

  async checkSerialNoDuplicate(serialNo: string): Promise<boolean> {
    const openStatuses = [
      ReturnStatus.SUBMITTED,
      ReturnStatus.RECEIVED,
      ReturnStatus.INSPECTED,
      ReturnStatus.RESOLVED,
    ];

    const existingRequest = await this.returnRequestRepository.findOne({
      where: {
        serialNo,
        status: In(openStatuses),
      },
    });

    return !!existingRequest;
  }

  async create(dto: CreateReturnRequestDto, user: User): Promise<ReturnRequest> {
    const hasDuplicate = await this.checkSerialNoDuplicate(dto.serialNo);
    if (hasDuplicate) {
      throw new ConflictException(
        `Serial number ${dto.serialNo} already has an open return request`,
      );
    }

    const returnRequest = this.returnRequestRepository.create({
      ...dto,
      quantity: dto.quantity || 1,
      status: ReturnStatus.SUBMITTED,
      createdBy: user,
    });

    const saved = await this.returnRequestRepository.save(returnRequest);

    await this.auditLogService.log(
      'CREATE',
      `Return request created for serialNo: ${dto.serialNo}`,
      user,
      saved,
      null,
      ReturnStatus.SUBMITTED,
    );

    return saved;
  }

  async findAll(user: User, page: number = 1, limit: number = 20): Promise<[ReturnRequest[], number]> {
    const queryBuilder = this.returnRequestRepository.createQueryBuilder('returnRequest')
      .leftJoinAndSelect('returnRequest.createdBy', 'createdBy')
      .orderBy('returnRequest.createdAt', 'DESC');

    if (user.role === Role.DEALER) {
      queryBuilder.andWhere('returnRequest.createdBy = :userId', { userId: user.id });
    }

    return queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
  }

  async findOne(id: string, user: User): Promise<ReturnRequest> {
    const queryBuilder = this.returnRequestRepository.createQueryBuilder('returnRequest')
      .leftJoinAndSelect('returnRequest.createdBy', 'createdBy')
      .leftJoinAndSelect('returnRequest.receivingRecords', 'receivingRecords')
      .leftJoinAndSelect('receivingRecords.operator', 'receivingOperator')
      .leftJoinAndSelect('returnRequest.inspectionRecords', 'inspectionRecords')
      .leftJoinAndSelect('inspectionRecords.inspector', 'inspector')
      .leftJoinAndSelect('returnRequest.resolutionRecords', 'resolutionRecords')
      .leftJoinAndSelect('resolutionRecords.operator', 'resolutionOperator')
      .leftJoinAndSelect('returnRequest.auditLogs', 'auditLogs')
      .leftJoinAndSelect('auditLogs.operator', 'auditOperator')
      .where('returnRequest.id = :id', { id });

    const returnRequest = await queryBuilder.getOne();

    if (!returnRequest) {
      throw new NotFoundException(`Return request with ID ${id} not found`);
    }

    if (user.role === Role.DEALER && returnRequest.createdBy.id !== user.id) {
      throw new ForbiddenException('You are not authorized to view this return request');
    }

    return returnRequest;
  }

  async receive(id: string, dto: ReceiveReturnDto, user: User): Promise<ReturnRequest> {
    const returnRequest = await this.returnRequestRepository.findOne({
      where: { id },
      relations: ['createdBy'],
    });

    if (!returnRequest) {
      throw new NotFoundException(`Return request with ID ${id} not found`);
    }

    this.stateMachineService.validateTransition(
      returnRequest.status,
      ReturnStatus.RECEIVED,
      user.role,
    );

    const receivingRecord = this.receivingRecordRepository.create({
      ...dto,
      returnRequest,
      operator: user,
    });
    await this.receivingRecordRepository.save(receivingRecord);

    const oldStatus = returnRequest.status;
    returnRequest.status = ReturnStatus.RECEIVED;
    const saved = await this.returnRequestRepository.save(returnRequest);

    await this.auditLogService.log(
      'RECEIVE',
      `Goods received at warehouse: ${dto.warehouseLocation}, quantity: ${dto.quantity}`,
      user,
      returnRequest,
      oldStatus,
      ReturnStatus.RECEIVED,
    );

    return saved;
  }

  async inspect(id: string, dto: InspectReturnDto, user: User): Promise<ReturnRequest> {
    const returnRequest = await this.returnRequestRepository.findOne({
      where: { id },
      relations: ['createdBy'],
    });

    if (!returnRequest) {
      throw new NotFoundException(`Return request with ID ${id} not found`);
    }

    this.stateMachineService.validateTransition(
      returnRequest.status,
      ReturnStatus.INSPECTED,
      user.role,
    );

    const inspectionRecord = this.inspectionRecordRepository.create({
      ...dto,
      returnRequest,
      inspector: user,
    });
    await this.inspectionRecordRepository.save(inspectionRecord);

    const oldStatus = returnRequest.status;
    returnRequest.status = ReturnStatus.INSPECTED;
    const saved = await this.returnRequestRepository.save(returnRequest);

    await this.auditLogService.log(
      'INSPECT',
      `Inspection completed with result: ${dto.result}`,
      user,
      returnRequest,
      oldStatus,
      ReturnStatus.INSPECTED,
    );

    return saved;
  }

  async resolve(id: string, dto: CreateResolutionDto, user: User): Promise<ReturnRequest> {
    const returnRequest = await this.returnRequestRepository.findOne({
      where: { id },
      relations: ['createdBy', 'inspectionRecords'],
    });

    if (!returnRequest) {
      throw new NotFoundException(`Return request with ID ${id} not found`);
    }

    this.stateMachineService.validateTransition(
      returnRequest.status,
      ReturnStatus.RESOLVED,
      user.role,
    );

    const defectDescription = returnRequest.inspectionRecords?.[0]?.defectDescription;

    const mockResult = await this.mockAfterSalesProvider.processResolution(
      dto.type,
      returnRequest.serialNo,
      {
        amount: dto.amount,
        originalSku: returnRequest.productSku,
        newSku: dto.newProductSku,
        defectDescription,
      },
    );

    const resolutionRecord = this.resolutionRecordRepository.create({
      ...dto,
      returnRequest,
      operator: user,
    });
    await this.resolutionRecordRepository.save(resolutionRecord);

    const oldStatus = returnRequest.status;
    returnRequest.status = ReturnStatus.RESOLVED;
    const saved = await this.returnRequestRepository.save(returnRequest);

    await this.auditLogService.log(
      'RESOLVE',
      `Resolution created: ${dto.type}, mock transaction: ${mockResult.id}`,
      user,
      returnRequest,
      oldStatus,
      ReturnStatus.RESOLVED,
    );

    return saved;
  }

  async close(id: string, dto: CloseReturnDto, user: User): Promise<ReturnRequest> {
    const returnRequest = await this.returnRequestRepository.findOne({
      where: { id },
      relations: ['createdBy'],
    });

    if (!returnRequest) {
      throw new NotFoundException(`Return request with ID ${id} not found`);
    }

    this.stateMachineService.validateTransition(
      returnRequest.status,
      ReturnStatus.CLOSED,
      user.role,
    );

    const oldStatus = returnRequest.status;
    returnRequest.status = ReturnStatus.CLOSED;
    const saved = await this.returnRequestRepository.save(returnRequest);

    await this.auditLogService.log(
      'CLOSE',
      `Return request closed. Notes: ${dto.closeNotes || 'N/A'}`,
      user,
      returnRequest,
      oldStatus,
      ReturnStatus.CLOSED,
    );

    return saved;
  }

  async reject(id: string, dto: RejectReturnDto, user: User): Promise<ReturnRequest> {
    const returnRequest = await this.returnRequestRepository.findOne({
      where: { id },
      relations: ['createdBy'],
    });

    if (!returnRequest) {
      throw new NotFoundException(`Return request with ID ${id} not found`);
    }

    this.stateMachineService.validateTransition(
      returnRequest.status,
      ReturnStatus.REJECTED,
      user.role,
    );

    const oldStatus = returnRequest.status;
    returnRequest.status = ReturnStatus.REJECTED;
    returnRequest.rejectReason = dto.rejectReason;
    const saved = await this.returnRequestRepository.save(returnRequest);

    await this.auditLogService.log(
      'REJECT',
      `Return request rejected. Reason: ${dto.rejectReason}`,
      user,
      returnRequest,
      oldStatus,
      ReturnStatus.REJECTED,
    );

    return saved;
  }

  async getPossibleTransitions(id: string, user: User): Promise<ReturnStatus[]> {
    const returnRequest = await this.returnRequestRepository.findOne({
      where: { id },
    });

    if (!returnRequest) {
      throw new NotFoundException(`Return request with ID ${id} not found`);
    }

    return this.stateMachineService.getNextPossibleStates(returnRequest.status, user.role);
  }
}
