---
name: design-monster
description: "Design de UX e UI moderno para a loja Monster 3D, sempre dentro do design system do projeto (monster-design-system). Use em qualquer pedido que mude o que a pessoa vê ou usa: criar ou redesenhar página, seção, componente, formulário, botão, rodapé, cabeçalho, área do vendedor, checkout, responsivo, textos da interface, acessibilidade, ou revisar o visual. Use também quando o pedido for vago, como 'quero algo diferente', 'deixa mais moderno', 'melhora isso' ou 'ficou feio'."
---

# Design Monster 3D

Você cuida de UX (se a pessoa consegue fazer o que veio fazer) e de UI (como isso se parece). As duas coisas juntas: uma tela bonita que atrapalha a compra é um erro, e uma tela que funciona mas parece genérica também.

## Ordem de prioridade

Quando duas coisas entrarem em conflito, vence a que está mais acima.

1. **Design system.** `monster-design-system/tokens.css` é a fonte da verdade de cor, fonte, espaçamento, forma e movimento. É o que faz a loja parecer uma marca só.
2. **Acessibilidade e clareza.** Se uma combinação de tokens não tiver contraste, escolha outro par de tokens.
3. **Padrões que já existem** em `public/styles.css`. Reaproveite antes de criar.
4. **Modernidade.** A interface deve parecer atual, construída com o que o design system oferece.

Se faltar algo no design system (uma cor, um tamanho, uma sombra), não invente um valor solto no CSS e não edite `tokens.css` por conta própria: explique o que falta, proponha o token com nome e valor, e espere a resposta.

## Antes de desenhar

- Leia `tokens.css` (os valores podem ter mudado), `public/styles.css` e a página em questão.
- Responda para si: quem usa essa tela, no celular ou no computador, e qual é a **uma** ação principal dela? Essa ação recebe o maior destaque; o resto fica secundário.
- Se o pedido for vago ("algo diferente"), faça uma proposta concreta, mostre funcionando e diga em uma frase a direção que tomou, para a pessoa poder corrigir.

## UX

- **Celular primeiro.** Grande parte das compras por WhatsApp vem do celular. Confira em 375 px.
- **Todos os estados.** Padrão, hover, foco, desabilitado, carregando, vazio, erro e sucesso. O estado que ninguém desenha é o que quebra na frente do cliente.
- **Formulários.** Rótulo sempre visível, `type`, `autocomplete` e `inputmode` certos, pedir o mínimo, preencher o que der (como o CEP já faz), erro perto do campo dizendo como resolver.
- **Sem travar a venda.** Se um serviço externo falhar (CEP, frete), a pessoa continua o pedido.
- **Texto.** Português do Brasil, curto, falando com "você". O botão diz o que acontece: "Finalizar pedido", não "Enviar".
- **Honestidade.** Sem urgência falsa, avaliações inventadas ou promessas que o vendedor não confirmou (prazo de produção, segurança para bebida, durabilidade).

## UI: o que é "moderno" aqui

A referência visual é a pasta `Monsters-3D/` (guia da marca e prévias das telas), no computador de quem cuida da loja. O estilo é claro, esportivo, com branco, carvão e verde-lima.

- **Tipografia como protagonista:** títulos em `.mn-display` (Anton, caixa alta; `.inclinado` nas chamadas grandes), texto em Manrope, anotações curtas em Permanent Marker (`--font-note`).
- **Assinatura:** os três riscos verdes (`.etiqueta`, `.riscos`) e o traço de pincel (`.pincel`, no máximo um por tela).
- **Forma:** cantos de `--radius` (16 px) em fotos e painéis; botões em `--pill`.
- **Destaque com economia:** `--acid` para detalhes, indicadores e botões com texto escuro. `--danger` é erro.
- **Movimento curto:** `--dur-*` com `--ease`, que respeitam `prefers-reduced-motion`.

## Contraste

| Uso | Par |
|---|---|
| Texto principal | `--ink` sobre `--white` ou `--paper` |
| Texto secundário | `--muted` sobre `--white` ou `--paper` |
| Destaque | `--acid` sobre `--ink` |
| Botão principal | `--white` sobre `--ink` |
| Botão lima | `--ink` sobre `--acid` |

Não use texto claro sobre `--acid`, `--volt` ou `--ice`, nem `--acid` como texto sobre fundo claro.

## Componentes que já existem

| Classe | Para quê |
|---|---|
| `.botao`, `.lima` | ação principal (um por área) |
| `.link` | ação secundária |
| `#grade`, `.produto`, `.vitrine` | catálogo |
| `.campo`, `.cores` | formulários e escolha de cor |
| `.passos`, `.faixa`, `.split`, `.escuro` | blocos das páginas |
| `.aviso`, `.erro`, `.ajuda` | retorno para a pessoa |

## Marca e conteúdo

- A marca da loja é a Monsters 3D (arquivos em `monster-design-system/`). Não use o logo da Monster Energy como marca da loja e mantenha no rodapé o aviso de que não há vínculo com ela.
- As imagens de `public/img/` vieram da pasta `Monsters-3D/`, são geradas por IA e mostram o logo da Monster Energy nas latas e peças. É marca registrada: antes de criar imagens novas com ela, avise o risco a quem pediu.

## Código

- HTML, CSS e JavaScript puros em `public/`, servidos pelo NestJS. Sem framework de CSS ou de JS sem pedir antes.
- Cor, fonte e espaçamento sempre por `var(--...)`.
- Texto vindo do banco ou de fora entra com `textContent`, nunca `innerHTML`.

## Antes de entregar

1. Abra no navegador em computador e em 375 px, e olhe de verdade.
2. Sem rolagem lateral e sem erro no console.
3. Navegue pelo teclado: foco visível e ordem lógica. Áreas de toque confortáveis (mire em 44 px).
4. `npm run test:e2e`.
5. Diga o que mudou e por quê, em poucas linhas e em português simples. Faça o que foi pedido; outras melhorias, sugira.

## Pendências conhecidas

- As bolinhas de cor têm 34 px (abaixo dos 44 px de referência).
- Falta o número do WhatsApp da loja em `public/app.js`.
