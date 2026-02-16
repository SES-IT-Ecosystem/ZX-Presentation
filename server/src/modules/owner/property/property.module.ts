import { Module } from "@nestjs/common";
import { MikroOrmModule } from "@mikro-orm/nestjs";
import { PropertyEntity } from "./entities/property.entity";
import { PropertyController } from "./property.controller";
import { PropertyService } from "./property.service";

@Module({
  imports: [MikroOrmModule.forFeature([PropertyEntity])],
  controllers: [PropertyController],
  providers: [PropertyService],
  exports: [PropertyService],
})
export class PropertyModule {}
