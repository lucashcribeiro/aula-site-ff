// Página de apresentação. Ilustrações iguais às da loja.
(() => {
  const CORES = [
    { id: 'preto', nome: 'Preto', valor: 'var(--steel)' },
    { id: 'toxic', nome: 'Verde tóxico', valor: 'var(--toxic)' },
    { id: 'ember', nome: 'Vermelho brasa', valor: 'var(--ember)' },
    { id: 'volt', nome: 'Amarelo', valor: 'var(--volt)' },
    { id: 'ice', nome: 'Azul gelo', valor: 'var(--ice)' },
    { id: 'bone', nome: 'Osso', valor: 'var(--bone)' },
  ];
  const corPorId = (id) => CORES.find((c) => c.id === id);

  // Lata genérica, sem marca
  const lata = (y, altura) => `
    <rect x="62" y="${y}" width="84" height="${altura}" rx="10" fill="var(--ash)"/>
    <rect x="72" y="${y}" width="10" height="${altura}" fill="var(--white)" opacity=".35"/>
    <ellipse cx="104" cy="${y + 4}" rx="40" ry="9" fill="var(--bone)" stroke="var(--ash)" stroke-width="4"/>
    <ellipse cx="104" cy="${y + 4}" rx="11" ry="4" fill="var(--graphite)"/>`;

  // Linhas que lembram as camadas da impressão 3D
  const camadas = (de, ate) =>
    Array.from({ length: Math.floor((ate - de) / 7) }, (_, i) => `M52 ${de + i * 7}h104`).join('');

  const DESENHOS = {
    classica: () => `
      ${lata(20, 80)}
      <path d="M150 92h18q22 0 22 24v76q0 24-22 24h-18" fill="none" stroke="var(--corpo)" stroke-width="18"/>
      <path d="M181 126q-12 10 0 20q-12 10 0 20q-12 10 0 20" fill="none" stroke="var(--detalhe)" stroke-width="4"/>
      <rect x="52" y="68" width="104" height="168" rx="8" fill="var(--corpo)"/>
      <path d="${camadas(92, 216)}" stroke="var(--white)" stroke-opacity=".1" stroke-width="2"/>
      <rect x="47" y="64" width="114" height="20" rx="8" fill="var(--detalhe)"/>
      <rect x="47" y="220" width="114" height="20" rx="8" fill="var(--detalhe)"/>
      <path d="M70 152q34-36 68 0q-34 36-68 0z" fill="var(--detalhe)"/>
      <ellipse cx="104" cy="152" rx="7" ry="17" fill="var(--void)"/>`,
    garra: () => `
      ${lata(20, 212)}
      <rect x="62" y="60" width="84" height="30" fill="var(--detalhe)"/>
      <g fill="var(--corpo)" stroke="var(--ash)" stroke-width="1.5" stroke-linejoin="round">
        <path d="M66 100Q30 118 32 168Q34 210 70 234L108 238L102 212Q68 204 62 172Q58 140 80 122Z"/>
        <path d="M52 112Q76 84 130 100L134 118Q92 108 64 134Z"/>
        <path d="M38 148Q68 124 138 138L140 158Q92 146 52 174Z"/>
        <path d="M40 188Q72 164 132 178L132 198Q94 188 64 212Z"/>
        <path d="M150 136Q188 160 178 196Q168 232 122 240L96 238L106 214Q148 212 154 188Q158 170 140 154Z"/>
        <path d="M52 254L64 228Q104 212 146 228L160 254Z"/>
      </g>
      <path d="M130 100Q156 104 160 134Q148 118 134 118ZM138 138Q164 144 166 174Q154 158 140 158ZM132 178Q157 184 158 213Q147 198 132 198ZM150 136Q132 124 114 132Q122 112 144 118Q158 124 162 144Z" fill="var(--detalhe)" stroke="var(--void)" stroke-width="2" stroke-linejoin="round"/>`,
    tatica: () => `
      ${lata(20, 76)}
      <path d="M150 90h32l12 22v88l-18 22h-26" fill="none" stroke="var(--corpo)" stroke-width="16" stroke-linejoin="bevel"/>
      <path d="M56 66h96l8 16v142l-12 16H60l-12-16V82z" fill="var(--corpo)"/>
      <path d="${camadas(86, 222)}" stroke="var(--white)" stroke-opacity=".1" stroke-width="2"/>
      <path d="M66 100h16v104l-8 8-8-8zM96 100h16v104l-8 8-8-8zM126 100h16v104l-8 8-8-8z" fill="var(--detalhe)"/>
      <g fill="var(--bone)">
        <circle cx="62" cy="80" r="4"/><circle cx="146" cy="80" r="4"/>
        <circle cx="62" cy="228" r="4"/><circle cx="146" cy="228" r="4"/>
      </g>`,
  };

  const desenho = (tipo) =>
    `<svg viewBox="0 0 220 260" role="img" aria-label="Desenho de caneca com uma lata">
      ${DESENHOS[tipo]()}
    </svg>`;

  function pintar(elemento, parte, id) {
    elemento.style.setProperty(`--${parte}`, corPorId(id).valor);
  }

  const MODELOS = [
    { id: 'classica', nome: 'Clássica' },
    { id: 'garra', nome: 'Garra' },
    { id: 'tatica', nome: 'Tática' },
  ];

  function montar(arte) {
    pintar(arte, 'corpo', arte.dataset.corpo);
    pintar(arte, 'detalhe', arte.dataset.detalhe);
    arte.innerHTML = desenho(arte.dataset.desenho);
  }
  document.querySelectorAll('.conheca-arte').forEach(montar);

  const form = document.getElementById('form-cores');
  const previa = document.getElementById('previa-cores');
  const combinacao = document.getElementById('combinacao');

  const opcoesModelo = form.querySelector('[data-opcoes=modelo]');
  opcoesModelo.innerHTML = MODELOS.map(
    (m) => `<label><input type="radio" name="modelo" value="${m.id}" ${m.id === previa.dataset.desenho ? 'checked' : ''}><span>${m.nome}</span></label>`,
  ).join('');

  for (const parte of ['corpo', 'detalhe']) {
    form.querySelector(`[data-opcoes=${parte}]`).innerHTML = CORES.map(
      (cor) => `<input type="radio" name="${parte}" value="${cor.id}" style="--amostra: ${cor.valor}"
        aria-label="${cor.nome}" title="${cor.nome}" ${cor.id === previa.dataset[parte] ? 'checked' : ''}>`,
    ).join('');
  }

  function atualizar() {
    const dados = new FormData(form);
    const modelo = dados.get('modelo');
    previa.dataset.desenho = modelo;
    previa.dataset.corpo = dados.get('corpo');
    previa.dataset.detalhe = dados.get('detalhe');
    montar(previa);
    combinacao.textContent =
      `${MODELOS.find((m) => m.id === modelo).nome} · ${corPorId(previa.dataset.corpo).nome} com detalhes em ${corPorId(previa.dataset.detalhe).nome}`;
  }
  form.addEventListener('change', atualizar);
  form.addEventListener('submit', (e) => e.preventDefault());
  atualizar();
})();
