import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { TenantRequirement } from './tenant-requirements.entity';
import { TenantRequirementsController } from './tenant-requirements.controller';
import { TenantRequirementsService } from './tenant-requirements.service';
import { PassportModule } from '@nestjs/passport';
import { User } from '../user/user.entity';

@Module({
  imports: [
    MikroOrmModule.forFeature([TenantRequirement, User]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
  ],
  controllers: [TenantRequirementsController],
  providers: [TenantRequirementsService],
  exports: [TenantRequirementsService],
})
export class TenantRequirementsModule {}
