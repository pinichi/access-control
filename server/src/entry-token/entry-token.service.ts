import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as crypto from 'crypto';
import { Repository } from 'typeorm';

import { DeviceService } from '../device/device.service';
import { CreateEntryTokenDto, VerifyEntryTokenDto } from './entry-token.dto';
import { EntryToken } from './entry-token.entity';

@Injectable()
export class EntryTokenService {
  constructor(
    @InjectRepository(EntryToken)
    private tokenRepository: Repository<EntryToken>,
    private deviceService: DeviceService,
  ) {}

  async createToken(dto: CreateEntryTokenDto): Promise<{
    tokenString: string;
    expiresAt: Date;
  }> {
    // 디바이스 검증
    const device = await this.deviceService.findOne(dto.deviceId);

    if (!device.isTrusted) {
      throw new UnauthorizedException('신뢰할 수 없는 기기입니다. TOTP 인증을 먼저 완료해주세요.');
    }

    // 1년 재인증 필요 여부 확인
    const needsReauth = await this.deviceService.checkNeedsReauth(dto.deviceId);
    if (needsReauth) {
      throw new UnauthorizedException('기기 재인증이 필요합니다. TOTP 인증을 다시 완료해주세요.');
    }

    if (device.userId !== dto.userId) {
      throw new BadRequestException('사용자와 기기가 일치하지 않습니다');
    }

    // 기존 미사용 토큰 삭제
    await this.tokenRepository.delete({
      deviceId: dto.deviceId,
      usedAt: null,
    });

    // 토큰 문자열 생성
    const tokenString = crypto.randomBytes(32).toString('hex');

    // 토큰 생성 (30초 유효)
    const token = this.tokenRepository.create({
      userId: dto.userId,
      deviceId: dto.deviceId,
      tokenString,
      expiresAt: new Date(Date.now() + 30 * 1000), // 30초
    });

    const savedToken = await this.tokenRepository.save(token);

    return {
      tokenString: savedToken.tokenString,
      expiresAt: savedToken.expiresAt,
    };
  }

  async verifyToken(
    dto: VerifyEntryTokenDto,
  ): Promise<{ valid: boolean; userId?: string; message?: string }> {
    const token = await this.tokenRepository.findOne({
      where: { tokenString: dto.tokenString },
      relations: ['user'],
    });

    if (!token) {
      return { valid: false, message: '유효하지 않은 토큰입니다' };
    }

    // 이미 사용됨
    if (token.usedAt) {
      token.attemptCount += 1;
      await this.tokenRepository.save(token);
      return { valid: false, message: '이미 사용된 토큰입니다' };
    }

    // 만료됨
    if (new Date() > token.expiresAt) {
      token.attemptCount += 1;
      await this.tokenRepository.save(token);
      return { valid: false, message: '만료된 토큰입니다' };
    }

    // 성공
    token.usedAt = new Date();
    await this.tokenRepository.save(token);

    return {
      valid: true,
      userId: token.userId,
      message: '입장 허가',
    };
  }
}
