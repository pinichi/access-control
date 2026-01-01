import * as bcrypt from 'bcryptjs';
import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Device } from '../device/device.entity';
import { ResidencyVerification } from '../residency-verification/residency-verification.entity';

export enum UserRole {
  ADMIN = 'ADMIN',
  RESIDENT = 'RESIDENT',
}

export enum AccessStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  EXPIRED = 'EXPIRED',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @Column()
  password: string; // hash 값으로 저장

  @Column()
  buildingNumber: number; // 동

  @Column()
  unitNumber: number; // 호수

  @Column()
  phoneNumber: string; // 핸드폰번호

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.RESIDENT,
  })
  role: UserRole;

  @Column({
    type: 'enum',
    enum: AccessStatus,
    default: AccessStatus.PENDING,
  })
  accessStatus: AccessStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToOne(() => ResidencyVerification, (verification) => verification.user)
  residencyVerification: ResidencyVerification;

  @OneToOne(() => Device, (device) => device.user)
  device: Device;

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.password) {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    }
  }
}
