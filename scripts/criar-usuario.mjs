// Cria um usuário (ou troca a senha). Uso: npm run criar-usuario
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { gerarHash } from '../src/auth/senha.ts';
import { abrirBanco } from '../src/banco/banco.ts';

let escondido = false;
const saida = new Writable({
  write(parte, _codificacao, fim) {
    if (!escondido) process.stdout.write(parte);
    fim();
  },
});
const rl = createInterface({ input: process.stdin, output: saida, terminal: true });

const perguntar = (texto, esconder = false) =>
  new Promise((resolve) => {
    escondido = false;
    rl.question(texto, (resposta) => {
      if (esconder) process.stdout.write('\n');
      resolve(resposta);
    });
    escondido = esconder;
  });

const usuario = (await perguntar('Usuário: ')).trim();
const senha = await perguntar('Senha (mínimo 8 caracteres): ', true);
const repetida = await perguntar('Repita a senha: ', true);
rl.close();

if (!usuario || senha.length < 8 || senha !== repetida) {
  console.error('Não criado: informe o usuário e duas senhas iguais com 8 caracteres ou mais.');
  process.exit(1);
}

const db = abrirBanco();
db.prepare(
  `INSERT INTO usuarios (usuario, senha) VALUES (?, ?)
   ON CONFLICT(usuario) DO UPDATE SET senha = excluded.senha`,
).run(usuario, gerarHash(senha));
db.prepare(
  'DELETE FROM sessoes WHERE usuario_id = (SELECT id FROM usuarios WHERE usuario = ?)',
).run(usuario);
console.log(`Pronto. Usuário "${usuario}" salvo.`);
