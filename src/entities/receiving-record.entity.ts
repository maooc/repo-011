import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { ReturnRequest } from './return-request.entity';
import { User } from './user.entity';

@Entity('receiving_records')
export class ReceivingRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'warehouse_location' })
  warehouseLocation: string;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'text', name: 'condition_notes', nullable: true })
  conditionNotes: string;

  @CreateDateColumn({ name: 'received_at' })
  receivedAt: Date;

  @ManyToOne(() => ReturnRequest, (returnRequest) => returnRequest.receivingRecords, { nullable: false })
  returnRequest: ReturnRequest;

  @ManyToOne(() => User, (user) => user.receivingRecords, { nullable: false })
  operator: User;
}
