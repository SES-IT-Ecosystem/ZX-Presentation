import { IsEnum, IsNumber, IsOptional, IsString, IsArray, IsBoolean, Min } from 'class-validator';
import { PropertyRegion, PropertyListingType, FacingDirection, VerificationStatus } from './entities/property.entity';

export class CreatePropertyDto {
  @IsString()
  title!: string;

  @IsString()
  city!: string;

  @IsString()
  location!: string;

  @IsEnum(PropertyRegion)
  @IsOptional()
  region?: PropertyRegion = PropertyRegion.INDIA;

  @IsEnum(PropertyListingType)
  @IsOptional()
  listingType?: PropertyListingType = PropertyListingType.RENT;

  @IsNumber()
  @Min(0)
  price!: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  securityDeposit?: number;

  @IsNumber()
  @Min(0)
  bedrooms!: number;

  @IsNumber()
  @Min(0)
  bathrooms!: number;

  @IsNumber()
  @IsOptional()
  carpetAreaSqFt?: number;

  @IsEnum(FacingDirection)
  @IsOptional()
  facing?: FacingDirection = FacingDirection.EAST;

  @IsBoolean()
  @IsOptional()
  petFriendly?: boolean = false;

  @IsBoolean()
  @IsOptional()
  bachelorFriendly?: boolean = true;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  amenities?: string[] = [];

  @IsString()
  @IsOptional()
  titleDeedDocUrl?: string;

  @IsString()
  @IsOptional()
  ownerGovtIdUrl?: string;
}

export class QueryMarketplaceDto {
  @IsEnum(PropertyRegion)
  @IsOptional()
  region?: PropertyRegion;

  @IsEnum(PropertyListingType)
  @IsOptional()
  listingType?: PropertyListingType;

  @IsString()
  @IsOptional()
  city?: string;

  @IsNumber()
  @IsOptional()
  maxPrice?: number;

  @IsNumber()
  @IsOptional()
  bedrooms?: number;

  @IsBoolean()
  @IsOptional()
  verifiedOnly?: boolean = true;
}

