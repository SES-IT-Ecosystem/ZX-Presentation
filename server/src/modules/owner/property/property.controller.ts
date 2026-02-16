import { Controller, Post, Body, Req, UseGuards, Get, Query, Param } from '@nestjs/common';
import { PropertyService } from './property.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { CreatePropertyDto } from './dto/create-property.dto';

@Controller('owner/properties')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PropertyController {
  constructor(private readonly propertyService: PropertyService) { }

  @Post()
  create(@Body() createPropertyDto: CreatePropertyDto, @Req() req: any) {
    // Pass req.user (the plain object) directly
    return this.propertyService.create(createPropertyDto, req.user);
  }

  @Get()
  findAll(@Req() req: any){
    return this.propertyService.findAll(req.user);
  }

  @Get('search')
  @UseGuards(JwtAuthGuard) // Tenants must be logged in
  search(@Query() query: any) {
    return this.propertyService.search(query);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.propertyService.findOne(+id);
  }
}