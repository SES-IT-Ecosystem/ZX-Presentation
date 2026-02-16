import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import mikroOrmConfig from './mikro-orm.config';
import { TenantRequirementsModule } from './modules/tenant-requirements/tenant-requirements.module';
import { ConfigModule } from '@nestjs/config';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { PropertyModule } from './modules/owner/property/property.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MikroOrmModule.forRoot(mikroOrmConfig),
    UserModule,
    AuthModule,
    TenantRequirementsModule,
    PropertyModule
  ],
  controllers: [AppController],
  providers: [
    AppService
  ],
})
export class AppModule {}
