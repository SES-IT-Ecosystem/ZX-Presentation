import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { User } from '../user/user.entity';
import { PropertyEntity } from '../owner/property/entities/property.entity';

export enum BookingStatus {
  INITIATED = 'INITIATED',
  DEPOSIT_HELD = 'DEPOSIT_HELD',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentGateway {
  RAZORPAY = 'RAZORPAY', // India
  STRIPE = 'STRIPE',     // UAE
}

@Entity({ tableName: 'bookings' })
export class Booking {
  @PrimaryKey()
  id!: number;

  @ManyToOne(() => User)
  tenant!: User;

  @ManyToOne(() => PropertyEntity)
  property!: PropertyEntity;

  @Enum(() => BookingStatus)
  status: BookingStatus = BookingStatus.INITIATED;

  @Property({ type: 'decimal', precision: 12, scale: 2 })
  depositAmount!: number;

  @Enum(() => PaymentGateway)
  gateway: PaymentGateway = PaymentGateway.RAZORPAY;

  @Property({ nullable: true })
  transactionReference?: string;

  @Property({ nullable: true })
  moveInDate?: Date;

  @Property({ type: 'json', nullable: true })
  inspectionChecklist?: {
    item: string;
    completed: boolean;
    notes?: string;
  }[];

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}

