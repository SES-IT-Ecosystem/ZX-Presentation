import { Controller, Post, Get, Body, Query, UseGuards, Request, Patch, Param } from '@nestjs/common';
import { PropertyService } from './property.service';
import { CreatePropertyDto, QueryMarketplaceDto } from './dto/marketplace.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { VerificationStatus } from './entities/property.entity';

@Controller('properties')
export class PropertyController {
  constructor(private readonly propertyService: PropertyService) {}

  @Get('marketplace')
  async getMarketplace(@Query() query: QueryMarketplaceDto) {
    return this.propertyService.search(query);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() createPropertyDto: CreatePropertyDto, @Request() req: any) {
    return this.propertyService.create(createPropertyDto, req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-listings')
  async getMyListings(@Request() req: any) {
    return this.propertyService.findByOwner(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/verify')
  async updateVerification(
    @Param('id') id: string,
    @Body('status') status: VerificationStatus,
  ) {
    return this.propertyService.verifyProperty(+id, status);
  }
}
