import { Controller, Post, Get, Body, Param, UseGuards, Request, Patch } from '@nestjs/common';
import { BookingService } from './booking.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PaymentGateway } from './booking.entity';

@Controller('bookings')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @UseGuards(JwtAuthGuard)
  @Post('lock-property')
  async lockProperty(
    @Request() req: any,
    @Body('propertyId') propertyId: number,
    @Body('depositAmount') depositAmount: number,
    @Body('gateway') gateway: PaymentGateway = PaymentGateway.RAZORPAY,
  ) {
    return this.bookingService.createBooking(req.user.id, propertyId, depositAmount, gateway);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getBookingDetails(@Param('id') id: string) {
    return this.bookingService.getBooking(+id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/checklist')
  async updateChecklist(
    @Param('id') id: string,
    @Body('itemIndex') itemIndex: number,
    @Body('completed') completed: boolean,
  ) {
    return this.bookingService.updateInspectionItem(+id, itemIndex, completed);
  }
}

