import {
  Entity,
  PrimaryKey,
  Property,
  ManyToOne,
} from '@mikro-orm/core';
import { User } from '../user/user.entity';

@Entity({ tableName: 'tenant_requirements' })
export class TenantRequirement {

  @PrimaryKey()
  id!: number;

  @ManyToOne(() => User)
  user!: User;

  // intent: 'rent' | 'buy' | 'share' | 'invest' [cite: 765, 770]
  @Property()
  intent!: string;

  // Property Preferences
  @Property({ type: 'json' })
  property_types!: string[]; // e.g., ["apartment", "villa"]

  // 💰 Financials (BigInt for Buy budgets) [cite: 756]
  @Property({ type: 'bigint' })
  budget_min!: string; // BigInt serialized as string

  @Property({ type: 'bigint' })
  budget_max!: string;

  // 📍 Location & Commute Intelligence [cite: 757, 758]
  @Property({ type: 'json' })
  preferred_locations!: string[];

  @Property({ nullable: true })
  work_location?: string;

  @Property({ nullable: true })
  max_commute_time?: number; // in minutes

  // 🏠 Lifestyle & Compatibility [cite: 759-764]
  @Property({ nullable: true })
  family_structure?: string; // 'single', 'couple', 'family_kids', 'family_parents'

  @Property({ nullable: true })
  occupants_count?: number;

  @Property({ default: false })
  pets_allowed: boolean = false;

  @Property({ default: false })
  roommate_openness: boolean = false;

  @Property({ nullable: true })
  furnishing_preference?: string; // 'full', 'semi', 'none'

  @Property({ nullable: true })
  facing_preference?: string; // 'east', 'north', etc.

  // 👔 Stability Score Inputs [cite: 755]
  @Property({ nullable: true })
  employment_type?: string; // 'salaried', 'business', 'freelance'

  // 📅 Timeline [cite: 765]
  @Property({ nullable: true })
  move_in_date?: Date;

  @Property({ onCreate: () => new Date() })
  created_at?: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updated_at?: Date = new Date();
}