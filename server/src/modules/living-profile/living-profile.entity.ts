import { Entity, PrimaryKey, Property, OneToOne, Enum } from '@mikro-orm/core';
import { User } from '../user/user.entity';

export enum TargetRegion {
  INDIA = 'INDIA',
  UAE = 'UAE',
}

export enum LivingIntent {
  RENT = 'RENT',
  BUY = 'BUY',
  UNDECIDED = 'UNDECIDED',
  CO_LIVING = 'CO_LIVING',
}

export enum FacingPreference {
  ANY = 'ANY',
  EAST = 'EAST',
  NORTH = 'NORTH',
  NORTH_EAST = 'NORTH_EAST',
  WEST = 'WEST',
  SOUTH = 'SOUTH',
}

export enum FurnishingPreference {
  ANY = 'ANY',
  FULLY_FURNISHED = 'FULLY_FURNISHED',
  SEMI_FURNISHED = 'SEMI_FURNISHED',
  UNFURNISHED = 'UNFURNISHED',
}

@Entity({ tableName: 'living_profiles' })
export class LivingProfile {
  @PrimaryKey()
  id!: number;

  @OneToOne(() => User, { owner: true, unique: true })
  user!: User;

  @Enum(() => TargetRegion)
  region: TargetRegion = TargetRegion.INDIA;

  @Enum(() => LivingIntent)
  intent: LivingIntent = LivingIntent.RENT;

  @Property()
  city!: string;

  @Property({ type: 'json' })
  preferredLocalities: string[] = [];

  @Property({ type: 'decimal', precision: 12, scale: 2 })
  monthlyIncome!: number;

  @Property({ type: 'decimal', precision: 12, scale: 2 })
  budgetMin!: number;

  @Property({ type: 'decimal', precision: 12, scale: 2 })
  budgetMax!: number;

  @Property({ nullable: true })
  workplaceLocation?: string;

  @Property({ default: 45 })
  maxCommuteMinutes: number = 45;

  @Property({ default: 1 })
  householdSize: number = 1;

  @Enum(() => FacingPreference)
  facingPreference: FacingPreference = FacingPreference.ANY;

  @Enum(() => FurnishingPreference)
  furnishingPreference: FurnishingPreference = FurnishingPreference.ANY;

  @Property({ default: false })
  hasPets: boolean = false;

  @Property({ default: false })
  roommateOpenness: boolean = false;

  @Property({ default: 12 })
  plannedStayDurationMonths: number = 12;

  @Property({ default: 3 })
  careerMobilityRisk: number = 3; // 1-5 scale (1: very stable, 5: high chance of moving)

  @Property({ type: 'json', nullable: true })
  lifestyleTags: string[] = [];

  // Computed Living Score (0-100)
  @Property({ default: 75 })
  livingScore: number = 75;

  @Property({ type: 'json', nullable: true })
  recommendationOutput?: {
    livingScoreBreakdown: {
      budgetHealth: number;
      commuteFeasibility: number;
      flexibilityScore: number;
    };
    recommendedPropertyTypes: string[];
    rentVsBuySignal: 'RENT' | 'BUY' | 'WAIT';
    keyInsights: string[];
  };

  @Property({ onCreate: () => new Date(), onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}

