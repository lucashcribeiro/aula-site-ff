import { Test, TestingModule } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';
import { setupStaticFiles } from './../src/app.setup.js';
import { gerarHash } from './../src/auth/senha.js';
import { pastaFotos } from './../src/banco/banco.js';

// Valores só de teste, em um banco temporário
const USUARIO = 'teste';
const SENHA = 'senha-de-teste-123';
// Só o cabeçalho de um PNG
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');

describe('App (e2e)', () => {
  let app: NestExpressApplication;

  beforeEach(async () => {
    process.env.DATA_DIR = mkdtempSync(join(tmpdir(), 'loja-'));
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();
    setupStaticFiles(app);
    await app.init();
    app
      .get(DatabaseSync)
      .prepare('INSERT INTO usuarios (usuario, senha) VALUES (?, ?)')
      .run(USUARIO, gerarHash(SENHA));
  });

  afterEach(async () => {
    await app.close();
    rmSync(process.env.DATA_DIR!, { recursive: true, force: true });
    delete process.env.DATA_DIR;
  });

  const logado = async () => {
    const agente = request.agent(app.getHttpServer());
    await agente
      .post('/api/login')
      .send({ usuario: USUARIO, senha: SENHA })
      .expect(204);
    return agente;
  };

  it('entrega a loja, a área do vendedor e o design system', async () => {
    const http = app.getHttpServer();
    const loja = await request(http).get('/').expect(200);
    expect(loja.text).toContain('Monsters 3D');
    await request(http).get('/design-system/').expect(200);
    await request(http).get('/design-system/monsters-3d.svg').expect(200);
    await request(http).get('/img/campaign.webp').expect(200);
    await request(http).get('/conheca.html').expect(200);
    await request(http).get('/admin.html').expect(200);
    await request(http)
      .get('/design-system/tokens.css')
      .expect(200)
      .expect('Content-Type', /text\/css/);
    await request(http).get('/api').expect(200).expect('Hello World!');
  });

  it('começa com os três modelos, visíveis sem login', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/produtos')
      .expect(200);
    expect(res.body).toHaveLength(3);
  });

  it('não deixa alterar produtos sem login', async () => {
    const http = app.getHttpServer();
    await request(http).post('/api/produtos').send({}).expect(401);
    await request(http).put('/api/produtos/1').send({}).expect(401);
    await request(http).delete('/api/produtos/1').expect(401);
  });

  it('recusa senha errada e bloqueia após 5 tentativas', async () => {
    const tentar = (senha: string) =>
      request(app.getHttpServer())
        .post('/api/login')
        .send({ usuario: USUARIO, senha });
    for (let i = 0; i < 5; i++) await tentar('errada').expect(401);
    await tentar(SENHA).expect(429);
  });

  it('cadastra, altera e exclui um produto com foto', async () => {
    const agente = await logado();
    const criado = await agente
      .post('/api/produtos')
      .field('nome', 'Caveira')
      .field('descricao', 'Teste')
      .field('preco', '39,90')
      .attach('foto', PNG, 'foto.png')
      .expect(201);
    expect(criado.body.precoCentavos).toBe(3990);
    await agente.get(criado.body.foto).expect(200);

    const alterado = await agente
      .put(`/api/produtos/${criado.body.id}`)
      .field('nome', 'Caveira 2')
      .field('descricao', 'Teste')
      .field('preco', '')
      .expect(200);
    expect(alterado.body.precoCentavos).toBeNull();
    expect(alterado.body.foto).toBe(criado.body.foto);

    await agente.delete(`/api/produtos/${criado.body.id}`).expect(204);
    expect(readdirSync(pastaFotos())).toHaveLength(0);
  });

  it('recusa arquivo que não é imagem e preço inválido', async () => {
    const agente = await logado();
    await agente
      .post('/api/produtos')
      .field('nome', 'X')
      .field('descricao', 'Y')
      .attach('foto', Buffer.from('<script></script>'), 'foto.png')
      .expect(400);
    await agente
      .post('/api/produtos')
      .send({ nome: 'X', descricao: 'Y', preco: 'abc' })
      .expect(400);
  });

  it('encerra a sessão ao sair', async () => {
    const agente = await logado();
    await agente.get('/api/eu').expect(200);
    await agente.post('/api/logout').expect(204);
    await agente.get('/api/eu').expect(401);
  });

  describe('frete', () => {
    const CONFIG = {
      SUPERFRETE_TOKEN: 'token-de-teste',
      SUPERFRETE_CEP_ORIGEM: '01001-000',
      SUPERFRETE_CONTATO: 'loja@example.com',
      PACOTE_PESO_KG: '0,3',
      PACOTE_ALTURA_CM: '15',
      PACOTE_LARGURA_CM: '12',
      PACOTE_COMPRIMENTO_CM: '12',
    };

    afterEach(() => {
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
    });

    // Nunca chama a SuperFrete de verdade
    const simular = (resposta: Response) => {
      for (const [nome, valor] of Object.entries(CONFIG)) {
        vi.stubEnv(nome, valor);
      }
      const falso = vi.fn().mockResolvedValue(resposta);
      vi.stubGlobal('fetch', falso);
      return falso;
    };

    const cotar = (corpo: object = { cep: '80010-000', quantidade: 2 }) =>
      request(app.getHttpServer()).post('/api/frete').send(corpo);

    it('devolve as opções da mais barata para a mais cara', async () => {
      const falso = simular(
        Response.json([
          { id: 2, name: 'SEDEX', price: 40.5, delivery_time: 2 },
          { id: 1, name: 'PAC', price: 25.9, delivery_time: 6 },
          { id: 3, name: 'Jadlog', price: 0, has_error: true },
        ]),
      );
      const res = await cotar().expect(200);
      expect(res.body.opcoes).toEqual([
        { id: 1, nome: 'PAC', precoCentavos: 2590, prazoDias: 6 },
        { id: 2, nome: 'SEDEX', precoCentavos: 4050, prazoDias: 2 },
      ]);

      const [url, pedido] = falso.mock.calls[0];
      expect(url).toBe('https://sandbox.superfrete.com/api/v0/calculator');
      expect(pedido.headers.Authorization).toBe('Bearer token-de-teste');
      expect(JSON.parse(pedido.body)).toMatchObject({
        from: { postal_code: '01001000' },
        to: { postal_code: '80010000' },
        products: [{ quantity: 2, weight: 0.3, height: 15 }],
      });
    });

    it('fica sem cotação se a SuperFrete falhar', async () => {
      simular(new Response('erro', { status: 500 }));
      const res = await cotar().expect(200);
      expect(res.body.opcoes).toEqual([]);
    });

    it('não chama a SuperFrete sem configuração', async () => {
      const falso = simular(Response.json([]));
      vi.stubEnv('SUPERFRETE_TOKEN', '');
      await cotar().expect(200, { opcoes: [] });
      expect(falso).not.toHaveBeenCalled();
    });

    it('recusa CEP ou quantidade inválidos', async () => {
      await cotar({ cep: '123', quantidade: 1 }).expect(400);
      await cotar({ cep: '80010000', quantidade: 0 }).expect(400);
    });
  });
});
