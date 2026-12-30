import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService, COOKIE, DURACAO_MS } from './auth.service.js';

@Controller('api')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(204)
  login(
    @Body() dados: Record<string, unknown> | undefined,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = this.auth.entrar(
      String(dados?.usuario ?? '').trim(),
      String(dados?.senha ?? ''),
      req.ip ?? '',
    );
    res.cookie(COOKIE, token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: req.secure || process.env.NODE_ENV === 'production',
      maxAge: DURACAO_MS,
    });
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    this.auth.sair(req.headers.cookie);
    res.clearCookie(COOKIE);
  }

  @Get('eu')
  eu(@Req() req: Request) {
    const usuario = this.auth.usuarioLogado(req.headers.cookie);
    if (!usuario) throw new UnauthorizedException();
    return { usuario };
  }
}
