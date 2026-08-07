import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core'; 
import { PropertyEntity } from './entities/property.entity';
import { CreatePropertyDto } from './dto/create-property.dto';
import { User } from '../../user/user.entity';
import { wrap } from '@mikro-orm/core';
import { NotFoundException } from '@nestjs/common';

@Injectable()
export class PropertyService {
  constructor(
    @InjectRepository(PropertyEntity)
    private readonly repo: EntityRepository<PropertyEntity>,
    private readonly em: EntityManager,
  ) {}

  async create(createPropertyDto: CreatePropertyDto, userPayload: any): Promise<any> {
    // 1. FIX: Convert the plain user object (from JWT) into a Database Reference
    const ownerRef = this.em.getReference(User, userPayload.id);

    const property = this.repo.create({
      ...createPropertyDto,
      owner: ownerRef, // Use the reference, not the plain object
      status: 'available',
    });

    await this.em.persistAndFlush(property);
    
    // 2. FIX: Convert BigInt to string manually before returning
    // This prevents the "Do not know how to serialize a BigInt" crash
    return {
      ...property,
      price: property.price.toString(),
    };
  }

  async search(filters: any) {
    const query: any = { status: 'available' }; // Only show available homes

    // 1. Location Filter (Partial Match)
    if (filters.location) {
      query.location = { $ilike: `%${filters.location}%` };
    }

    // 2. Type Filter (e.g., Apartment, Villa)
    if (filters.type) {
      query.type = filters.type;
    }

    // 3. Execute Query
    const properties = await this.repo.find(query, {
      orderBy: { createdAt: 'DESC' },
      populate: ['owner'], // Get owner details (safe fields only)
    });

    // 4. Filter by Budget (in Memory because of BigInt)
    // We convert BigInt to number for comparison
    const min = filters.min_price ? Number(filters.min_price) : 0;
    const max = filters.max_price ? Number(filters.max_price) : Infinity;

    const filtered = properties.filter(p => {
      const price = Number(p.price);
      return price >= min && price <= max;
    });

    // 5. Sanitize Output (Convert BigInt -> String)
    return filtered.map(p => {
      const pojo = wrap(p).toPOJO();
      return {
        ...pojo,
        price: pojo.price.toString(),
        owner: {
          id: p.owner.id,
          email: p.owner.email, // Only expose basic info
          // Do NOT expose phone number yet (Privacy)
        }
      };
    });
  }

  async findAll(userPayload: any): Promise<any> {
    // 1. If admin, return all properties. Otherwise, return only owner's properties.
    const query = userPayload.role === 'admin' ? {} : { owner: userPayload.id };
    const properties = await this.repo.find(query, { populate: ['owner'] });

    // 2. Convert BigInt prices to strings to avoid JSON crash
    return properties.map(property => ({
      ...property,
      price: property.price.toString(),
      owner: property.owner ? {
        id: property.owner.id,
        email: property.owner.email,
      } : null,
    }));
  }

  async findOne(id: number) {
    const property = await this.repo.findOne({ id }, {
      populate: ['owner'],
    });

    if (!property) throw new NotFoundException('Property not found');

    const pojo = wrap(property).toPOJO();
    
    return {
      ...pojo,
      price: pojo.price.toString(),
      // We explicitly format the owner to protect privacy (no phone number yet)
      owner: {
        id: property.owner.id,
        email: property.owner.email, 
        // We will add name/phone later when we build the "Contact" feature
      }
    };
  }
}