import { Injectable, NotFoundException } from '@nestjs/common';
import { EntityRepository } from '@mikro-orm/core';
import { InjectRepository } from '@mikro-orm/nestjs';
import { LivingProfile, TargetRegion, LivingIntent } from './living-profile.entity';
import { CreateOrUpdateLivingProfileDto } from './dto/create-living-profile.dto';
import { User } from '../user/user.entity';

@Injectable()
export class LivingProfileService {
  constructor(
    @InjectRepository(LivingProfile)
    private readonly profileRepo: EntityRepository<LivingProfile>,
    @InjectRepository(User)
    private readonly userRepo: EntityRepository<User>,
  ) {}

  async getProfile(userId: number): Promise<LivingProfile> {
    const profile = await this.profileRepo.findOne({ user: { id: userId } });
    if (!profile) {
      throw new NotFoundException('Living profile not found for user');
    }
    return profile;
  }

  async upsertProfile(userId: number, dto: CreateOrUpdateLivingProfileDto): Promise<LivingProfile> {
    let profile = await this.profileRepo.findOne({ user: { id: userId } });

    if (!profile) {
      const user = await this.userRepo.findOne({ id: userId });
      if (!user) throw new NotFoundException('User not found');
      profile = this.profileRepo.create({
        user,
        city: dto.city,
        monthlyIncome: dto.monthlyIncome,
        budgetMin: dto.budgetMin,
        budgetMax: dto.budgetMax,
      });
    }

    Object.assign(profile, dto);

    // Compute Living Score & Decision Breakdown
    const recommendations = this.computeLivingIntelligence(profile);
    profile.livingScore = recommendations.livingScore;
    profile.recommendationOutput = recommendations.details;

    await this.profileRepo.getEntityManager().persistAndFlush(profile);
    return profile;
  }

  private computeLivingIntelligence(profile: LivingProfile) {
    const income = Number(profile.monthlyIncome) || 1;
    const maxBudget = Number(profile.budgetMax) || 0;
    const budgetRatio = maxBudget / income;

    // 1. Budget Health Score (optimal is < 30% of income for rent/housing)
    let budgetHealth = 100;
    if (budgetRatio > 0.5) budgetHealth = 40;
    else if (budgetRatio > 0.4) budgetHealth = 60;
    else if (budgetRatio > 0.3) budgetHealth = 80;

    // 2. Commute Feasibility Score
    let commuteScore = 85;
    if (profile.maxCommuteMinutes < 30) commuteScore = 65; // High constraint
    else if (profile.maxCommuteMinutes <= 60) commuteScore = 90;

    // 3. Flexibility Score
    let flexibilityScore = 80;
    if (profile.plannedStayDurationMonths < 12) flexibilityScore = 95;
    if (profile.careerMobilityRisk >= 4) flexibilityScore += 5;

    // Overall Living Score
    const livingScore = Math.round((budgetHealth * 0.4) + (commuteScore * 0.35) + (flexibilityScore * 0.25));

    // Rent vs Buy heuristic signal
    let rentVsBuySignal: 'RENT' | 'BUY' | 'WAIT' = 'RENT';
    const keyInsights: string[] = [];

    if (profile.plannedStayDurationMonths >= 60 && budgetRatio <= 0.35 && profile.careerMobilityRisk <= 2) {
      rentVsBuySignal = 'BUY';
      keyInsights.push('Long planned horizon (>5 years) and low mobility risk makes ownership accretive.');
    } else if (budgetRatio > 0.45) {
      rentVsBuySignal = 'WAIT';
      keyInsights.push('Housing budget exceeds 45% of income. Recommend building emergency reserves first.');
    } else {
      rentVsBuySignal = 'RENT';
      keyInsights.push('Rental gives optimal cash-flow flexibility for your mobility profile.');
    }

    const recommendedPropertyTypes: string[] = [];
    if (profile.roommateOpenness) recommendedPropertyTypes.push('2-3 BHK Shared Co-living');
    if (profile.householdSize === 1 && !profile.roommateOpenness) recommendedPropertyTypes.push('Studio / 1 BHK Luxury Apartment');
    if (profile.householdSize >= 2) recommendedPropertyTypes.push('2-3 BHK Gated Community');

    return {
      livingScore,
      details: {
        livingScoreBreakdown: {
          budgetHealth,
          commuteFeasibility: commuteScore,
          flexibilityScore,
        },
        recommendedPropertyTypes,
        rentVsBuySignal,
        keyInsights,
      },
    };
  }
}

