import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ResidencyVerificationDto } from './residency-verification.dto';
import { ResidencyVerificationService } from './residency-verification.service';

@ApiTags('residency-verification')
@Controller('api/verify-resident')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ResidencyVerificationController {
  constructor(private readonly verificationService: ResidencyVerificationService) {}

  @Post()
  @ApiOperation({
    summary: '거주 인증 승인/거부',
    description: '관리자가 주민의 거주 인증 요청을 승인 또는 거부합니다.',
  })
  @ApiResponse({ status: 200, description: '인증 처리 성공' })
  @ApiResponse({ status: 404, description: '사용자 또는 인증 요청을 찾을 수 없음' })
  async verifyResident(@Body() dto: ResidencyVerificationDto) {
    return this.verificationService.verifyResident(dto);
  }

  @Get('pending')
  @ApiOperation({
    summary: '대기 중인 인증 목록',
    description: '승인 대기 중인 거주 인증 요청 목록을 조회합니다.',
  })
  @ApiResponse({ status: 200, description: '조회 성공' })
  async getPendingVerifications() {
    return this.verificationService.findPendingVerifications();
  }
}
