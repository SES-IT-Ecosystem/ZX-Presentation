import { Controller, Post, Body } from '@nestjs/common';
import { DecisionEngineService } from './decision-engine.service';
import { CalculateRentVsBuyDto } from './dto/calculate-rent-vs-buy.dto';

@Controller('decision-engine')
export class DecisionEngineController {
  constructor(private readonly decisionEngineService: DecisionEngineService) {}

  @Post('rent-vs-buy')
  calculateRentVsBuy(@Body() dto: CalculateRentVsBuyDto) {
    return this.decisionEngineService.calculateRentVsBuy(dto);
  }
}

