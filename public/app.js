// ===== Edite aqui =====
// Número com país e DDD, só dígitos. Ex.: 55 + DDD + número.
const WHATSAPP = '';

// Os produtos são cadastrados em /admin.html
// ======================

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const aviso = document.getElementById('aviso');
let timer;

function avisar(texto) {
  if (!aviso) return;
  aviso.textContent = texto;
  aviso.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (aviso.hidden = true), 8000);
}

const $ = (seletor) => document.querySelector(seletor);
const seta = '<svg aria-hidden="true"><use href="/icons.svg#arrow"/></svg>';
const imagemDe = (produto) => produto.foto || '/img/' + produto.desenho + '.webp';
const precoDe = (produto) =>
  produto.precoCentavos === null ? 'Sob consulta' : moeda.format(produto.precoCentavos / 100);
const slides = [
  ['campaign', 'Clássica em preto e verde-lima'],
  ['garra', 'Garra em preto e verde-lima'],
  ['tatica', 'Tática em vermelho e preto'],
];
let slide = 0;
function trocarSlide(delta) {
  const foto = $('#destaque');
  if (!foto) return;
  slide = (slide + delta + slides.length) % slides.length;
  const [arquivo, nome] = slides[slide];
  foto.src = '/img/' + arquivo + '.webp';
  foto.alt = 'Porta-lata ' + nome + ' com a lata encaixada';
  foto.classList.toggle('alternativo', slide !== 0);
  const contador = $('.contador b');
  const barra = $('.contador i');
  if (contador) contador.textContent = '0' + (slide + 1);
  if (barra) barra.style.setProperty('--parte', ((slide + 1) * 100) / slides.length + '%');
}
if ($('.slides .prev')) $('.slides .prev').onclick = () => trocarSlide(-1);
if ($('.slides .next')) $('.slides .next').onclick = () => trocarSlide(1);

const menu = $('.menu');
function abrirMenu(aberto) {
  if (!menu || !$('#nav')) return;
  menu.setAttribute('aria-expanded', String(aberto));
  $('#nav').classList.toggle('aberto', aberto);
  menu.querySelector('use').setAttribute('href', '/icons.svg#' + (aberto ? 'close' : 'menu'));
}
if (menu) {
  menu.onclick = () => abrirMenu(!$('#nav').classList.contains('aberto'));
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) abrirMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#nav')?.classList.contains('aberto')) {
      abrirMenu(false);
      menu.focus();
    }
  });
}
function atualizarNav() {
  for (const link of document.querySelectorAll('#nav a')) {
    if (link.getAttribute('aria-current') === 'page') continue;
    if (link.hash && link.hash === (location.hash || '#inicio')) link.setAttribute('aria-current', 'location');
    else if (link.hash) link.removeAttribute('aria-current');
  }
  if (location.hash === '#como-pedir' && $('#como-pedir')) $('#como-pedir').open = true;
}
window.addEventListener('hashchange', atualizarNav);
atualizarNav();

