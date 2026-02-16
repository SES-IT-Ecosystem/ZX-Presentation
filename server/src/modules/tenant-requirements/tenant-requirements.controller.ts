import { Controller, Post, Get, Body, Req, UseGuards, Put, Param } from '@nestjs/common';
import { TenantRequirementsService } from './tenant-requirements.service';
import { CreateTenantRequirementDto } from './dto/create-tenant-requirements.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('tenant-requirements')
@UseGuards(JwtAuthGuard)
export class TenantRequirementsController {
  constructor(private readonly service: TenantRequirementsService) {}

  @Post()
  async create(@Body() createDto: CreateTenantRequirementDto, @Req() req: any) {
    return this.service.create(createDto, req.user);
  }

  @Get()
  findAll(@Req() req: any){
    return this.service.findAll(req.user);
  }

  @Get(':id')
  findOne(@Param('id') id: string,@Req() req: any){
    return this.service.findOneById(+id, req.user);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() updateDto: CreateTenantRequirementDto,
    @Req() req: any
  ){
    return this.service.update(+id, updateDto, req.user);
  }
}