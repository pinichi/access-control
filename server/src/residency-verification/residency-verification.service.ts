import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AccessStatus } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { ResidencyVerificationDto } from './residency-verification.dto';
import { ResidencyVerification, VerificationStatus } from './residency-verification.entity';

@Injectable()
export class ResidencyVerificationService {
  constructor(
    @InjectRepository(ResidencyVerification)
    private verificationRepository: Repository<ResidencyVerification>,
    private usersService: UsersService,
  ) {}

  async verifyResident(dto: ResidencyVerificationDto): Promise<ResidencyVerification> {
    const verification = await this.verificationRepository.findOne({
      where: { userId: dto.userId },
    });

    if (!verification) {
      throw new NotFoundException('입주민 검증 요청을 찾을 수 없습니다');
    }

    if (verification.status !== VerificationStatus.PENDING) {
      throw new BadRequestException('이미 처리된 요청입니다');
    }

    // ResidencyVerification 업데이트
    verification.status = dto.status;
    verification.reviewedAt = new Date();
    verification.reviewerId = dto.reviewerId;
    if (dto.reason) {
      verification.reason = dto.reason;
    }

    const updated = await this.verificationRepository.save(verification);

    // User accessStatus 업데이트
    const newAccessStatus =
      dto.status === VerificationStatus.APPROVED ? AccessStatus.ACTIVE : AccessStatus.SUSPENDED;

    await this.usersService.updateAccessStatus(dto.userId, newAccessStatus);

    return updated;
  }

  async findPendingVerifications(): Promise<ResidencyVerification[]> {
    return this.verificationRepository.find({
      where: { status: VerificationStatus.PENDING },
      relations: ['user'],
      order: { requestedAt: 'DESC' },
    });
  }
}
