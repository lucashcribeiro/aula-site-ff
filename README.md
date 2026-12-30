# aula-site

Projeto simples em [NestJS](https://nestjs.com).

## Requisitos

- Node.js 26, ou 24.15 em diante na linha 24

## Como rodar

```bash
npm install
npm run start:dev
```

Depois, abra http://localhost:3000.

## Loja e cadastro de produtos

O cadastro e o login só funcionam com o banco ligado (veja "Banco de dados", no fim).

Antes do primeiro acesso, crie o seu usuário:

```bash
npm run criar-usuario
```

Para testar sem criar o seu, rode `npm run usuario-teste` (a senha está em `scripts/usuario-teste.mjs`). Remova com `npm run usuario-teste -- remover` antes de publicar.

- Loja: http://localhost:3000
- Cadastro de produtos: http://localhost:3000/admin.html
- O banco (SQLite) e as fotos ficam em `data/`, fora do git. Faça cópia dessa pasta para não perder os produtos.
- O número de WhatsApp fica no começo de `public/app.js`.
- As regiões e os valores de frete ficam no começo de `public/pedido.js`.
- Para trocar a senha, rode `npm run criar-usuario` com o mesmo usuário.

## Frete real (SuperFrete)

Copie `.env.example` para `.env`, preencha e reinicie o servidor. Comece com `SUPERFRETE_AMBIENTE=sandbox`. Sem a configuração, ou se a SuperFrete falhar, o site usa o frete fixo por região.

## Testes

```bash
npm test
npm run test:e2e
```

## Banco de dados (desligado)

A loja mostra os três modelos fixos, sem login nem cadastro, aqui e na Vercel. A área do
vendedor avisa que está desligada. Nada foi apagado: para religar no computador, coloque
`BANCO_DE_DADOS=ligado` no `.env` e reinicie o servidor.

Na Vercel o disco não guarda arquivos: para usar o cadastro online é preciso antes um banco
hospedado e um armazenamento de fotos.
