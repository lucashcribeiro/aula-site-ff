import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { BancoModule } from './banco/banco.module.js';
import { FreteModule } from './frete/frete.module.js';
import { CatalogoFixoController } from './produtos/catalogo-fixo.controller.js';
import { ProdutosModule } from './produtos/produtos.module.js';

// O banco de dados está desligado. Para religar, use BANCO_DE_DADOS=ligado
const comBanco = process.env.BANCO_DE_DADOS === 'ligado';

@Module({
  imports: [
    ...(comBanco ? [BancoModule, AuthModule, ProdutosModule] : []),
    FreteModule,
  ],
  controllers: comBanco
    ? [AppController]
    : [AppController, CatalogoFixoController],
  providers: [AppService],
})
export class AppModule {}
