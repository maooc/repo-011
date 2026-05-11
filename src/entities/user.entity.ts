import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Role } from '../common/enums/role.enum';
import { ReturnRequest } from './return-request.entity';
import { ReceivingRecord } from './receiving-record.entity';
import { InspectionRecord } from './inspection-record.entity';
import { ResolutionRecord } from './resolution-record.entity';
import { AuditLog } from './audit-log.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  username: string;

  @Column()
  password: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.DEALER,
  })
  role: Role;

  @Column({ nullable: true })
  email: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => ReturnRequest, (returnRequest) => returnRequest.createdBy)
  returnRequests: ReturnRequest[];

  @OneToMany(() => ReceivingRecord, (receivingRecord) => receivingRecord.operator)
  receivingRecords: ReceivingRecord[];

  @OneToMany(() => InspectionRecord, (inspectionRecord) => inspectionRecord.inspector)
  inspectionRecords: InspectionRecord[];

  @OneToMany(() => ResolutionRecord, (resolutionRecord) => resolutionRecord.operator)
  resolutionRecords: ResolutionRecord[];

  @OneToMany(() => AuditLog, (auditLog) => auditLog.operator)
  auditLogs: AuditLog[];
}
