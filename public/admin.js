const login = document.getElementById('login');
const painel = document.getElementById('painel');
const form = document.getElementById('produto');
const lista = document.getElementById('lista');
const sair = document.getElementById('sair');
const cancelar = document.getElementById('cancelar');
const titulo = document.getElementById('titulo-form');
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
let editando = null; // id do produto em edição

const CORES = { preto: 'Preto', toxic: 'Verde tóxico', ember: 'Vermelho brasa', volt: 'Amarelo', ice: 'Azul gelo', bone: 'Osso' };
for (const select of document.querySelectorAll('select.cor')) {
  select.append(...Object.entries(CORES).map(([id, nome]) => new Option(nome, id)));
}

function mostrar(logado) {
  login.hidden = logado;
  painel.hidden = !logado;
  sair.hidden = !logado;
}

const erroDe = (formulario) => formulario.querySelector('.erro');

// Faz a chamada; se der errado, lança a mensagem que veio do servidor
async function api(url, opcoes) {
  const resposta = await fetch(url, opcoes);
  if (resposta.ok) return resposta.status === 204 ? null : resposta.json();
  if (resposta.status === 401 && url !== '/api/login') mostrar(false);
  if (resposta.status === 413) throw new Error('A foto passa de 5 MB.');
  const corpo = await resposta.json().catch(() => ({}));
  throw new Error(corpo.message ?? 'Algo deu errado.');
}

function limparForm() {
  editando = null;
  form.reset();
  erroDe(form).textContent = '';
  titulo.textContent = 'Novo produto';
  cancelar.hidden = true;
}

function editar(produto) {
  limparForm();
  editando = produto.id;
  for (const campo of ['nome', 'descricao', 'desenho', 'corpo', 'detalhe']) {
    form.elements[campo].value = produto[campo];
  }
  form.elements.preco.value =
    produto.precoCentavos === null ? '' : (produto.precoCentavos / 100).toFixed(2).replace('.', ',');
  titulo.textContent = 'Editar produto';
  cancelar.hidden = false;
  form.scrollIntoView();
}

function botao(texto, acao) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'link';
  b.textContent = texto;
  b.addEventListener('click', acao);
  return b;
}

function item(produto) {
  const li = document.createElement('li');
  const nome = document.createElement('strong');
  nome.textContent = produto.nome;
  const detalhe = document.createElement('span');
  detalhe.textContent =
    (produto.precoCentavos === null ? 'Sob consulta' : moeda.format(produto.precoCentavos / 100)) +
    (produto.foto ? ' · com foto' : ' · sem foto');
  const excluir = botao('Excluir', async () => {
    if (!confirm(`Excluir "${produto.nome}"?`)) return;
    try {
      await api(`/api/produtos/${produto.id}`, { method: 'DELETE' });
      if (editando === produto.id) limparForm();
      await carregar();
    } catch (erro) {
      alert(erro.message);
    }
  });
  li.append(nome, detalhe, botao('Editar', () => editar(produto)), excluir);
  return li;
}

async function carregar() {
  const produtos = await api('/api/produtos');
  lista.replaceChildren(...produtos.map(item));
}

async function abrirPainel() {
  mostrar(true);
  await carregar();
}

login.addEventListener('submit', async (e) => {
  e.preventDefault();
  erroDe(login).textContent = '';
  try {
    await api('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(login))),
    });
    login.reset();
    await abrirPainel();
  } catch (erro) {
    erroDe(login).textContent = erro.message;
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  erroDe(form).textContent = '';
  const enviar = form.querySelector('[type=submit]');
  enviar.disabled = true;
  try {
    await api(editando ? `/api/produtos/${editando}` : '/api/produtos', {
      method: editando ? 'PUT' : 'POST',
      body: new FormData(form),
    });
    limparForm();
    await carregar();
  } catch (erro) {
    erroDe(form).textContent = erro.message;
  } finally {
    enviar.disabled = false;
  }
});

cancelar.addEventListener('click', limparForm);
sair.addEventListener('click', async () => {
  await api('/api/logout', { method: 'POST' });
  limparForm();
  mostrar(false);
});

// Com o banco desligado, o servidor não tem login e responde 404
fetch('/api/eu').then(
  (resposta) => {
    if (resposta.status === 404) document.getElementById('desligada').hidden = false;
    else if (resposta.ok) abrirPainel();
    else mostrar(false);
  },
  () => mostrar(false),
);
