import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { User } from '../../../user/user.entity';

export enum PropertyRegion {
  INDIA = 'INDIA',
  UAE = 'UAE',
}

export enum PropertyListingType {
  RENT = 'RENT',
  BUY = 'BUY',
  CO_LIVING = 'CO_LIVING',
  PG = 'PG',
}

export enum VerificationStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

export enum FacingDirection {
  EAST = 'EAST',
  NORTH = 'NORTH',
  NORTH_EAST = 'NORTH_EAST',
  WEST = 'WEST',
  SOUTH = 'SOUTH',
}

@Entity({ tableName: 'properties' })
export class PropertyEntity {
  @PrimaryKey()
  id!: number;

  @Property()
  title!: string;

  @Property()
  city!: string;

  @Property()
  location!: string;

  @Enum(() => PropertyRegion)
  region: PropertyRegion = PropertyRegion.INDIA;

  @Enum(() => PropertyListingType)
  listingType: PropertyListingType = PropertyListingType.RENT;

  @Property({ type: 'bigint' })
  price!: number; // Rent per month or Total Purchase Price

  @Property({ type: 'bigint', default: 0 })
  securityDeposit: number = 0;

  @Property()
  bedrooms!: number;

  @Property()
  bathrooms!: number;

  @Property({ nullable: true })
  carpetAreaSqFt?: number;

  @Enum(() => FacingDirection)
  facing: FacingDirection = FacingDirection.EAST;

  @Property({ default: false })
  petFriendly: boolean = false;

  @Property({ default: false })
  bachelorFriendly: boolean = true;

  @Property({ type: 'json' })
  amenities: string[] = [];

  // Zero-Broker & Verification pipeline (BRD §6.3, §19)
  @Enum(() => VerificationStatus)
  verificationStatus: VerificationStatus = VerificationStatus.PENDING;

  @Property({ nullable: true })
  titleDeedDocUrl?: string;

  @Property({ nullable: true })
  ownerGovtIdUrl?: string;

  @Property({ default: 'available' })
  status!: 'available' | 'rented' | 'sold';

  @ManyToOne(() => User)
  owner!: User;

  @Property({ onCreate: () => new Date() })
  createdAt?: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt?: Date = new Date();
}
