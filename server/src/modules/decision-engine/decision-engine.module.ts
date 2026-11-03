import { Module } from '@nestjs/common';
import { DecisionEngineService } from './decision-engine.service';
import { DecisionEngineController } from './decision-engine.controller';

@Module({
  controllers: [DecisionEngineController],
  providers: [DecisionEngineService],
  exports: [DecisionEngineService],
})
export class DecisionEngineModule {}

