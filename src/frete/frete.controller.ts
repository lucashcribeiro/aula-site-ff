import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Post,
} from '@nestjs/common';
import { FreteService } from './frete.service.js';

@Controller('api/frete')
export class FreteController {
  constructor(private readonly frete: FreteService) {}

  @Post()
  @HttpCode(200)
  async cotar(@Body() dados: Record<string, unknown> | undefined) {
    const cep = String(dados?.cep ?? '').replace(/\D/g, '');
    const quantidade = Number(dados?.quantidade);
    if (cep.length !== 8) throw new BadRequestException('CEP inválido.');
    if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 99) {
      throw new BadRequestException('Quantidade inválida.');
    }
    return { opcoes: await this.frete.cotar(cep, quantidade) };
  }
}
