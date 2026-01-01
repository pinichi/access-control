import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UsersModule } from '../users/users.module';
import { ResidencyVerificationController } from './residency-verification.controller';
import { ResidencyVerification } from './residency-verification.entity';
import { ResidencyVerificationService } from './residency-verification.service';

@Module({
  imports: [TypeOrmModule.forFeature([ResidencyVerification]), UsersModule],
  controllers: [ResidencyVerificationController],
  providers: [ResidencyVerificationService],
  exports: [ResidencyVerificationService],
})
export class ResidencyVerificationModule {}
