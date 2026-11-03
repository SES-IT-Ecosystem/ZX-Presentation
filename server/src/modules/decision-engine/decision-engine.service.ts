import { Injectable } from '@nestjs/common';
import { CalculateRentVsBuyDto } from './dto/calculate-rent-vs-buy.dto';

export interface HorizonComparison {
  year: number;
  totalRentPaid: number;
  rentInvestmentPortfolioValue: number; // Downpayment invested instead + monthly diff
  totalBuyCostPaid: number; // Downpayment + EMIs + Maintenance
  propertyEstimatedValue: number;
  buyerNetWorth: number; // Property value - remaining loan
  renterNetWorth: number; // Investment portfolio
  netAdvantage: 'BUY' | 'RENT';
  differenceAmount: number;
}

@Injectable()
export class DecisionEngineService {
  calculateRentVsBuy(dto: CalculateRentVsBuyDto) {
    const downpaymentRatio = dto.region === 'UAE' ? 0.20 : 0.20; // 20% standard
    const downpayment = dto.propertyPurchasePrice * downpaymentRatio;
    const loanAmount = dto.propertyPurchasePrice - downpayment;

    // Monthly EMI calculation
    const monthlyRate = dto.annualInterestRate / (12 * 100);
    const totalMonths = dto.loanTenureYears * 12;
    const monthlyEMI =
      (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
      (Math.pow(1 + monthlyRate, totalMonths) - 1);

    const horizons = [3, 5, 10];
    const comparisonResults: HorizonComparison[] = [];

    let breakEvenYear: number | null = null;

    for (let yr = 1; yr <= 15; yr++) {
      // 1. Renter side
      // Initial portfolio = downpayment invested in alternative assets
      const months = yr * 12;
      let totalRentPaid = 0;
      let currentRent = dto.monthlyRentBudget;

      for (let y = 1; y <= yr; y++) {
        totalRentPaid += currentRent * 12;
        currentRent *= (1 + dto.annualRentInflation / 100);
      }

      // Compound return on downpayment
      const downpaymentGrown = downpayment * Math.pow(1 + dto.alternativeInvestmentReturn / 100, yr);
      const renterNetWorth = Math.round(downpaymentGrown);

      // 2. Buyer side
      const totalEMIPaid = monthlyEMI * months;
      const maintenanceEstimate = (dto.propertyPurchasePrice * 0.01) * yr; // 1% per yr maintenance/taxes
      const totalBuyCostPaid = Math.round(downpayment + totalEMIPaid + maintenanceEstimate);

      const propertyEstimatedValue = Math.round(
        dto.propertyPurchasePrice * Math.pow(1 + dto.annualPropertyAppreciation / 100, yr),
      );

      // Remaining loan principal approximation
      const pRatio = Math.max(0, 1 - (yr / dto.loanTenureYears));
      const remainingLoan = loanAmount * pRatio;
      const buyerNetWorth = Math.round(propertyEstimatedValue - remainingLoan);

      const diff = buyerNetWorth - renterNetWorth;
      const netAdvantage = diff >= 0 ? 'BUY' : 'RENT';

      if (diff >= 0 && breakEvenYear === null) {
        breakEvenYear = yr;
      }

      if (horizons.includes(yr)) {
        comparisonResults.push({
          year: yr,
          totalRentPaid: Math.round(totalRentPaid),
          rentInvestmentPortfolioValue: renterNetWorth,
          totalBuyCostPaid,
          propertyEstimatedValue,
          buyerNetWorth,
          renterNetWorth,
          netAdvantage,
          differenceAmount: Math.abs(diff),
        });
      }
    }

    // Recommendation heuristics (BRD §6.2)
    let recommendation: 'BUY' | 'RENT' | 'WAIT' = 'RENT';
    const reasons: string[] = [];
    const riskFlags: string[] = [];

    // Financial stress test
    const emiToIncome = (monthlyEMI / dto.monthlyIncome) * 100;
    if (emiToIncome > 45) {
      riskFlags.push(`EMI would consume ${emiToIncome.toFixed(1)}% of income (healthy limit is <40%).`);
      recommendation = 'WAIT';
      reasons.push('High debt-to-income commitment puts financial liquidity at risk.');
    }

    if (dto.currentSavings < downpayment * 1.25) {
      riskFlags.push('Savings are tight for the required downpayment + emergency safety reserve.');
      if (recommendation !== 'WAIT') recommendation = 'WAIT';
      reasons.push('Insufficient emergency cushion remaining after 20% downpayment.');
    }

    if (recommendation !== 'WAIT') {
      if (dto.expectedStayYears >= (breakEvenYear || 6)) {
        recommendation = 'BUY';
        reasons.push(
          `Your ${dto.expectedStayYears}-year stay horizon exceeds the estimated break-even period of ${breakEvenYear || 5} years.`,
        );
        reasons.push(`Net worth under ownership builds approximately +${comparisonResults.find(h => h.year === 5)?.differenceAmount.toLocaleString() || '15%'} more wealth over 5 years.`);
      } else {
        recommendation = 'RENT';
        reasons.push(`Stay duration (${dto.expectedStayYears} yrs) is under break-even timeline (${breakEvenYear || 6} yrs).`);
        reasons.push('Investing downpayment capital in diversified assets preserves mobility and liquidity.');
      }
    }

    return {
      recommendation,
      breakEvenYear: breakEvenYear || '10+ years',
      monthlyEMI: Math.round(monthlyEMI),
      downpaymentRequired: Math.round(downpayment),
      reasons,
      riskFlags,
      horizons: comparisonResults,
    };
  }
}

