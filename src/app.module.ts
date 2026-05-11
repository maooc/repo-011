import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ReturnRequestsModule } from './return-requests/return-requests.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { CommonModule } from './common/common.module';
import { User } from './entities/user.entity';
import { ReturnRequest } from './entities/return-request.entity';
import { ReceivingRecord } from './entities/receiving-record.entity';
import { InspectionRecord } from './entities/inspection-record.entity';
import { ResolutionRecord } from './entities/resolution-record.entity';
import { AuditLog } from './entities/audit-log.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_DATABASE'),
        entities: [User, ReturnRequest, ReceivingRecord, InspectionRecord, ResolutionRecord, AuditLog],
        synchronize: false,
        migrationsRun: false,
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
    ReturnRequestsModule,
    AuditLogsModule,
    CommonModule,
  ],
})
export class AppModule {}
