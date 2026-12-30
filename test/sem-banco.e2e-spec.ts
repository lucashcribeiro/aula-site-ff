import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';

// Precisa valer antes dos imports, porque o AppModule decide ao ser carregado
vi.hoisted(() => {
  process.env.BANCO_DE_DADOS = '';
});

describe('Sem banco de dados (e2e)', () => {
  let app: INestApplication;
  let pasta: string;

  beforeAll(async () => {
    pasta = mkdtempSync(join(tmpdir(), 'loja-'));
    process.env.DATA_DIR = pasta;
    const modulo = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = modulo.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    rmSync(pasta, { recursive: true, force: true });
  });

  it('mostra os três modelos sem criar o banco', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/produtos')
      .expect(200);
    expect(res.body.map((p: { nome: string }) => p.nome)).toEqual([
      'Clássica',
      'Garra',
      'Tática',
    ]);
    expect(existsSync(join(pasta, 'loja.db'))).toBe(false);
  });

  it('não tem login nem cadastro', async () => {
    const http = app.getHttpServer();
    await request(http).post('/api/login').send({}).expect(404);
    await request(http).get('/api/eu').expect(404);
    await request(http).post('/api/produtos').send({}).expect(404);
  });
});
