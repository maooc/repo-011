import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { ResolutionType } from '../common/enums/resolution-type.enum';
import { ReturnRequest } from './return-request.entity';
import { User } from './user.entity';

@Entity('resolution_records')
export class ResolutionRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: ResolutionType,
  })
  type: ResolutionType;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  amount: number;

  @Column({ name: 'new_product_sku', nullable: true })
  newProductSku: string;

  @Column({ name: 'new_product_name', nullable: true })
  newProductName: string;

  @Column({ type: 'text', name: 'resolution_notes' })
  resolutionNotes: string;

  @CreateDateColumn({ name: 'resolved_at' })
  resolvedAt: Date;

  @ManyToOne(() => ReturnRequest, (returnRequest) => returnRequest.resolutionRecords, { nullable: false })
  returnRequest: ReturnRequest;

  @ManyToOne(() => User, (user) => user.resolutionRecords, { nullable: false })
  operator: User;
}
