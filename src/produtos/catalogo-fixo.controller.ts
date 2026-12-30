import { Controller, Get } from '@nestjs/common';
import { MODELOS } from '../banco/banco.js';

// Usado com o banco desligado: os mesmos três modelos, sem cadastro nem login
@Controller('api/produtos')
export class CatalogoFixoController {
  @Get()
  listar() {
    return MODELOS.map((modelo, i) => ({
      id: i + 1,
      ...modelo,
      precoCentavos: null,
      foto: null,
    }));
  }
}
