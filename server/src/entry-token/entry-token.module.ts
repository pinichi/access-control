import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DeviceModule } from '../device/device.module';
import { EntryTokenController, VerifyEntryTokenController } from './entry-token.controller';
import { EntryToken } from './entry-token.entity';
import { EntryTokenService } from './entry-token.service';

@Module({
  imports: [TypeOrmModule.forFeature([EntryToken]), DeviceModule],
  controllers: [EntryTokenController, VerifyEntryTokenController],
  providers: [EntryTokenService],
  exports: [EntryTokenService],
})
export class EntryTokenModule {}
