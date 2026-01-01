import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Device } from '../device/device.entity';
import { User } from '../users/user.entity';

@Entity('entry_tokens')
export class EntryToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  deviceId: string;

  @CreateDateColumn()
  issuedAt: Date; // 발급 시각

  @Column()
  expiresAt: Date; // 만료 시각 (예: 30초)

  @Column({ nullable: true })
  usedAt: Date; // 사용 완료 시 기록

  @Column({ default: 0 })
  attemptCount: number; // 재사용/실패 시도 카운트

  @Column({ unique: true })
  tokenString: string; // QR 코드에 들어가는 문자열

  // Relations
  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Device, (device) => device.entryTokens)
  @JoinColumn({ name: 'deviceId' })
  device: Device;
}
