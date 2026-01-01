import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateEntryTokenDto, VerifyEntryTokenDto } from './entry-token.dto';
import { EntryTokenService } from './entry-token.service';

@ApiTags('entry-token')
@Controller('api/entry-token')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EntryTokenController {
  constructor(private readonly tokenService: EntryTokenService) {}

  @Post()
  @ApiOperation({
    summary: '출입 토큰 생성',
    description: '신뢰된 디바이스로 30초 유효한 출입 토큰을 생성합니다.',
  })
  @ApiResponse({ status: 201, description: '토큰 생성 성공, 64자 hex 토큰 반환' })
  @ApiResponse({ status: 400, description: '디바이스가 신뢰되지 않음' })
  @ApiResponse({ status: 404, description: '사용자 또는 디바이스를 찾을 수 없음' })
  async createToken(@Body() dto: CreateEntryTokenDto) {
    return this.tokenService.createToken(dto);
  }
}

@ApiTags('entry-token')
@Controller('api/verify-entry-token')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class VerifyEntryTokenController {
  constructor(private readonly tokenService: EntryTokenService) {}

  @Post()
  @ApiOperation({
    summary: '출입 토큰 검증',
    description: '게이트 단말기에서 출입 토큰을 검증하고 1회 사용 처리합니다.',
  })
  @ApiResponse({ status: 200, description: '토큰 검증 성공, 출입 허가' })
  @ApiResponse({ status: 400, description: '토큰 만료 또는 이미 사용됨' })
  @ApiResponse({ status: 404, description: '토큰을 찾을 수 없음' })
  async verifyToken(@Body() dto: VerifyEntryTokenDto) {
    return this.tokenService.verifyToken(dto);
  }
}
