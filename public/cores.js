function seletor(parte, titulo, marcada) {
  const radios = CORES.map(
    (cor) =>
      `<input type="radio" name="${parte}" value="${cor.id}" style="--amostra:${cor.valor}"
      aria-label="${cor.nome}" title="${cor.nome}" ${cor.id === marcada ? 'checked' : ''}>`,
  ).join('');
  return `<fieldset><legend>${titulo} <span id="cor-${parte}"></span></legend><div class="cores">${radios}</div></fieldset>`;
}

const CORES = [
  { id: 'preto', nome: 'Preto', valor: 'var(--steel)' },
  { id: 'toxic', nome: 'Verde tóxico', valor: 'var(--toxic)' },
  { id: 'ember', nome: 'Vermelho brasa', valor: 'var(--ember)' },
  { id: 'volt', nome: 'Amarelo', valor: 'var(--volt)' },
  { id: 'ice', nome: 'Azul gelo', valor: 'var(--ice)' },
  { id: 'bone', nome: 'Osso', valor: 'var(--bone)' },
];
const corPorId = (id) => CORES.find((c) => c.id === id);

// Prévia interativa. As máscaras permitem trocar o filamento sem tingir a lata.
// Coordenadas relativas a uma imagem de 400 × 400, na orientação dos renders.
const tela = document.createElement('canvas');
tela.width = tela.height = 800;
tela.hidden = true;
tela.setAttribute('aria-hidden', 'true');
document.querySelector('.produto-arte').append(tela);
const limites = {
  classica: 'M0 0H153V60Q154 78 214 92Q284 110 293 91V0H400V345L180 359L0 342Z',
  garra:
    'M0 0H157L152 73L169 78Q227 127 292 92V0H400V351L130 359L0 315Z M135 106L121 140L153 182L113 167L104 208L142 256L98 238L97 273L145 270L186 308Q224 297 234 259L250 182Q245 119 201 112L199 130L157 109Z',
  tatica:
    'M0 0H157L151 60Q161 77 216 90Q284 106 295 87V0H400V344L160 359L0 330Z M149 127L237 147L198 289L111 265Z',
};
function rgb(id) {
  const corHex = getComputedStyle(document.documentElement).getPropertyValue(
    '--' + (id === 'preto' ? 'steel' : id),
  );
  return corHex
    .trim()
    .slice(1)
    .match(/../g)
    .map((valor) => parseInt(valor, 16));
}
function simularCores(tipo, corpo, detalhe, img = document.querySelector('.produto-arte img'), alvo = tela) {
  const ctx = alvo.getContext('2d', { willReadFrequently: true });
  const tamanho = alvo.width;
  const padrao = tipo === 'tatica' ? ['ember', 'preto'] : ['preto', 'toxic'];
  alvo.hidden = !ctx || !img.complete || !img.naturalWidth || (corpo === padrao[0] && detalhe === padrao[1]);
  if (alvo.hidden) return;
  const a = rgb(corpo),
    b = rgb(detalhe);
  ctx.clearRect(0, 0, tamanho, tamanho);
  ctx.save();
  ctx.scale(tamanho / 400, tamanho / 400);
  ctx.clip(new Path2D(limites[tipo]), 'evenodd');
  ctx.drawImage(img, 0, 0, 400, 400);
  ctx.restore();
  const pixels = ctx.getImageData(0, 0, tamanho, tamanho);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const r = data[i],
      g = data[i + 1],
      blue = data[i + 2];
    const acento = tipo === 'tatica' ? r - g > 42 : g - blue > 45;
    const principal = tipo === 'tatica' ? acento : !acento;
    const cor = principal ? a : b;
    if ((principal ? corpo : detalhe) === padrao[principal ? 0 : 1] || (!acento && r > 185)) continue;
    const luz = acento ? Math.max(r, g) / 240 : Math.pow((r + g + blue) / 132, 0.62);
    for (let c = 0; c < 3; c++) {
      data[i + c] = cor[c] * Math.min(1, luz) + Math.max(0, luz - 1) * 88;
    }
  }
  ctx.putImageData(pixels, 0, 0);
}
