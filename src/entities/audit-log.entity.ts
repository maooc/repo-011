import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { ReturnStatus } from '../common/enums/return-status.enum';
import { ReturnRequest } from './return-request.entity';
import { User } from './user.entity';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'action_type' })
  actionType: string;

  @Column({ name: 'from_status', nullable: true, type: 'enum', enum: ReturnStatus })
  fromStatus: ReturnStatus;

  @Column({ name: 'to_status', nullable: true, type: 'enum', enum: ReturnStatus })
  toStatus: ReturnStatus;

  @Column({ type: 'text', nullable: true })
  details: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => ReturnRequest, (returnRequest) => returnRequest.auditLogs, { nullable: true })
  returnRequest: ReturnRequest;

  @ManyToOne(() => User, (user) => user.auditLogs, { nullable: true })
  operator: User;
}
