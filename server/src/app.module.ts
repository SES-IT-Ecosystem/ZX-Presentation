import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import mikroOrmConfig from './mikro-orm.config';
import { TenantRequirementsModule } from './modules/tenant-requirements/tenant-requirements.module';
import { ConfigModule } from '@nestjs/config';
import { PropertyModule } from './modules/owner/property/property.module';
import { LivingProfileModule } from './modules/living-profile/living-profile.module';
import { DecisionEngineModule } from './modules/decision-engine/decision-engine.module';
import { BookingModule } from './modules/booking/booking.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MikroOrmModule.forRoot(mikroOrmConfig),
    UserModule,
    AuthModule,
    TenantRequirementsModule,
    PropertyModule,
    LivingProfileModule,
    DecisionEngineModule,
    BookingModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
  ],
})
export class AppModule {}
