// Carrinho de compras, guardado no navegador do cliente
(() => {
  const CHAVE = 'monster3d:carrinho';
  const LIMITE = 99; // o mesmo limite aceito pela cotação de frete

  const icone = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3 4h2l2.4 11h10.8L21 7H6"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/></svg>`;

  function el(tag, classe, texto) {
    const no = document.createElement(tag);
    if (classe) no.className = classe;
    if (texto !== undefined) no.textContent = texto;
    return no;
  }

  function botao(classe, texto, acao) {
    const no = el('button', classe, texto);
    no.type = 'button';
    no.addEventListener('click', acao);
    return no;
  }

  const chaveDe = (i) => `${i.id}:${i.corpo}:${i.detalhe}`;
  const dinheiro = (centavos) => moeda.format(centavos / 100);

  // O que está salvo pode ter sido alterado à mão, então cada item é conferido
  function ler() {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE) || '[]');
      if (!Array.isArray(salvo)) return [];
      const vistos = new Set();
      let total = 0;
      return salvo.flatMap((i) => {
        if (!i || !Number.isInteger(i.id) || !corPorId(i.corpo) || !corPorId(i.detalhe)) return [];
        if (!Number.isInteger(i.quantidade) || i.quantidade < 1 || vistos.has(chaveDe(i))) return [];
        const quantidade = Math.min(i.quantidade, LIMITE - total);
        if (quantidade < 1) return [];
        vistos.add(chaveDe(i));
        total += quantidade;
        return [{ id: i.id, corpo: i.corpo, detalhe: i.detalhe, quantidade }];
      });
    } catch {
      return [];
    }
  }

  let itens = ler();
  let catalogo = null; // produtos atuais, por id
  let falhou = false;

  const totalItens = () => itens.reduce((soma, i) => soma + i.quantidade, 0);

  function salvar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(itens));
    } catch {
      // sem armazenamento, o carrinho vale só enquanto a página estiver aberta
    }
    desenhar();
  }

  // Preços sempre vêm do catálogo atual
  function linhas() {
    if (!catalogo) return [];
    return itens.map((i) => ({ ...i, produto: catalogo.get(i.id) }));
  }

  function somar(lista) {
    const conhecidos = lista.filter((l) => l.produto.precoCentavos !== null);
    const centavos = conhecidos.reduce((s, l) => s + l.produto.precoCentavos * l.quantidade, 0);
    const sobConsulta = conhecidos.length < lista.length;
    if (!conhecidos.length) return { centavos: null, parcial: false, texto: 'Sob consulta' };
    return {
      centavos,
      parcial: sobConsulta,
      texto: dinheiro(centavos) + (sobConsulta ? ' + itens sob consulta' : ''),
    };
  }

  // ===== Botões que abrem o carrinho =====
  function criarAbridor(classe) {
    const no = botao(classe, '', abrir);
    no.innerHTML = `${icone}<span class="carrinho-rotulo">Carrinho</span><span class="carrinho-contador"></span>`;
    no.setAttribute('aria-haspopup', 'dialog');
    return no;
  }
  const abridorTopo = criarAbridor('carrinho-abrir');
  const abridorFlutuante = criarAbridor('carrinho-abrir carrinho-flutuante');
  abridorFlutuante.hidden = true;
  document.querySelector('.topo nav').append(abridorTopo);
  document.body.append(abridorFlutuante);

  let topoVisivel = true;
  function atualizarFlutuante() {
    abridorFlutuante.hidden = topoVisivel || !totalItens();
  }
  new IntersectionObserver(([entrada]) => {
    topoVisivel = entrada.isIntersecting;
    atualizarFlutuante();
  }).observe(abridorTopo);

  // ===== Painel =====
  const painel = el('dialog', 'carrinho');
  painel.setAttribute('aria-labelledby', 'titulo-carrinho');
  painel.innerHTML = `
    <div class="carrinho-miolo">
      <div class="linha">
        <h2 class="mn-display" id="titulo-carrinho">Carrinho</h2>
        <button class="link" type="button" data-fechar>Fechar</button>
      </div>
      <p class="carrinho-vazio"></p>
      <ul class="carrinho-lista"></ul>
      <div class="carrinho-rodape">
        <dl class="resumo" aria-live="polite"><dt>Subtotal</dt><dd></dd></dl>
        <p class="ajuda">O frete é calculado na próxima etapa.</p>
        <button class="botao" type="button" data-finalizar>Finalizar compra</button>
        <button class="link" type="button" data-limpar>Esvaziar carrinho</button>
      </div>
    </div>`;
  document.body.append(painel);

  const lista = painel.querySelector('.carrinho-lista');
  const vazio = painel.querySelector('.carrinho-vazio');
  const rodape = painel.querySelector('.carrinho-rodape');
  const fechar = painel.querySelector('[data-fechar]');
  fechar.addEventListener('click', () => painel.close());
  painel.addEventListener('click', (e) => {
    if (e.target === painel) painel.close(); // clique fora do painel
  });
  painel.querySelector('[data-finalizar]').addEventListener('click', finalizar);
  painel.querySelector('[data-limpar]').addEventListener('click', () => {
    itens = [];
    salvar();
    fechar.focus();
  });

  function abrir() {
    esconderRecado();
    desenhar();
    painel.showModal();
  }

  function mudar(chave, delta) {
    const alvo = itens.find((i) => chaveDe(i) === chave);
    if (!alvo) return;
    const nova = alvo.quantidade + delta;
    if (nova < 1 || totalItens() + delta > LIMITE) return;
    alvo.quantidade = nova;
    salvar();
  }

  function remover(chave) {
    itens = itens.filter((i) => chaveDe(i) !== chave);
    salvar();
    (lista.querySelector('button:not(:disabled)') || fechar).focus();
  }

  function criarLinha(l) {
    const chave = chaveDe(l);
    const { produto } = l;
    const li = el('li', 'carrinho-item');
    li.dataset.chave = chave;
    pintar(li, 'corpo', l.corpo);
    pintar(li, 'detalhe', l.detalhe);

    const arte = el('div', 'carrinho-arte');
    arte.setAttribute('aria-hidden', 'true');
    if (produto.foto) {
      const img = el('img');
      img.src = produto.foto;
      img.alt = '';
      arte.append(img);
    } else {
      arte.innerHTML = desenho(produto.desenho);
    }

    const info = el('div', 'carrinho-info');
    info.append(
      el('strong', 'mn-display', produto.nome),
      el('span', 'carrinho-cores', `${corPorId(l.corpo).nome} com detalhes em ${corPorId(l.detalhe).nome}`),
      el('span', 'carrinho-preco',
        produto.precoCentavos === null ? 'Sob consulta' : dinheiro(produto.precoCentavos * l.quantidade)),
    );

    const controles = el('div', 'carrinho-controles');
    const qtd = el('div', 'carrinho-qtd');
    qtd.setAttribute('role', 'group');
    qtd.setAttribute('aria-label', `Quantidade de ${produto.nome}`);
    const menos = botao('', '−', () => mudar(chave, -1));
    menos.dataset.acao = 'menos';
    menos.setAttribute('aria-label', `Diminuir quantidade de ${produto.nome}`);
    menos.disabled = l.quantidade <= 1;
    const mais = botao('', '+', () => mudar(chave, 1));
    mais.dataset.acao = 'mais';
    mais.setAttribute('aria-label', `Aumentar quantidade de ${produto.nome}`);
    mais.disabled = totalItens() >= LIMITE;
    qtd.append(menos, el('output', '', l.quantidade), mais);

    const tirar = botao('link', 'Remover', () => remover(chave));
    tirar.setAttribute('aria-label', `Remover ${produto.nome}`);
    controles.append(qtd, tirar);
    info.append(controles);

    li.append(arte, info);
    return li;
  }

  function desenhar() {
    const total = totalItens();
    for (const abridor of [abridorTopo, abridorFlutuante]) {
      abridor.querySelector('.carrinho-contador').textContent = total;
      abridor.setAttribute('aria-label', `Carrinho, ${total} ${total === 1 ? 'item' : 'itens'}`);
    }
    atualizarFlutuante();

    // Mantém o foco no mesmo botão depois de redesenhar
    const ativo = document.activeElement;
    const foco = lista.contains(ativo)
      ? { chave: ativo.closest('li').dataset.chave, acao: ativo.dataset.acao }
      : null;

    const atuais = linhas();
    lista.replaceChildren(...atuais.map(criarLinha));
    vazio.hidden = atuais.length > 0;
    vazio.textContent = !catalogo && total
      ? (falhou ? 'Não foi possível carregar o carrinho. Atualize a página.' : 'Carregando os produtos do carrinho...')
      : 'Seu carrinho está vazio. Escolha um modelo para começar.';
    rodape.hidden = !atuais.length;
    rodape.querySelector('dd').textContent = somar(atuais).texto;

    if (foco?.acao) {
      const li = [...lista.children].find((c) => c.dataset.chave === foco.chave);
      const alvo = li?.querySelector(`[data-acao=${foco.acao}]`);
      (alvo && !alvo.disabled ? alvo : li?.querySelector('button:not(:disabled)'))?.focus();
    }
  }

  // ===== Aviso rápido ao adicionar =====
  const recado = el('div', 'carrinho-recado');
  recado.setAttribute('role', 'status');
  recado.hidden = true;
  const recadoTexto = el('span');
  recado.append(recadoTexto, botao('link', 'Ver carrinho', abrir));
  document.body.append(recado);
  let tempoRecado;

  function esconderRecado() {
    clearTimeout(tempoRecado);
    recado.hidden = true;
  }
  function mostrarRecado(texto) {
    recadoTexto.textContent = texto;
    recado.hidden = false;
    clearTimeout(tempoRecado);
    tempoRecado = setTimeout(esconderRecado, 5000);
  }

  function finalizar() {
    const atuais = linhas();
    if (!atuais.length) return;
    const soma = somar(atuais);
    painel.close();
    abrirPedido({
      quantidade: totalItens(),
      subtotalCentavos: soma.centavos,
      parcial: soma.parcial,
      itens: atuais.map((l) => ({
        nome: l.produto.nome,
        precoCentavos: l.produto.precoCentavos,
        quantidade: l.quantidade,
        corpo: corPorId(l.corpo).nome,
        detalhe: corPorId(l.detalhe).nome,
      })),
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key !== CHAVE && e.key !== null) return;
    itens = ler();
    if (catalogo) itens = itens.filter((i) => catalogo.has(i.id));
    desenhar();
  });

  // ===== Usadas por app.js =====
  window.adicionarAoCarrinho = (modelo, { corpo, detalhe, quantidade }) => {
    if (!Number.isInteger(quantidade) || quantidade < 1) return;
    catalogo ??= new Map();
    catalogo.set(modelo.id, modelo);
    const disponivel = LIMITE - totalItens();
    if (disponivel < 1) {
      mostrarRecado(`O carrinho aceita até ${LIMITE} itens por pedido.`);
      return;
    }
    const adicionar = Math.min(quantidade, disponivel);
    const novo = { id: modelo.id, corpo, detalhe, quantidade: adicionar };
    const existente = itens.find((i) => chaveDe(i) === chaveDe(novo));
    if (existente) existente.quantidade += adicionar;
    else itens.push(novo);
    salvar();
    mostrarRecado(
      adicionar < quantidade
        ? `Adicionamos ${adicionar}x ${modelo.nome}. O limite é de ${LIMITE} itens por pedido.`
        : `${adicionar}x ${modelo.nome} no carrinho.`,
    );
  };

  // Tira do carrinho os produtos que saíram da loja
  window.sincronizarCarrinho = (produtos) => {
    if (!produtos) {
      falhou = true;
      desenhar();
      return;
    }
    catalogo = new Map(produtos.map((p) => [p.id, p]));
    itens = itens.filter((i) => catalogo.has(i.id));
    salvar();
  };

  desenhar();
})();
