import { Global, Module } from '@nestjs/common';
import { DatabaseSync } from 'node:sqlite';
import { abrirBanco } from './banco.js';

@Global()
@Module({
  providers: [{ provide: DatabaseSync, useFactory: abrirBanco }],
  exports: [DatabaseSync],
})
export class BancoModule {}
