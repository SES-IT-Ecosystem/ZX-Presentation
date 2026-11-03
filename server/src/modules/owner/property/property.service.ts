import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { PropertyEntity, VerificationStatus } from './entities/property.entity';
import { CreatePropertyDto, QueryMarketplaceDto } from './dto/marketplace.dto';
import { User } from '../../user/user.entity';

@Injectable()
export class PropertyService {
  constructor(
    @InjectRepository(PropertyEntity)
    private readonly repo: EntityRepository<PropertyEntity>,
    private readonly em: EntityManager,
  ) {}

  async create(createPropertyDto: CreatePropertyDto, userPayload: any): Promise<any> {
    const ownerRef = this.em.getReference(User, userPayload.id);

    const property = this.repo.create({
      ...createPropertyDto,
      owner: ownerRef,
      verificationStatus: VerificationStatus.PENDING, // Always starts pending verification (BRD §6.3)
      status: 'available',
    });

    await this.em.persistAndFlush(property);

    return {
      ...property,
      price: property.price.toString(),
      securityDeposit: property.securityDeposit.toString(),
    };
  }

  async search(filters: QueryMarketplaceDto) {
    const query: any = { status: 'available' };

    // BRD §6.3: Only show verified properties by default
    if (filters.verifiedOnly !== false) {
      query.verificationStatus = VerificationStatus.VERIFIED;
    }

    if (filters.region) {
      query.region = filters.region;
    }

    if (filters.listingType) {
      query.listingType = filters.listingType;
    }

    if (filters.city) {
      query.city = { $ilike: `%${filters.city}%` };
    }

    if (filters.bedrooms) {
      query.bedrooms = filters.bedrooms;
    }

    if (filters.maxPrice) {
      query.price = { $lte: filters.maxPrice };
    }

    const properties = await this.repo.find(query, {
      populate: ['owner'],
      orderBy: { createdAt: 'DESC' },
    });

    return properties.map((p) => ({
      ...p,
      price: p.price.toString(),
      securityDeposit: p.securityDeposit.toString(),
      owner: {
        id: p.owner.id,
        email: p.owner.email,
      },
    }));
  }

  async verifyProperty(propertyId: number, status: VerificationStatus) {
    const property = await this.repo.findOne({ id: propertyId });
    if (!property) throw new NotFoundException('Property not found');
    property.verificationStatus = status;
    await this.em.flush();
    return property;
  }

  async findByOwner(userId: number) {
    const properties = await this.repo.find({ owner: { id: userId } }, { orderBy: { createdAt: 'DESC' } });
    return properties.map((p) => ({
      ...p,
      price: p.price.toString(),
      securityDeposit: p.securityDeposit.toString(),
    }));
  }
}
