import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLogService } from './audit-log.service';
import { AuditLog } from '../../entities/audit-log.entity';
import { ActionType } from '../enums/action-type.enum';

describe('AuditLogService', () => {
  let service: AuditLogService;
  let repository: jest.Mocked<Repository<AuditLog>>;

  const mockAuditLogs = [
    { id: '1', actionType: ActionType.CREATE, createdAt: new Date('2024-01-03') },
    { id: '2', actionType: ActionType.RECEIVE, createdAt: new Date('2024-01-02') },
    { id: '3', actionType: ActionType.INSPECT, createdAt: new Date('2024-01-01') },
    { id: '4', actionType: ActionType.CREATE, createdAt: new Date('2023-12-31') },
  ] as AuditLog[];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditLogService,
        {
          provide: getRepositoryToken(AuditLog),
          useValue: {
            findAndCount: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuditLogService>(AuditLogService);
    repository = module.get(getRepositoryToken(AuditLog));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all logs without actionType filter', async () => {
      repository.findAndCount.mockResolvedValue([mockAuditLogs, mockAuditLogs.length]);

      const [data, total] = await service.findAll(1, 20);

      expect(repository.findAndCount).toHaveBeenCalledWith({
        where: {},
        relations: ['operator', 'returnRequest'],
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
      expect(data).toEqual(mockAuditLogs);
      expect(total).toBe(mockAuditLogs.length);
    });

    it('should filter logs by actionType when provided', async () => {
      const createLogs = mockAuditLogs.filter((log) => log.actionType === ActionType.CREATE);
      repository.findAndCount.mockResolvedValue([createLogs, createLogs.length]);

      const [data, total] = await service.findAll(1, 20, ActionType.CREATE);

      expect(repository.findAndCount).toHaveBeenCalledWith({
        where: { actionType: ActionType.CREATE },
        relations: ['operator', 'returnRequest'],
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
      expect(data).toEqual(createLogs);
      expect(total).toBe(createLogs.length);
    });

    it('should apply pagination correctly', async () => {
      repository.findAndCount.mockResolvedValue([mockAuditLogs.slice(0, 2), mockAuditLogs.length]);

      await service.findAll(2, 2);

      expect(repository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 2,
          take: 2,
        }),
      );
    });

    it('should use default pagination values when not provided', async () => {
      repository.findAndCount.mockResolvedValue([mockAuditLogs, mockAuditLogs.length]);

      await service.findAll();

      expect(repository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 20,
        }),
      );
    });

    it('should filter by RECEIVE actionType', async () => {
      const receiveLogs = mockAuditLogs.filter((log) => log.actionType === ActionType.RECEIVE);
      repository.findAndCount.mockResolvedValue([receiveLogs, receiveLogs.length]);

      const [data, total] = await service.findAll(1, 20, ActionType.RECEIVE);

      expect(repository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { actionType: ActionType.RECEIVE },
        }),
      );
      expect(total).toBe(receiveLogs.length);
    });

    it('should filter by INSPECT actionType', async () => {
      const inspectLogs = mockAuditLogs.filter((log) => log.actionType === ActionType.INSPECT);
      repository.findAndCount.mockResolvedValue([inspectLogs, inspectLogs.length]);

      const [data, total] = await service.findAll(1, 20, ActionType.INSPECT);

      expect(repository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { actionType: ActionType.INSPECT },
        }),
      );
      expect(total).toBe(inspectLogs.length);
    });

    it('should return empty array when no logs match actionType', async () => {
      repository.findAndCount.mockResolvedValue([[], 0]);

      const [data, total] = await service.findAll(1, 20, ActionType.RESOLVE);

      expect(repository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { actionType: ActionType.RESOLVE },
        }),
      );
      expect(data).toEqual([]);
      expect(total).toBe(0);
    });
  });
});
