import { IsEnum, IsNumber, IsOptional, IsString, IsArray, IsBoolean, Min, Max } from 'class-validator';
import { TargetRegion, LivingIntent, FacingPreference, FurnishingPreference } from '../living-profile.entity';

export class CreateOrUpdateLivingProfileDto {
  @IsEnum(TargetRegion)
  @IsOptional()
  region?: TargetRegion;

  @IsEnum(LivingIntent)
  @IsOptional()
  intent?: LivingIntent;

  @IsString()
  city!: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  preferredLocalities?: string[];

  @IsNumber()
  @Min(0)
  monthlyIncome!: number;

  @IsNumber()
  @Min(0)
  budgetMin!: number;

  @IsNumber()
  @Min(0)
  budgetMax!: number;

  @IsString()
  @IsOptional()
  workplaceLocation?: string;

  @IsNumber()
  @Min(5)
  @Max(180)
  @IsOptional()
  maxCommuteMinutes?: number;

  @IsNumber()
  @Min(1)
  @IsOptional()
  householdSize?: number;

  @IsEnum(FacingPreference)
  @IsOptional()
  facingPreference?: FacingPreference;

  @IsEnum(FurnishingPreference)
  @IsOptional()
  furnishingPreference?: FurnishingPreference;

  @IsBoolean()
  @IsOptional()
  hasPets?: boolean;

  @IsBoolean()
  @IsOptional()
  roommateOpenness?: boolean;

  @IsNumber()
  @Min(1)
  @IsOptional()
  plannedStayDurationMonths?: number;

  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  careerMobilityRisk?: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  lifestyleTags?: string[];
}

