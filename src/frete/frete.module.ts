import { Module } from '@nestjs/common';
import { FreteController } from './frete.controller.js';
import { FreteService } from './frete.service.js';

@Module({
  controllers: [FreteController],
  providers: [FreteService],
})
export class FreteModule {}
