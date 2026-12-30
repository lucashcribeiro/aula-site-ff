// ===== Frete por região (edite aqui) =====
const REGIOES = [
  { nome: 'Sudeste', frete: 20, estados: ['ES', 'MG', 'RJ', 'SP'] },
  { nome: 'Sul e Centro-Oeste', frete: 30, estados: ['DF', 'GO', 'MS', 'MT', 'PR', 'RS', 'SC'] },
  { nome: 'Norte e Nordeste', frete: 40,
    estados: ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'MA', 'PA', 'PB', 'PE', 'PI', 'RN', 'RO', 'RR', 'SE', 'TO'] },
];
// =========================================

const dialogo = document.getElementById('pedido');
const formulario = dialogo.querySelector('form');
const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
let item; // o que está sendo comprado

formulario.elements.estado.append(
  ...REGIOES.flatMap((r) => r.estados).sort().map((uf) => new Option(uf, uf)),
);

const regiaoDe = (uf) => REGIOES.find((r) => r.estados.includes(uf));

// Cotação real da SuperFrete, feita pelo nosso servidor. Sem ela, vale o frete por região.
let cotacoes = [];
let cotacaoAtual = ''; // "cep:quantidade" que está na tela

function mostrarOpcoes(opcoes) {
  cotacoes = opcoes;
  const caixa = dialogo.querySelector('#fretes');
  caixa.hidden = !opcoes.length;
  caixa.querySelector('div').replaceChildren(
    ...opcoes.map((opcao, i) => {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'frete';
      radio.value = i;
      radio.checked = i === 0; // a mais barata
      const texto = document.createElement('span');
      texto.textContent =
        `${opcao.nome} · ${reais.format(opcao.precoCentavos / 100)}` +
        (opcao.prazoDias ? ` · ${opcao.prazoDias} dias úteis após o envio` : '');
      label.append(radio, texto);
      return label;
    }),
  );
  atualizarResumo();
}

async function cotarFrete() {
  const cep = formulario.elements.cep.value.replace(/\D/g, '');
  const chave = cep.length === 8 ? `${cep}:${item.quantidade}` : '';
  if (chave === cotacaoAtual) return;
  cotacaoAtual = chave;
  const enviar = formulario.querySelector('[type=submit]');
  enviar.disabled = false;
  mostrarOpcoes([]);
  if (!chave) return;

  enviar.disabled = true; // espera a cotação antes de finalizar
  let opcoes = [];
  try {
    const resposta = await fetch('/api/frete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cep, quantidade: item.quantidade }),
      signal: AbortSignal.timeout(10000),
    });
    if (resposta.ok) opcoes = (await resposta.json()).opcoes;
  } catch {
    // sem cotação, fica o frete por região
  }
  if (chave !== cotacaoAtual) return; // o CEP mudou enquanto cotava
  enviar.disabled = false;
  if (!opcoes.length) cotacaoAtual = ''; // permite tentar de novo
  mostrarOpcoes(opcoes);
}

// Valores em centavos; preço null significa "sob consulta"
function valores() {
  const regiao = regiaoDe(formulario.elements.estado.value);
  const subtotal = item.itens
    ? item.subtotalCentavos
    : item.precoCentavos === null ? null : item.precoCentavos * item.quantidade;
  const resto = item.parcial ? ' + itens a combinar' : '';
  const marcada = formulario.querySelector('input[name=frete]:checked');
  const cotada = marcada ? cotacoes[marcada.value] : null;
  const frete = cotada ? cotada.precoCentavos : regiao ? regiao.frete * 100 : null;
  const dinheiro = (v) => reais.format(v / 100);
  return {
    envio: cotada ? cotada.nome : regiao?.nome,
    subtotal: subtotal === null ? 'a combinar' : dinheiro(subtotal) + resto,
    frete: frete === null ? 'escolha o estado' : dinheiro(frete),
    total:
      frete === null ? '—'
      : subtotal === null ? `valor a combinar + ${dinheiro(frete)} de frete`
      : dinheiro(subtotal + frete) + resto,
  };
}

function atualizarResumo() {
  const v = valores();
  dialogo.querySelector('#resumo-item').textContent = (item.itens ?? [item])
    .map((i) => `${i.quantidade}x ${i.nome} · ${i.corpo} com detalhes em ${i.detalhe}`)
    .join('\n');
  dialogo.querySelector('#resumo-subtotal').textContent = v.subtotal;
  dialogo.querySelector('#resumo-frete').textContent =
    v.envio ? `${v.frete} (${v.envio})` : v.frete;
  dialogo.querySelector('#resumo-total').textContent = v.total;
}

