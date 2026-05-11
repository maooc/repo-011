import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReturnRequestsService } from './return-requests.service';
import { ReturnRequestsController } from './return-requests.controller';
import { ReturnRequest } from '../entities/return-request.entity';
import { ReceivingRecord } from '../entities/receiving-record.entity';
import { InspectionRecord } from '../entities/inspection-record.entity';
import { ResolutionRecord } from '../entities/resolution-record.entity';
import { CommonModule } from '../common/common.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ReturnRequest, ReceivingRecord, InspectionRecord, ResolutionRecord]),
    CommonModule,
  ],
  providers: [ReturnRequestsService],
  controllers: [ReturnRequestsController],
  exports: [ReturnRequestsService],
})
export class ReturnRequestsModule {}
