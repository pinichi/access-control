import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';

import {
  ResidencyVerification,
  VerificationStatus,
} from '../residency-verification/residency-verification.entity';
import { CreateUserDto } from './user.dto';
import { AccessStatus, User, UserRole } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(ResidencyVerification)
    private residencyVerificationRepository: Repository<ResidencyVerification>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { email, password, ...userData } = createUserDto;

    // 이메일 중복 체크
    const existingUser = await this.usersRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('이미 존재하는 이메일입니다');
    }

    // 비밀번호 해싱
    const hashedPassword = await bcrypt.hash(password, 10);

    // 사용자 생성
    const user = this.usersRepository.create({
      email,
      password: hashedPassword,
      ...userData,
      role: userData.role || UserRole.RESIDENT,
      accessStatus: AccessStatus.PENDING,
    });

    const savedUser = await this.usersRepository.save(user);

    // ResidencyVerification 인스턴스 생성
    const verification = this.residencyVerificationRepository.create({
      userId: savedUser.id,
      status: VerificationStatus.PENDING,
    });
    await this.residencyVerificationRepository.save(verification);

    return savedUser;
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({
      select: [
        'id',
        'email',
        'name',
        'buildingNumber',
        'unitNumber',
        'role',
        'accessStatus',
        'createdAt',
        'updatedAt',
      ],
      relations: ['residencyVerification'],
    });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['residencyVerification'],
    });
    if (!user) {
      throw new NotFoundException('사용자를 찾을 수 없습니다');
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async updateAccessStatus(userId: string, status: AccessStatus): Promise<User> {
    const user = await this.findOne(userId);
    user.accessStatus = status;
    return this.usersRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('사용자를 찾을 수 없습니다');
    }
  }
}
