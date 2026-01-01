import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { EntryToken } from '../entry-token/entry-token.entity';
import { User } from '../users/user.entity';

export enum DeviceType {
  IOS = 'IOS',
  ANDROID = 'ANDROID',
}

@Entity('devices')
export class Device {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({
    type: 'enum',
    enum: DeviceType,
  })
  type: DeviceType;

  @Column()
  name: string;

  @Column({ default: false })
  isTrusted: boolean;

  @Column()
  otpSecret: string; // TOTP 시크릿 (기기별, 등록 시 자동 생성)

  @Column({ nullable: true })
  lastVerifiedAt: Date; // 마지막 TOTP 인증 시각 (최초 검증 전까지 null)

  @Column({ default: 0 })
  failedOtpAttempts: number; // TOTP 실패 횟수 (3회 초과 시 잠금)

  @CreateDateColumn()
  registeredAt: Date;

  @OneToOne(() => User, (user) => user.device)
  @JoinColumn({ name: 'userId' })
  user: User;

  @OneToMany(() => EntryToken, (token) => token.device)
  entryTokens: EntryToken[];
}
