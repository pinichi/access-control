import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNumber, IsOptional, IsString, MinLength } from 'class-validator';

import { UserRole } from './user.entity';

export class BaseUserDto {
  @ApiProperty({
    description: '이름',
    example: '홍길동',
  })
  name: string;

  @ApiProperty({
    description: '이메일',
    example: 'resident@test.com',
  })
  email: string;

  @ApiProperty({
    description: '동 번호',
    example: 101,
  })
  buildingNumber: number;

  @ApiProperty({
    description: '호수',
    example: 304,
  })
  unitNumber: number;

  @ApiProperty({
    description: '전화번호',
    example: '010-1234-5678',
  })
  phoneNumber: string;

  @ApiProperty({
    description: '사용자 역할',
    enum: UserRole,
    example: UserRole.RESIDENT,
  })
  role?: UserRole;
}

export class UserDto extends BaseUserDto {
  @ApiProperty({
    description: '사용자 ID (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id: string;
}

export class CreateUserDto extends BaseUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(24)
  name: string;

  @IsNumber()
  @MinLength(3)
  buildingNumber: number;

  @IsNumber()
  @MinLength(4)
  unitNumber: number;

  @IsString()
  phoneNumber: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @IsString()
  @MinLength(6)
  @ApiProperty({
    description: '비밀번호 (최소 6자, 영문+숫자 조합 권장)',
    example: 'MySecurePass123!',
    minLength: 6,
    writeOnly: true, // Swagger에서 응답에 포함하지 않음
  })
  password: string;
}
