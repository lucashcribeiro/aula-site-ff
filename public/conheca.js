const form = document.getElementById('form-cores');
const foto = document.querySelector('.produto-arte img');
const campos = form.elements;
document.getElementById('paletas').innerHTML =
  seletor('corpo', 'Cor principal', 'preto') + seletor('detalhe', 'Detalhes', 'toxic');

function combinar() {
  const modelo = campos.modelo.value;
  const corpo = campos.corpo.value;
  const detalhe = campos.detalhe.value;
  document.getElementById('cor-corpo').textContent = '· ' + corPorId(corpo).nome;
  document.getElementById('cor-detalhe').textContent = '· ' + corPorId(detalhe).nome;
  const query = new URLSearchParams({ modelo, corpo, detalhe });
  document.getElementById('escolher').href = '/modelos.html?' + query;
  simularCores(modelo, corpo, detalhe);
}
form.onchange = (e) => {
  if (e.target === campos.modelo) {
    tela.hidden = true;
    foto.src = '/img/' + campos.modelo.value + '.webp';
  }
  combinar();
};
foto.onload = combinar;
combinar();
