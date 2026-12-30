import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { BancoModule } from './banco/banco.module.js';
import { FreteModule } from './frete/frete.module.js';
import { ProdutosModule } from './produtos/produtos.module.js';

@Module({
  imports: [BancoModule, AuthModule, ProdutosModule, FreteModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
