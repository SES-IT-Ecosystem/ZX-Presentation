import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { LivingProfileService } from './living-profile.service';
import { CreateOrUpdateLivingProfileDto } from './dto/create-living-profile.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('living-profile')
export class LivingProfileController {
  constructor(private readonly livingProfileService: LivingProfileService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMyProfile(@Request() req: any) {
    return this.livingProfileService.getProfile(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async updateProfile(@Request() req: any, @Body() dto: CreateOrUpdateLivingProfileDto) {
    return this.livingProfileService.upsertProfile(req.user.id, dto);
  }
}

