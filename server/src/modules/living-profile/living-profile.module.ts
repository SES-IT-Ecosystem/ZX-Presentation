import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { LivingProfile } from './living-profile.entity';
import { User } from '../user/user.entity';
import { LivingProfileService } from './living-profile.service';
import { LivingProfileController } from './living-profile.controller';

@Module({
  imports: [MikroOrmModule.forFeature([LivingProfile, User])],
  controllers: [LivingProfileController],
  providers: [LivingProfileService],
  exports: [LivingProfileService],
})
export class LivingProfileModule {}

