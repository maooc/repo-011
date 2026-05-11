import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StateMachineService } from './services/state-machine.service';
import { AuditLogService } from './services/audit-log.service';
import { MockAfterSalesProvider } from './providers/mock-after-sales.provider';
import { RolesGuard } from './guards/roles.guard';
import { AuditLog } from '../entities/audit-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog])],
  providers: [StateMachineService, AuditLogService, MockAfterSalesProvider, RolesGuard],
  exports: [StateMachineService, AuditLogService, MockAfterSalesProvider, RolesGuard],
})
export class CommonModule {}
