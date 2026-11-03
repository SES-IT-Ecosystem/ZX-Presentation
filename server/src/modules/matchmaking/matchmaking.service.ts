import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository } from '@mikro-orm/core';
import { MatchmakingProfile, CleanlinessLevel } from './matchmaking.entity';

@Injectable()
export class MatchmakingService {
  constructor(
    @InjectRepository(MatchmakingProfile)
    private readonly repo: EntityRepository<MatchmakingProfile>,
  ) {}

  async findMatches(currentUserProfile: Partial<MatchmakingProfile>) {
    const candidates = await this.repo.find({
      optedIn: true,
      targetCity: currentUserProfile.targetCity || 'Bengaluru',
    });

    return candidates
      .filter((c) => c.user?.id !== currentUserProfile.user?.id)
      .map((c) => {
        let score = 50;

        // Cleanliness compatibility
        if (c.cleanliness === currentUserProfile.cleanliness) score += 20;

        // Schedule compatibility
        if (c.schedule === currentUserProfile.schedule) score += 15;

        // Diet compatibility
        if (c.diet === currentUserProfile.diet || c.diet === 'ANY') score += 15;

        return {
          id: c.id,
          targetCity: c.targetCity,
          maxBudgetPerPerson: c.maxBudgetPerPerson,
          cleanliness: c.cleanliness,
          schedule: c.schedule,
          diet: c.diet,
          languages: c.languages,
          bio: c.bio,
          compatibilityScore: Math.min(98, score),
        };
      })
      .sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  }
}

