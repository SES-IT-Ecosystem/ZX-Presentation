import { IsNumber, IsOptional, Min, Max, IsEnum } from 'class-validator';
import { TargetRegion } from '../living-profile/living-profile.entity';

export class CalculateRentVsBuyDto {
  @IsEnum(TargetRegion)
  @IsOptional()
  region?: TargetRegion = TargetRegion.INDIA;

  @IsNumber()
  @Min(0)
  monthlyIncome!: number;

  @IsNumber()
  @Min(0)
  currentSavings!: number;

  @IsNumber()
  @Min(0)
  monthlyRentBudget!: number;

  @IsNumber()
  @Min(0)
  propertyPurchasePrice!: number;

  @IsNumber()
  @Min(1)
  @Max(30)
  @IsOptional()
  loanTenureYears: number = 20;

  @IsNumber()
  @Min(1)
  @Max(20)
  @IsOptional()
  annualInterestRate: number = 8.5; // Configurable (8.5% IN, ~4.5% UAE)

  @IsNumber()
  @Min(1)
  @Max(30)
  @IsOptional()
  expectedStayYears: number = 5;

  @IsNumber()
  @Min(0)
  @Max(15)
  @IsOptional()
  annualRentInflation: number = 6.0; // 6% default rent escalation

  @IsNumber()
  @Min(0)
  @Max(15)
  @IsOptional()
  annualPropertyAppreciation: number = 6.0; // 6% capital appreciation

  @IsNumber()
  @Min(0)
  @Max(20)
  @IsOptional()
  alternativeInvestmentReturn: number = 10.0; // Equity / MF return on saved downpayment
}

