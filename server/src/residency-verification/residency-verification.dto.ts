import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

import { VerificationStatus } from './residency-verification.entity';

export class ResidencyVerificationDto {
  @ApiProperty({
    description: '사용자 ID (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  userId: string;

  @ApiProperty({
    description: '인증 상태',
    enum: VerificationStatus,
    example: VerificationStatus.APPROVED,
  })
  @IsEnum(VerificationStatus)
  status: VerificationStatus;

  @ApiProperty({
    description: '검토자 ID (관리자)',
    example: '550e8400-e29b-41d4-a716-446655440001',
  })
  @IsUUID()
  reviewerId: string;

  @ApiProperty({
    description: '승인/거부 사유',
    example: '거주 정보 확인 완료',
    required: false,
  })
  @IsOptional()
  @IsString()
  reason?: string;
}
