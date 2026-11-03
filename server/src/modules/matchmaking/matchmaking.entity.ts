import { Entity, PrimaryKey, Property, ManyToOne, Enum } from '@mikro-orm/core';
import { User } from '../user/user.entity';

export enum CleanlinessLevel {
  VERY_HIGH = 'VERY_HIGH',
  MODERATE = 'MODERATE',
  RELAXED = 'RELAXED',
}

export enum WorkSchedule {
  DAY_SHIFT = 'DAY_SHIFT',
  NIGHT_SHIFT = 'NIGHT_SHIFT',
  HYBRID_REMOTE = 'HYBRID_REMOTE',
}

export enum DietPreference {
  ANY = 'ANY',
  VEGETARIAN = 'VEGETARIAN',
  VEGAN = 'VEGAN',
  NON_VEGETARIAN = 'NON_VEGETARIAN',
}

@Entity({ tableName: 'matchmaking_profiles' })
export class MatchmakingProfile {
  @PrimaryKey()
  id!: number;

  @ManyToOne(() => User)
  user!: User;

  @Property({ default: true })
  optedIn: boolean = true;

  @Property()
  targetCity!: string;

  @Property({ type: 'decimal', precision: 10, scale: 2 })
  maxBudgetPerPerson!: number;

  @Enum(() => CleanlinessLevel)
  cleanliness: CleanlinessLevel = CleanlinessLevel.VERY_HIGH;

  @Enum(() => WorkSchedule)
  schedule: WorkSchedule = WorkSchedule.DAY_SHIFT;

  @Enum(() => DietPreference)
  diet: DietPreference = DietPreference.ANY;

  @Property({ default: false })
  smoker: boolean = false;

  @Property({ default: true })
  guestsAllowed: boolean = true;

  @Property({ default: 'English, Hindi' })
  languages: string = 'English, Hindi';

  @Property({ default: 'Single professional looking for clean, quiet flatmate.' })
  bio: string = '';

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();
}

