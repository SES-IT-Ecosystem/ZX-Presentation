import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { Booking, BookingStatus, PaymentGateway } from './booking.entity';
import { PropertyEntity } from '../owner/property/entities/property.entity';
import { User } from '../user/user.entity';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepo: EntityRepository<Booking>,
    @InjectRepository(PropertyEntity)
    private readonly propertyRepo: EntityRepository<PropertyEntity>,
    private readonly em: EntityManager,
  ) {}

  async createBooking(userId: number, propertyId: number, depositAmount: number, gateway: PaymentGateway) {
    const property = await this.propertyRepo.findOne({ id: propertyId });
    if (!property) throw new NotFoundException('Property not found');

    const tenant = this.em.getReference(User, userId);

    // Initial Move-in Inspection Checklist (BRD §6.6, §18 US-7)
    const initialChecklist = [
      { item: 'Key & Access Cards Handover', completed: false },
      { item: 'Electrical Fixtures & Appliances Check', completed: false },
      { item: 'Plumbing & Water Pressure Verification', completed: false },
      { item: 'Wall Paint & Surface Condition Audit', completed: false },
      { item: 'Utility Meter Readings (Electricity/Gas/Water)', completed: false },
      { item: 'Society Entry Pass & Parking Bay Assignment', completed: false },
    ];

    const booking = this.bookingRepo.create({
      tenant,
      property,
      depositAmount,
      gateway,
      status: BookingStatus.DEPOSIT_HELD,
      transactionReference: `ZX-DEP-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      inspectionChecklist: initialChecklist,
    });

    await this.em.persistAndFlush(booking);

    return {
      bookingId: booking.id,
      status: booking.status,
      depositAmount: booking.depositAmount,
      transactionReference: booking.transactionReference,
      message: 'Deposit secured in ZameenX Trust Holding. Move-in orchestration active.',
      checklist: booking.inspectionChecklist,
    };
  }

  async getBooking(bookingId: number) {
    const booking = await this.bookingRepo.findOne({ id: bookingId }, { populate: ['property', 'tenant'] });
    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }

  async updateInspectionItem(bookingId: number, itemIndex: number, completed: boolean) {
    const booking = await this.bookingRepo.findOne({ id: bookingId });
    if (!booking) throw new NotFoundException('Booking not found');

    if (booking.inspectionChecklist && booking.inspectionChecklist[itemIndex]) {
      booking.inspectionChecklist[itemIndex].completed = completed;
      await this.em.flush();
    }

    return booking.inspectionChecklist;
  }
}

