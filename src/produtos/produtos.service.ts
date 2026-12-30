import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { pastaFotos } from '../banco/banco.js';

export interface Foto {
  buffer: Buffer;
}

export type Dados = Record<string, unknown>;

const DESENHOS = ['classica', 'garra', 'tatica'];
const CORES = ['preto', 'toxic', 'ember', 'volt', 'ice', 'bone'];

const COLUNAS = `id, nome, descricao, preco_centavos AS precoCentavos, foto,
  desenho, cor_corpo AS corpo, cor_detalhe AS detalhe`;

// Confere o conteúdo do arquivo, não o nome nem o tipo que o navegador informa
function extensao(dados: Buffer): string {
  const inicio = dados.subarray(0, 12).toString('hex');
  if (inicio.startsWith('ffd8ff')) return 'jpg';
  if (inicio.startsWith('89504e470d0a1a0a')) return 'png';
  if (inicio.startsWith('52494646') && inicio.endsWith('57454250'))
    return 'webp';
  throw new BadRequestException('A foto precisa ser JPG, PNG ou WEBP.');
}

function texto(valor: unknown, campo: string, maximo: number): string {
  const limpo = String(valor ?? '').trim();
  if (!limpo || limpo.length > maximo) {
    throw new BadRequestException(`Preencha ${campo} (até ${maximo} letras).`);
  }
  return limpo;
}

// Aceita "39,90", "39.90" ou vazio (sob consulta)
function centavos(valor: unknown): number | null {
  const limpo = String(valor ?? '')
    .trim()
    .replace(',', '.');
  if (!limpo) return null;
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(limpo)) {
    throw new BadRequestException('Preço inválido. Exemplo: 39,90');
  }
  return Math.round(Number(limpo) * 100);
}

function opcao(valor: unknown, opcoes: string[]): string {
  return opcoes.includes(String(valor)) ? String(valor) : opcoes[0];
}

function campos(dados: Dados = {}) {
  return [
    texto(dados.nome, 'o nome', 60),
    texto(dados.descricao, 'a descrição', 200),
    centavos(dados.preco),
    opcao(dados.desenho, DESENHOS),
    opcao(dados.corpo, CORES),
    opcao(dados.detalhe, CORES),
  ];
}

@Injectable()
export class ProdutosService {
  constructor(private readonly db: DatabaseSync) {}

  listar() {
    return this.db.prepare(`SELECT ${COLUNAS} FROM produtos ORDER BY id`).all();
  }

  criar(dados: Dados, foto?: Foto) {
    const valores = campos(dados);
    const caminho = foto ? this.salvarFoto(foto) : null;
    const { lastInsertRowid } = this.db
      .prepare(
        `INSERT INTO produtos
         (nome, descricao, preco_centavos, desenho, cor_corpo, cor_detalhe, foto)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(...valores, caminho);
    return this.buscar(Number(lastInsertRowid));
  }

  // Sem foto nova, a foto atual é mantida
  alterar(id: number, dados: Dados, foto?: Foto) {
    const atual = this.buscar(id);
    const valores = campos(dados);
    const caminho = foto ? this.salvarFoto(foto) : atual.foto;
    this.db
      .prepare(
        `UPDATE produtos SET nome = ?, descricao = ?, preco_centavos = ?,
         desenho = ?, cor_corpo = ?, cor_detalhe = ?, foto = ? WHERE id = ?`,
      )
      .run(...valores, caminho, id);
    if (foto) this.apagarFoto(atual.foto);
    return this.buscar(id);
  }

  excluir(id: number) {
    const atual = this.buscar(id);
    this.db.prepare('DELETE FROM produtos WHERE id = ?').run(id);
    this.apagarFoto(atual.foto);
  }

  private buscar(id: number) {
    const produto = this.db
      .prepare(`SELECT ${COLUNAS} FROM produtos WHERE id = ?`)
      .get(id);
    if (!produto) throw new NotFoundException('Produto não encontrado.');
    return produto as { id: number; foto: string | null };
  }

  private salvarFoto({ buffer }: Foto): string {
    const nome = `${randomUUID()}.${extensao(buffer)}`;
    writeFileSync(join(pastaFotos(), nome), buffer);
    return `/fotos/${nome}`;
  }

  private apagarFoto(caminho: string | null) {
    if (caminho) rmSync(join(pastaFotos(), basename(caminho)), { force: true });
  }
}
