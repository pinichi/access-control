import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DeviceDto, VerifyTotpDto } from './device.dto';
import { DeviceService } from './device.service';

@ApiTags('device')
@Controller('api/device')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  @Post()
  @ApiOperation({
    summary: '디바이스 등록',
    description:
      '새로운 디바이스를 등록하고 TOTP URL을 발급합니다. 클라이언트에서 QR 코드로 변환하세요.',
  })
  @ApiResponse({
    status: 201,
    description: '디바이스 등록 성공 및 TOTP URL 반환',
    schema: {
      properties: {
        id: { type: 'string', description: '등록된 디바이스 UUID' },
        otpAuthUrl: {
          type: 'string',
          description: 'TOTP URL (웹: QR 코드로 변환, 모바일: 딥링크)',
        },
      },
    },
  })
  @ApiResponse({ status: 409, description: '이미 등록된 기기가 있음 (Conflict)' })
  async registerDevice(@Body() dto: DeviceDto) {
    return this.deviceService.registerDevice(dto);
  }

  @Get('user/:userId')
  @ApiOperation({
    summary: '사용자의 디바이스 조회',
    description: '특정 사용자의 등록된 디바이스를 조회합니다 (1인 1디바이스).',
  })
  @ApiParam({ name: 'userId', description: '사용자 UUID' })
  @ApiResponse({ status: 200, description: '조회 성공' })
  async getUserDevice(@Param('userId') userId: string) {
    return this.deviceService.findByUser(userId);
  }

  @Get(':id')
  @ApiOperation({
    summary: '디바이스 상세 조회',
    description: 'ID로 특정 디바이스 정보를 조회합니다.',
  })
  @ApiParam({ name: 'id', description: '디바이스 UUID' })
  @ApiResponse({ status: 200, description: '조회 성공' })
  @ApiResponse({ status: 404, description: '디바이스를 찾을 수 없음' })
  async getDevice(@Param('id') id: string) {
    return this.deviceService.findOne(id);
  }

  @Delete(':id')
  @ApiOperation({
    summary: '디바이스 삭제',
    description: '기기를 교체하거나 등록을 해제할 때 사용합니다.',
  })
  @ApiParam({ name: 'id', description: '디바이스 UUID' })
  @ApiResponse({ status: 200, description: '삭제 성공' })
  @ApiResponse({ status: 404, description: '디바이스를 찾을 수 없음' })
  async removeDevice(@Param('id') id: string) {
    await this.deviceService.removeDevice(id);
    return { message: '디바이스가 삭제되었습니다.' };
  }

  @Post('verify-totp')
  @ApiOperation({
    summary: 'TOTP 코드 검증',
    description:
      'Google Authenticator 앱에서 생성된 6자리 코드를 검증하여 디바이스를 신뢰할 수 있는 기기로 등록합니다.',
  })
  @ApiResponse({
    status: 201,
    description: 'TOTP 검증 결과 반환',
    schema: {
      properties: {
        success: { type: 'boolean', description: '검증 성공 여부' },
        message: { type: 'string', description: '결과 메시지' },
      },
    },
  })
  @ApiResponse({ status: 400, description: '잘못된 요청 (실패 횟수 초과 등)' })
  @ApiResponse({ status: 404, description: '디바이스를 찾을 수 없음' })
  async verifyTotp(@Body() dto: VerifyTotpDto) {
    return this.deviceService.verifyTotp(dto);
  }
}
