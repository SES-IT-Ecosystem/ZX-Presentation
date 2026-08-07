import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager, wrap } from '@mikro-orm/core'; 
import { TenantRequirement } from './tenant-requirements.entity';
import { User } from '../user/user.entity';
import { CreateTenantRequirementDto } from './dto/create-tenant-requirements.dto';

@Injectable()
export class TenantRequirementsService {
  constructor(
    @InjectRepository(TenantRequirement)
    private readonly repo: EntityRepository<TenantRequirement>,
    private readonly em: EntityManager,
  ) {}

  // ✅ MANUAL MAPPER: 100% Safe from 500 Errors
  private mapToResponse(req: TenantRequirement) {
    return {
      id: req.id,
      intent: req.intent,
      property_types: req.property_types,
      // Safely convert BigInt to String
      budget_min: req.budget_min ? req.budget_min.toString() : '0',
      budget_max: req.budget_max ? req.budget_max.toString() : '0',
      preferred_locations: req.preferred_locations,
      work_location: req.work_location,
      max_commute_time: req.max_commute_time,
      family_structure: req.family_structure,
      occupants_count: req.occupants_count,
      pets_allowed: req.pets_allowed,
      roommate_openness: req.roommate_openness,
      furnishing_preference: req.furnishing_preference,
      facing_preference: req.facing_preference,
      employment_type: req.employment_type,
      move_in_date: req.move_in_date,
      created_at: req.created_at,
      updated_at: req.updated_at,
    };
  }

  async create(createDto: CreateTenantRequirementDto, userPayload: any): Promise<any> {
    const userRef = this.em.getReference(User, userPayload.id);

    const requirement = this.repo.create({
      ...createDto,
      user: userRef,
      // Convert DTO numbers to Strings for BigInt compatibility
      budget_min: String(createDto.budget_min),
      budget_max: String(createDto.budget_max),
      pets_allowed: createDto.pets_allowed ?? false,
      roommate_openness: createDto.roommate_openness ?? false,
    });

    await this.em.persistAndFlush(requirement);
    return this.mapToResponse(requirement);
  }

  async findAll(userPayload: any): Promise<any> {
    const filter = userPayload.role === 'admin' ? {} : { user: userPayload.id };
    const requirements = await this.repo.find(
      filter,
      { 
        orderBy: { created_at: 'DESC' },
        populate: ['user']
      }
    );
    return requirements.map(req => ({
      ...this.mapToResponse(req),
      user: req.user ? {
        id: req.user.id,
        email: req.user.email,
      } : null,
    }));
  }

  async findOneById(id: number, userPayload: any): Promise<any> {
    const requirement = await this.repo.findOne({ 
      id, 
      user: userPayload.id 
    });

    if (!requirement) throw new NotFoundException('Preference not found');
    return this.mapToResponse(requirement);
  }
  
  // Keep this for backward compatibility if other controllers use it
  async findOne(userPayload: any): Promise<any> {
    const requirement = await this.repo.findOne(
      { user: userPayload.id },
      { orderBy: { created_at: 'DESC' } }
    );
    if (!requirement) return null;
    return this.mapToResponse(requirement);
  }

  async update(id: number, updateDto: any, userPayload: any): Promise<any> {
    const requirement = await this.repo.findOne({ 
      id, 
      user: userPayload.id 
    });

    if (!requirement) throw new NotFoundException('Preference not found');

    wrap(requirement).assign({
      ...updateDto,
      budget_min: updateDto.budget_min ? String(updateDto.budget_min) : requirement.budget_min,
      budget_max: updateDto.budget_max ? String(updateDto.budget_max) : requirement.budget_max,
    });

    await this.em.flush();
    return this.mapToResponse(requirement);
  }
}