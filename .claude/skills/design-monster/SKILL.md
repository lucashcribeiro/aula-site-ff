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

O estilo é escuro, esportivo e de alto contraste.

- **Tipografia como protagonista:** títulos grandes em `.mn-display`, tamanho fluido com `clamp()`, muito contraste de tamanho entre título e texto.
- **Respiro:** espaçamento só pela escala `--space-*`. Na dúvida, mais espaço.
- **Forma:** cantos cortados (`--cut`), inclinações (`--slant`), cantos quase retos (`--radius-none`, `--radius-sm`). `--radius-pill` só para bolinhas e etiquetas.
- **Destaque com economia:** `--toxic` marca a ação principal e um bloco de impacto por vez. `--ember` é erro, `--volt` é aviso, `--ice` é informação.
- **Movimento curto e com motivo:** `--dur-*` com `--ease`, que já respeitam `prefers-reduced-motion`. Animação não pode atrasar a compra.
- **Layout:** `grid` e `flex` com `auto-fit` e `gap`; recursos nativos como `<dialog>` antes de bibliotecas.

Evite o que deixa a tela com cara de modelo pronto: degradê genérico, efeito de vidro, cartões muito arredondados, emoji no lugar de ícone, sombra fora de `--depth-1` e `--glow-*`.

## Contraste (medido nos tokens atuais)

Texto normal precisa de 4,5:1; texto grande e bordas de controles, 3:1.

| Uso | Par | Contraste |
|---|---|---|
| Texto principal | `--bone` sobre `--void` ou `--carbon` | 17 a 18 |
| Texto secundário | `--ash` sobre `--void`, `--carbon` ou `--graphite` | 5,5 a 6,5 |
| Destaque | `--toxic` sobre fundos escuros | 14 a 17 |
| Botão principal | `--void` sobre `--toxic` | 16,8 |
| Erro | `--ember` sobre fundos escuros | 4,8 a 5,8 |

Não use: texto claro (`--bone`, `--white`) sobre `--toxic`, `--volt` ou `--ice` (perto de 1:1), nem `--ash` como texto sobre `--steel` (4,3). `--steel` sobre fundo escuro dá 1,5: serve para divisórias decorativas, não para a única borda de um campo (use `--ash`).

Se os tokens mudarem, recalcule antes de confiar na tabela.

## Componentes que já existem

| Classe | Para quê |
|---|---|
| `.botao` | ação principal (um por área) |
| `.link` | ação secundária |
| `.card`, `.grade` | produtos e formulários |
| `.campo` | rótulo com campo |
| `.cores` | escolha de cor |
| `.pedido` | janela de finalização (`<dialog>`) |
| `.passos` | etapas numeradas |
| `.faixa` | faixa inclinada de destaque |
| `.rodape` | rodapé |
| `.aviso`, `.erro`, `.ajuda` | retorno para a pessoa |

## Marca e conteúdo

- Não use o logo nem as três garras da Monster Energy, e mantenha no rodapé o aviso de que a loja não tem vínculo com a marca. São marcas registradas.
- Desenhos e imagens devem ser próprios ou fotos das peças do vendedor.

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

Corrija quando mexer nessas partes, avisando a pessoa:

- Campos de formulário têm só a borda `--steel`.
- As bolinhas de cor têm 32 px.
- O fundo da janela de pedido usa `rgb()` escrito direto, em vez de um token.