for (const botao of document.querySelectorAll('[data-open]')) {
  botao.onclick = () => {
    const alvo = document.getElementById(botao.dataset.open);
    if (!alvo) return;
    if (alvo.id === 'demo') mostrarPasso(0);
    if (alvo.id === 'busca') {
      $('#busca input').value = '';
      buscar();
    }
    alvo.showModal();
  };
}
for (const botao of document.querySelectorAll('[data-close]')) {
  botao.onclick = () => botao.closest('dialog').close();
}
for (const modal of document.querySelectorAll('dialog')) {
  modal.addEventListener('click', (e) => {
    if (e.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      modal.close();
  });
}
function mostrarPasso(indice) {
  const passos = document.querySelectorAll('.passos li');
  const passo = passos[indice];
  const imagem = $('#demo img');
  if (!passo || !imagem) return;
  imagem.src = indice === 0 ? '/img/encaixe.webp' : indice === 1 ? '/img/classica.webp' : '/img/garra.webp';
  imagem.alt = [
    'Suporte vazio e lata lado a lado',
    'Lata encaixada no modelo Clássica',
    'Lata encaixada no modelo Garra',
  ][indice];
  $('#demo .etiqueta').textContent = 'Passo 0' + (indice + 1) + ' de 03';
  $('#demo-titulo').textContent = passo.querySelector('strong').textContent;
  $('#instrucao').textContent = passo.querySelector('span').textContent;
  $('#avancar').textContent = indice < 2 ? 'Próximo passo' : 'Ver modelos';
  $('#avancar').onclick = () => {
    if (indice < 2) return mostrarPasso(indice + 1);
    $('#demo').close();
    if ($('#modelos')) location.hash = 'modelos';
    else location.href = '/#modelos';
  };
}

let produtos = [];
let pagina = 0;
const porPagina = Number(document.body.dataset.porPagina) || 3;
function criarCard(produto) {
  const card = document.createElement('button');
  card.className = 'produto';
  card.innerHTML =
    '<span class="vitrine"><img alt="" loading="lazy"></span><span class="linha"><span class="mn-display"></span><span class="icon">' +
    seta +
    '</span></span><span class="preco"></span>';
  const img = card.querySelector('img');
  img.src = imagemDe(produto);
  img.classList.toggle('render', !produto.foto);
  card.querySelector('.mn-display').textContent = produto.nome;
  card.querySelector('.preco').textContent = precoDe(produto);
  card.onclick = () => personalizar(produto);
  return card;
}
function vitrine() {
  if (!$('#grade') || !$('#paginas')) return;
  const total = Math.max(1, Math.ceil(produtos.length / porPagina));
  $('#paginas').hidden = produtos.length <= porPagina;
  const rotulo = $('#paginas span');
  if (rotulo) rotulo.textContent = pagina + 1 + ' / ' + total;
  const numeros = $('#numeros');
  if (numeros) {
    numeros.replaceChildren(
      ...Array.from({ length: total }, (_, i) => {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.textContent = String(i + 1);
        if (i === pagina) botao.setAttribute('aria-current', 'page');
        botao.onclick = () => {
          pagina = i;
          vitrine();
        };
        return botao;
      }),
    );
  }
  const inicio = pagina * porPagina;
  $('#grade').replaceChildren(...produtos.slice(inicio, inicio + porPagina).map(criarCard));
  if (!produtos.length) $('#grade').textContent = 'Nenhum produto cadastrado ainda.';
  for (const delta of [-1, 1]) {
    const controle = $(delta < 0 ? '#paginas .prev' : '#paginas .next');
    if (!controle) continue;
    controle.onclick = () => {
      pagina = (pagina + delta + total) % total;
      vitrine();
    };
  }
}
const simplificar = (texto) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
function buscar() {
  if (!$('#busca input') || !$('#resultados')) return;
  const busca = simplificar($('#busca input').value);
  const resultados = $('#resultados');
  resultados.replaceChildren();
  for (const produto of produtos) {
    if (!simplificar(produto.nome + ' ' + produto.descricao).includes(busca)) continue;
    const linha = document.createElement('button');
    linha.innerHTML = '<img alt=""><span></span>' + seta;
    linha.querySelector('img').src = imagemDe(produto);
    linha.querySelector('span').textContent = produto.nome;
    linha.onclick = () => {
      $('#busca').close();
      personalizar(produto);
    };
    resultados.append(linha);
  }
  if (!resultados.children.length) resultados.textContent = 'Nenhum modelo encontrado.';
}
if ($('#busca input')) $('#busca input').oninput = buscar;
async function carregarProdutos() {
  if (!$('#grade')) return;
  try {
    const resposta = await fetch('/api/produtos');
    if (!resposta.ok) throw new Error(resposta.status);
    produtos = await resposta.json();
    vitrine();
    const params = new URLSearchParams(location.search);
    const escolhido = produtos.find((p) => p.desenho === params.get('modelo'));
    if (escolhido && corPorId(params.get('corpo')) && corPorId(params.get('detalhe'))) {
      personalizar({ ...escolhido, corpo: params.get('corpo'), detalhe: params.get('detalhe') });
      history.replaceState(null, '', location.pathname);
    }
    if ($('#busca')?.open) buscar();
    window.sincronizarCarrinho?.(produtos);
  } catch {
    $('#grade').textContent = 'Não foi possível carregar os produtos. Atualize a página.';
    window.sincronizarCarrinho?.(null);
  }
}

const configurador = $('#personalizar');
const opcoes = $('#personalizar form');
let modelo;
function escolhas() {
  const campos = opcoes.elements;
  return {
    corpo: campos.corpo.value,
    detalhe: campos.detalhe.value,
    quantidade: campos.quantidade.valueAsNumber,
  };
}
function atualizarCores() {
  const { corpo, detalhe } = escolhas();
  $('#cor-corpo').textContent = '· ' + corPorId(corpo).nome;
  $('#cor-detalhe').textContent = '· ' + corPorId(detalhe).nome;
  if (!modelo.foto) simularCores(modelo.desenho, corpo, detalhe);
}
function personalizar(produto) {
  if (!configurador || !opcoes) return;
  modelo = produto;
  $('#nome-produto').textContent = produto.nome;
  $('#descricao').textContent = produto.descricao;
  $('#personalizar .preco').textContent = precoDe(produto);
  $('#paletas').innerHTML =
    seletor('corpo', 'Cor principal', produto.corpo) + seletor('detalhe', 'Detalhes', produto.detalhe);
  opcoes.elements.quantidade.value = '1';
  const img = $('.produto-arte img');
  img.classList.toggle('render', !produto.foto);
  img.alt = 'Porta-lata ' + produto.nome;
  img.onload = atualizarCores;
  tela.hidden = true;
  img.src = imagemDe(produto);
  atualizarCores();
  configurador.showModal();
  configurador.scrollTop = 0;
}
if (opcoes) {
  opcoes.onchange = atualizarCores;
  opcoes.onsubmit = (e) => {
    e.preventDefault();
    configurador.close();
    adicionarAoCarrinho(modelo, escolhas());
  };
}
if ($('[data-comprar]')) {
  $('[data-comprar]').onclick = () => {
    if (!opcoes.reportValidity()) return;
    const { corpo, detalhe, quantidade } = escolhas();
    configurador.close();
    abrirPedido({
      nome: modelo.nome,
      precoCentavos: modelo.precoCentavos,
      quantidade,
      corpo: corPorId(corpo).nome,
      detalhe: corPorId(detalhe).nome,
    });
  };
}
carregarProdutos();
