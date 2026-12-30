// Sem decorators nem imports locais: o script criar-usuario também usa este arquivo
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

// Na Vercel só a pasta temporária aceita gravação, e o que fica nela se perde
const pastaPadrao = () =>
  process.env.VERCEL
    ? join(tmpdir(), 'loja')
    : fileURLToPath(new URL('../../data', import.meta.url));

export const pastaDados = () => process.env.DATA_DIR ?? pastaPadrao();

export const pastaFotos = () => join(pastaDados(), 'fotos');

// Os modelos da loja quando o banco está desligado, e o cadastro inicial quando ligado
export const MODELOS = [
  {
    nome: 'Clássica',
    descricao:
      'Alça com apoio para os dedos e aros coloridos no topo e na base.',
    desenho: 'classica',
    corpo: 'preto',
    detalhe: 'toxic',
  },
  {
    nome: 'Garra',
    descricao: 'Uma mão de monstro agarrando a sua lata.',
    desenho: 'garra',
    corpo: 'preto',
    detalhe: 'toxic',
  },
  {
    nome: 'Tática',
    descricao: 'Visual robusto, com frisos, parafusos e alça reta.',
    desenho: 'tatica',
    corpo: 'ember',
    detalhe: 'preto',
  },
];

export function abrirBanco(): DatabaseSync {
  mkdirSync(pastaFotos(), { recursive: true });
  const db = new DatabaseSync(join(pastaDados(), 'loja.db'));
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY,
      usuario TEXT NOT NULL UNIQUE,
      senha TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessoes (
      token TEXT PRIMARY KEY,
      usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
      expira INTEGER NOT NULL
    );
  `);
  criarProdutos(db);
  return db;
}

// Na primeira vez, já cadastra os três modelos que estavam na página
function criarProdutos(db: DatabaseSync) {
  const existe = db
    .prepare(
      "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'produtos'",
    )
    .get();
  if (existe) return;

  db.exec(`
    CREATE TABLE produtos (
      id INTEGER PRIMARY KEY,
      nome TEXT NOT NULL,
      descricao TEXT NOT NULL,
      preco_centavos INTEGER,
      foto TEXT,
      desenho TEXT NOT NULL,
      cor_corpo TEXT NOT NULL,
      cor_detalhe TEXT NOT NULL
    )`);
  const inserir = db.prepare(
    'INSERT INTO produtos (nome, descricao, desenho, cor_corpo, cor_detalhe) VALUES (?, ?, ?, ?, ?)',
  );
  for (const m of MODELOS) {
    inserir.run(m.nome, m.descricao, m.desenho, m.corpo, m.detalhe);
  }
}
