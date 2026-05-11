import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { AuditLogsController } from './audit-logs.controller';
import { AuditLogService } from '../common/services/audit-log.service';
import { ActionType } from '../common/enums/action-type.enum';
import { AuditLog } from '../entities/audit-log.entity';

describe('AuditLogsController', () => {
  let controller: AuditLogsController;
  let auditLogService: jest.Mocked<AuditLogService>;

  const mockAuditLogs: AuditLog[] = [
    { id: '1', actionType: ActionType.CREATE, createdAt: new Date('2024-01-03') } as AuditLog,
    { id: '2', actionType: ActionType.RECEIVE, createdAt: new Date('2024-01-02') } as AuditLog,
    { id: '3', actionType: ActionType.INSPECT, createdAt: new Date('2024-01-01') } as AuditLog,
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuditLogsController],
      providers: [
        {
          provide: AuditLogService,
          useValue: {
            findAll: jest.fn(),
            findByReturnRequest: jest.fn(),
            log: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuditLogsController>(AuditLogsController);
    auditLogService = module.get(AuditLogService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated logs without actionType filter', async () => {
      auditLogService.findAll.mockResolvedValue([mockAuditLogs, mockAuditLogs.length]);

      const result = await controller.findAll('1', '20');

      expect(auditLogService.findAll).toHaveBeenCalledWith(1, 20, undefined);
      expect(result).toEqual({
        data: mockAuditLogs,
        total: mockAuditLogs.length,
        page: 1,
        limit: 20,
        totalPages: 1,
      });
    });

    it('should filter logs by actionType when provided (uppercase)', async () => {
      const createLogs = mockAuditLogs.filter((log) => log.actionType === ActionType.CREATE);
      auditLogService.findAll.mockResolvedValue([createLogs, createLogs.length]);

      const result = await controller.findAll('1', '20', 'CREATE');

      expect(auditLogService.findAll).toHaveBeenCalledWith(1, 20, ActionType.CREATE);
      expect(result.total).toBe(createLogs.length);
    });

    it('should filter logs by actionType when provided (lowercase)', async () => {
      const receiveLogs = mockAuditLogs.filter((log) => log.actionType === ActionType.RECEIVE);
      auditLogService.findAll.mockResolvedValue([receiveLogs, receiveLogs.length]);

      const result = await controller.findAll('1', '20', 'receive');

      expect(auditLogService.findAll).toHaveBeenCalledWith(1, 20, ActionType.RECEIVE);
      expect(result.total).toBe(receiveLogs.length);
    });

    it('should filter logs by actionType when provided (mixed case)', async () => {
      const inspectLogs = mockAuditLogs.filter((log) => log.actionType === ActionType.INSPECT);
      auditLogService.findAll.mockResolvedValue([inspectLogs, inspectLogs.length]);

      const result = await controller.findAll('1', '20', 'InSpEcT');

      expect(auditLogService.findAll).toHaveBeenCalledWith(1, 20, ActionType.INSPECT);
      expect(result.total).toBe(inspectLogs.length);
    });

    it('should throw BadRequestException for invalid actionType', async () => {
      await expect(controller.findAll('1', '20', 'INVALID')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException with valid values in message', async () => {
      try {
        await controller.findAll('1', '20', 'INVALID');
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
        expect(error.message).toContain('CREATE');
        expect(error.message).toContain('RECEIVE');
        expect(error.message).toContain('INSPECT');
        expect(error.message).toContain('RESOLVE');
        expect(error.message).toContain('CLOSE');
        expect(error.message).toContain('REJECT');
      }
    });

    it('should use default page and limit values', async () => {
      auditLogService.findAll.mockResolvedValue([mockAuditLogs, mockAuditLogs.length]);

      await controller.findAll(undefined, undefined);

      expect(auditLogService.findAll).toHaveBeenCalledWith(1, 20, undefined);
    });

    it('should calculate totalPages correctly', async () => {
      const manyLogs = Array.from({ length: 25 }, (_, i) => ({
        id: `${i}`,
        actionType: ActionType.CREATE,
        createdAt: new Date(),
      })) as AuditLog[];
      auditLogService.findAll.mockResolvedValue([manyLogs.slice(0, 10), 25]);

      const result = await controller.findAll('1', '10');

      expect(result.totalPages).toBe(3);
    });

    it('should filter by RESOLVE actionType', async () => {
      const resolveLog = { id: '4', actionType: ActionType.RESOLVE, createdAt: new Date() } as AuditLog;
      auditLogService.findAll.mockResolvedValue([[resolveLog], 1]);

      const result = await controller.findAll('1', '20', 'RESOLVE');

      expect(auditLogService.findAll).toHaveBeenCalledWith(1, 20, ActionType.RESOLVE);
      expect(result.total).toBe(1);
    });

    it('should filter by CLOSE actionType', async () => {
      const closeLog = { id: '5', actionType: ActionType.CLOSE, createdAt: new Date() } as AuditLog;
      auditLogService.findAll.mockResolvedValue([[closeLog], 1]);

      const result = await controller.findAll('1', '20', 'CLOSE');

      expect(auditLogService.findAll).toHaveBeenCalledWith(1, 20, ActionType.CLOSE);
      expect(result.total).toBe(1);
    });

    it('should filter by REJECT actionType', async () => {
      const rejectLog = { id: '6', actionType: ActionType.REJECT, createdAt: new Date() } as AuditLog;
      auditLogService.findAll.mockResolvedValue([[rejectLog], 1]);

      const result = await controller.findAll('1', '20', 'REJECT');

      expect(auditLogService.findAll).toHaveBeenCalledWith(1, 20, ActionType.REJECT);
      expect(result.total).toBe(1);
    });
  });
});
