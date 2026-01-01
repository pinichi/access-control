import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsUUID, Length } from 'class-validator';

import { DeviceType } from './device.entity';

export class DeviceDto {
  @ApiProperty({
    description: '사용자 ID (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  userId: string;

  @ApiProperty({
    description: '디바이스 타입',
    enum: DeviceType,
    example: DeviceType.IOS,
  })
  @IsEnum(DeviceType)
  type: DeviceType;

  @ApiProperty({
    description: '디바이스 이름',
    example: 'iPhone 17 Pro',
  })
  @IsString()
  name: string;
}

export class VerifyTotpDto {
  @ApiProperty({
    description: '디바이스 ID (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  deviceId: string;

  @ApiProperty({
    description: 'TOTP 6자리 코드',
    example: '123456',
    minLength: 6,
    maxLength: 6,
  })
  @IsString()
  @Length(6, 6)
  code: string;
}