function montarMensagem() {
  const c = Object.fromEntries(
    [...new FormData(formulario)].map(([campo, valor]) => [campo, valor.trim()]),
  );
  const v = valores();
  return [
    '*Novo pedido — Monster 3D*',
    '',
    ...(item.itens
      ? [
          '*Produtos:*',
          ...item.itens.map((i) =>
            `- ${i.quantidade}x Caneca porta-lata ${i.nome} (principal ${i.corpo}, detalhes ${i.detalhe})` +
            (i.precoCentavos === null ? ' · a combinar' : ` · ${reais.format((i.precoCentavos * i.quantidade) / 100)}`)),
          `*Quantidade total:* ${item.quantidade}`,
        ]
      : [
          `*Produto:* Caneca porta-lata ${item.nome}`,
          `*Cores:* principal ${item.corpo}, detalhes ${item.detalhe}`,
          `*Quantidade:* ${item.quantidade}`,
        ]),
    `*Subtotal:* ${v.subtotal}`,
    `*Frete (${v.envio}):* ${v.frete}`,
    `*Total:* ${v.total}`,
    '',
    `*Nome:* ${c.nome}`,
    `*E-mail:* ${c.email}`,
    `*Telefone:* ${c.telefone}`,
    `*Endereço:* ${c.rua}, ${c.numero}${c.complemento ? ` - ${c.complemento}` : ''}`,
    `${c.bairro} - ${c.cidade}/${c.estado}`,
    `CEP ${c.cep}`,
  ].join('\n');
}

// Chamada pelo botão "Comprar" de cada produto
function abrirPedido(novoItem) {
  item = novoItem;
  dialogo.querySelector('#previa').hidden = true;
  atualizarResumo();
  dialogo.showModal();
  cotarFrete();
}

// Busca o endereço pelo CEP no ViaCEP (gratuito, sem cadastro)
let cepBuscado = '';
let preenchidos = {}; // o que veio do CEP anterior

// Apaga o que o CEP preencheu, sem mexer no que a pessoa digitou
function limparPreenchidos() {
  for (const [campo, valor] of Object.entries(preenchidos)) {
    if (formulario.elements[campo].value === valor) formulario.elements[campo].value = '';
  }
  preenchidos = {};
  atualizarResumo();
}

async function buscarCep() {
  const cep = formulario.elements.cep.value.replace(/\D/g, '');
  const status = dialogo.querySelector('#cep-status');
  if (cep === cepBuscado) return;
  cepBuscado = cep;
  status.textContent = '';
  if (cep.length !== 8) return;

  status.textContent = 'Buscando endereço...';
  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
      signal: AbortSignal.timeout(8000),
    });
    const endereco = await resposta.json();
    if (cep !== cepBuscado) return; // o CEP mudou enquanto buscava
    if (endereco.erro) {
      limparPreenchidos();
      status.textContent = 'CEP não encontrado. Confira ou preencha o endereço.';
      return;
    }
    // Há cidades com um CEP só: rua e bairro vêm vazios e a pessoa preenche
    preenchidos = {
      rua: endereco.logradouro,
      bairro: endereco.bairro,
      cidade: endereco.localidade,
      estado: endereco.uf,
    };
    for (const [campo, valor] of Object.entries(preenchidos)) {
      formulario.elements[campo].value = valor;
    }
    status.textContent = `${endereco.localidade}/${endereco.uf}`;
    atualizarResumo();
    formulario.elements[endereco.logradouro ? 'numero' : 'rua'].focus();
  } catch {
    if (cep !== cepBuscado) return;
    cepBuscado = ''; // permite tentar de novo
    status.textContent = 'Não consegui buscar o CEP. Preencha o endereço.';
  }
}
formulario.elements.cep.addEventListener('input', buscarCep);
formulario.elements.cep.addEventListener('input', cotarFrete);

formulario.addEventListener('input', () => {
  dialogo.querySelector('#previa').hidden = true;
  atualizarResumo();
});
dialogo.querySelector('#fechar').addEventListener('click', () => dialogo.close());

formulario.addEventListener('submit', (e) => {
  e.preventDefault();
  const mensagem = montarMensagem();
  if (!WHATSAPP) {
    const previa = dialogo.querySelector('#previa');
    previa.querySelector('pre').textContent = mensagem;
    previa.hidden = false;
    previa.scrollIntoView({ block: 'nearest' });
    return;
  }
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`, '_blank', 'noopener');
  dialogo.close();
  avisar('Pedido montado! Toque em enviar no WhatsApp para concluir.');
});
