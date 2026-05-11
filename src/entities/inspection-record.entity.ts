import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { InspectionResult } from '../common/enums/inspection-result.enum';
import { ReturnRequest } from './return-request.entity';
import { User } from './user.entity';

@Entity('inspection_records')
export class InspectionRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: InspectionResult,
  })
  result: InspectionResult;

  @Column({ type: 'text', name: 'defect_description', nullable: true })
  defectDescription: string;

  @Column({ type: 'text', name: 'inspection_notes' })
  inspectionNotes: string;

  @Column({ name: 'inspection_report_url', nullable: true })
  inspectionReportUrl: string;

  @CreateDateColumn({ name: 'inspected_at' })
  inspectedAt: Date;

  @ManyToOne(() => ReturnRequest, (returnRequest) => returnRequest.inspectionRecords, { nullable: false })
  returnRequest: ReturnRequest;

  @ManyToOne(() => User, (user) => user.inspectionRecords, { nullable: false })
  inspector: User;
}
