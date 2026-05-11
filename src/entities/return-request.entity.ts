import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, Unique } from 'typeorm';
import { ReturnStatus } from '../common/enums/return-status.enum';
import { User } from './user.entity';
import { ReceivingRecord } from './receiving-record.entity';
import { InspectionRecord } from './inspection-record.entity';
import { ResolutionRecord } from './resolution-record.entity';
import { AuditLog } from './audit-log.entity';

@Entity('return_requests')
@Unique(['serialNo', 'status'])
export class ReturnRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'serial_no' })
  serialNo: string;

  @Column({ name: 'product_name' })
  productName: string;

  @Column({ name: 'product_sku', nullable: true })
  productSku: string;

  @Column({ type: 'text', name: 'reason_description' })
  reasonDescription: string;

  @Column({ type: 'int', default: 1 })
  quantity: number;

  @Column({
    type: 'enum',
    enum: ReturnStatus,
    default: ReturnStatus.SUBMITTED,
  })
  status: ReturnStatus;

  @Column({ name: 'dealer_name' })
  dealerName: string;

  @Column({ name: 'dealer_contact', nullable: true })
  dealerContact: string;

  @Column({ type: 'text', name: 'reject_reason', nullable: true })
  rejectReason: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.returnRequests)
  createdBy: User;

  @OneToMany(() => ReceivingRecord, (receivingRecord) => receivingRecord.returnRequest)
  receivingRecords: ReceivingRecord[];

  @OneToMany(() => InspectionRecord, (inspectionRecord) => inspectionRecord.returnRequest)
  inspectionRecords: InspectionRecord[];

  @OneToMany(() => ResolutionRecord, (resolutionRecord) => resolutionRecord.returnRequest)
  resolutionRecords: ResolutionRecord[];

  @OneToMany(() => AuditLog, (auditLog) => auditLog.returnRequest)
  auditLogs: AuditLog[];
}
