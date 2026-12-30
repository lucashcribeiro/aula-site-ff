// Usuário padrão SÓ PARA TESTE no seu computador. Não use na internet.
// Criar:   npm run usuario-teste
// Remover: npm run usuario-teste -- remover
import { gerarHash } from '../src/auth/senha.ts';
import { abrirBanco } from '../src/banco/banco.ts';

const USUARIO = 'teste';
const SENHA = '1234';

if (process.env.NODE_ENV === 'production') {
  console.error('Usuário de teste não pode ser criado em produção.');
  process.exit(1);
}

const db = abrirBanco();
if (process.argv[2] === 'remover') {
  db.prepare('DELETE FROM usuarios WHERE usuario = ?').run(USUARIO);
  console.log(`Usuário "${USUARIO}" removido.`);
} else {
  db.prepare(
    `INSERT INTO usuarios (usuario, senha) VALUES (?, ?)
     ON CONFLICT(usuario) DO UPDATE SET senha = excluded.senha`,
  ).run(USUARIO, gerarHash(SENHA));
  console.log(`Usuário "${USUARIO}" criado. A senha está em scripts/usuario-teste.mjs.`);
}
