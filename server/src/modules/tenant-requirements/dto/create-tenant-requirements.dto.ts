import { 
  IsString, 
  IsNumber, 
  IsArray, 
  IsOptional, 
  IsBoolean, 
  IsDateString 
} from 'class-validator';

export class CreateTenantRequirementDto {
  @IsString()
  intent!: string;

  @IsArray()
  @IsString({ each: true })
  property_types!: string[]; // Plural

  // Accept numbers or strings for BigInt compatibility
  @IsOptional()
  budget_min!: number | string;

  @IsOptional()
  budget_max!: number | string;

  @IsArray()
  @IsString({ each: true })
  preferred_locations!: string[]; // Changed from 'locations'

  // --- Commute ---
  @IsOptional()
  @IsString()
  work_location?: string;

  @IsOptional()
  @IsNumber()
  max_commute_time?: number;

  // --- Lifestyle ---
  @IsOptional()
  @IsString()
  family_structure?: string;

  @IsOptional()
  @IsNumber()
  occupants_count?: number;

  @IsOptional()
  @IsBoolean()
  pets_allowed?: boolean;

  @IsOptional()
  @IsBoolean()
  roommate_openness?: boolean;

  @IsOptional()
  @IsString()
  furnishing_preference?: string;

  @IsOptional()
  @IsString()
  facing_preference?: string;

  // --- Stability ---
  @IsOptional()
  @IsString()
  employment_type?: string;

  @IsOptional()
  @IsDateString()
  move_in_date?: string;
}