import {
  HttpException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { conferirSenha, gerarHash } from './senha.js';

export const COOKIE = 'sessao';
export const DURACAO_MS = 7 * 24 * 60 * 60 * 1000;

const MAX_TENTATIVAS = 5;
const BLOQUEIO_MS = 15 * 60 * 1000;
// Usado quando o usuário não existe, para a resposta levar o mesmo tempo
const HASH_FALSO = gerarHash(randomBytes(16).toString('hex'));

const resumo = (token: string) =>
  createHash('sha256').update(token).digest('hex');

const lerToken = (cookies = '') =>
  cookies
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);

@Injectable()
export class AuthService {
  private tentativas = new Map<string, { total: number; ate: number }>();

  constructor(private readonly db: DatabaseSync) {}

  entrar(usuario: string, senha: string, origem: string): string {
    const chave = `${origem} ${usuario}`;
    const falhas = this.tentativas.get(chave);
    if (falhas && falhas.ate > Date.now() && falhas.total >= MAX_TENTATIVAS) {
      throw new HttpException('Muitas tentativas. Aguarde 15 minutos.', 429);
    }

    const linha = this.db
      .prepare('SELECT id, senha FROM usuarios WHERE usuario = ?')
      .get(usuario) as { id: number; senha: string } | undefined;
    const confere = conferirSenha(senha, linha?.senha ?? HASH_FALSO);

    if (!linha || !confere) {
      const anteriores = falhas && falhas.ate > Date.now() ? falhas.total : 0;
      this.tentativas.set(chave, {
        total: anteriores + 1,
        ate: Date.now() + BLOQUEIO_MS,
      });
      throw new UnauthorizedException('Usuário ou senha incorretos.');
    }

    this.tentativas.delete(chave);
    const token = randomBytes(32).toString('hex');
    this.db.prepare('DELETE FROM sessoes WHERE expira < ?').run(Date.now());
    this.db
      .prepare(
        'INSERT INTO sessoes (token, usuario_id, expira) VALUES (?, ?, ?)',
      )
      .run(resumo(token), linha.id, Date.now() + DURACAO_MS);
    return token;
  }

  usuarioLogado(cookies?: string): string | undefined {
    const token = lerToken(cookies);
    if (!token) return undefined;
    const linha = this.db
      .prepare(
        `SELECT u.usuario FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id
         WHERE s.token = ? AND s.expira > ?`,
      )
      .get(resumo(token), Date.now()) as { usuario: string } | undefined;
    return linha?.usuario;
  }

  sair(cookies?: string) {
    const token = lerToken(cookies);
    if (token) {
      this.db.prepare('DELETE FROM sessoes WHERE token = ?').run(resumo(token));
    }
  }
}
