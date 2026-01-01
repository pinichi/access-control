import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as otplib from 'otplib';
import { Repository } from 'typeorm';

import { DeviceDto, VerifyTotpDto } from './device.dto';
import { Device } from './device.entity';

@Injectable()
export class DeviceService {
  constructor(
    @InjectRepository(Device)
    private deviceRepository: Repository<Device>,
  ) {}

  async registerDevice(dto: DeviceDto): Promise<{
    id: string;
    otpAuthUrl: string;
  }> {
    const existingDevice = await this.deviceRepository.findOne({ where: { userId: dto.userId } });
    if (existingDevice) {
      throw new ConflictException(
        '이미 등록된 기기가 있습니다. 기기를 교체하려면 DELETE /api/device/:id로 먼저 삭제하세요.',
      );
    }

    const secret = otplib.authenticator.generateSecret();

    // Device 생성
    const device = this.deviceRepository.create({
      ...dto,
      isTrusted: false,
      otpSecret: secret,
      failedOtpAttempts: 0,
    });
    const savedDevice = await this.deviceRepository.save(device);

    // TOTP URL 생성 (웹: QR 코드 변환, 모바일: 딥링크)
    const otpAuthUrl = otplib.authenticator.keyuri(
      dto.userId, // 사용자 식별자
      'AccessControl', // 앱 이름
      secret,
    );

    return {
      id: savedDevice.id,
      otpAuthUrl,
    };
  }

  async findByUser(userId: string): Promise<Device | null> {
    return this.deviceRepository.findOne({
      where: { userId },
    });
  }

  async findOne(id: string): Promise<Device> {
    const device = await this.deviceRepository.findOne({ where: { id } });
    if (!device) {
      throw new NotFoundException('기기를 찾을 수 없습니다');
    }
    return device;
  }

  async setTrusted(deviceId: string, trusted: boolean): Promise<Device> {
    const device = await this.findOne(deviceId);
    device.isTrusted = trusted;
    if (trusted) {
      device.lastVerifiedAt = new Date();
      device.failedOtpAttempts = 0;
    }
    return this.deviceRepository.save(device);
  }

  async checkNeedsReauth(deviceId: string): Promise<boolean> {
    const device = await this.findOne(deviceId);

    if (!device.lastVerifiedAt) {
      return true; // 한 번도 인증하지 않음
    }

    // 1년 경과 확인
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    if (device.lastVerifiedAt < oneYearAgo) {
      // 재인증 필요 - 신뢰 상태 해제
      device.isTrusted = false;
      await this.deviceRepository.save(device);
      return true;
    }

    return false;
  }

  async incrementFailedAttempts(deviceId: string): Promise<number> {
    const device = await this.findOne(deviceId);
    device.failedOtpAttempts += 1;
    await this.deviceRepository.save(device);
    return device.failedOtpAttempts;
  }

  async removeDevice(deviceId: string): Promise<void> {
    const device = await this.findOne(deviceId);
    await this.deviceRepository.remove(device);
  }

  async verifyTotp(dto: VerifyTotpDto): Promise<{ success: boolean; message: string }> {
    // 기기 조회
    const device = await this.findOne(dto.deviceId);

    if (!device.otpSecret) {
      throw new NotFoundException('기기에 TOTP 시크릿이 설정되지 않았습니다');
    }

    // 실패 횟수 확인
    if (device.failedOtpAttempts >= 3) {
      throw new BadRequestException('너무 많은 실패 시도. 관리자에게 문의하세요.');
    }

    // TOTP 검증
    const isValid = otplib.authenticator.verify({
      token: dto.code,
      secret: device.otpSecret,
    });

    if (isValid) {
      // 성공 - Device를 신뢰할 수 있는 기기로 설정
      await this.setTrusted(dto.deviceId, true);

      return {
        success: true,
        message: 'TOTP 인증 성공',
      };
    } else {
      // 실패 - 실패 횟수 증가
      const failedCount = await this.incrementFailedAttempts(dto.deviceId);

      if (failedCount >= 3) {
        throw new BadRequestException('너무 많은 실패 시도. 관리자에게 문의하세요.');
      }

      return {
        success: false,
        message: `TOTP 코드가 일치하지 않습니다 (${failedCount}/3)`,
      };
    }
  }
}
