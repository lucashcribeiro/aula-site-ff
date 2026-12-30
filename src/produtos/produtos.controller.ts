import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '../auth/auth.guard.js';
import { ProdutosService } from './produtos.service.js';
import type { Dados, Foto } from './produtos.service.js';

const receberFoto = () =>
  FileInterceptor('foto', { limits: { fileSize: 5 * 1024 * 1024, files: 1 } });

@Controller('api/produtos')
export class ProdutosController {
  constructor(private readonly produtos: ProdutosService) {}

  @Get()
  listar() {
    return this.produtos.listar();
  }

  @Post()
  @UseGuards(AuthGuard)
  @UseInterceptors(receberFoto())
  criar(@Body() dados: Dados, @UploadedFile() foto?: Foto) {
    return this.produtos.criar(dados, foto);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  @UseInterceptors(receberFoto())
  alterar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: Dados,
    @UploadedFile() foto?: Foto,
  ) {
    return this.produtos.alterar(id, dados, foto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  @HttpCode(204)
  excluir(@Param('id', ParseIntPipe) id: number) {
    this.produtos.excluir(id);
  }
}
