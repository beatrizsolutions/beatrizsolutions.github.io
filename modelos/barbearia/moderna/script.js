// Aviso de demonstração: explica o que cada botão faria no site real
const aviso = document.getElementById('aviso');
const avisoTexto = document.getElementById('aviso-texto');
function abrirAviso(msg) {
  avisoTexto.textContent = msg;
  if (typeof aviso.showModal === 'function') aviso.showModal();
  else alert(msg);
}
document.getElementById('aviso-fechar').addEventListener('click', () => aviso.close());
aviso.addEventListener('click', (e) => { if (e.target === aviso) aviso.close(); });
document.querySelectorAll('[data-demo]').forEach((el) => {
  el.addEventListener('click', (e) => { e.preventDefault(); abrirAviso(el.dataset.demo); });
});

// Agendamento
const form = document.getElementById('form-agenda');
const diasEl = document.getElementById('dias');
const horasEl = document.getElementById('horas');
const passos = document.querySelectorAll('.passos li');
const estado = { dia: null, hora: null };
const fmtSemana = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
const fmtDia = new Intl.DateTimeFormat('pt-BR', { day: 'numeric' });
const fmtData = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtReal = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const semana = (d) => fmtSemana.format(d).replace('.', '');

// Próximos 5 dias de atendimento (terça a sábado)
const dias = [];
const cursor = new Date();
cursor.setHours(0, 0, 0, 0);
while (dias.length < 5) {
  if (cursor.getDay() >= 2) dias.push(new Date(cursor));
  cursor.setDate(cursor.getDate() + 1);
}

function horariosDoDia(data) {
  const fim = data.getDay() === 6 ? 17 : 19;
  const lista = [];
  for (let h = 9; h <= fim; h++) lista.push(`${String(h).padStart(2, '0')}:00`);
  // Ocupados de exemplo, variando por dia
  const semente = data.getDate();
  return lista.map((hora, i) => ({ hora, livre: (i + semente) % 4 !== 0 }));
}

function criarOpcao(classe, html, rotulo, aoEscolher) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = classe;
  b.setAttribute('aria-pressed', 'false');
  b.setAttribute('aria-label', rotulo);
  b.innerHTML = html;
  b.addEventListener('click', () => {
    b.parentElement.querySelectorAll('[aria-pressed]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', 'true');
    aoEscolher();
  });
  return b;
}

function montarHoras() {
  horasEl.innerHTML = '';
  if (!estado.dia) {
    horasEl.innerHTML = '<p class="horas__vazio">Escolha um dia para ver os horários.</p>';
    return;
  }
  const agora = new Date();
  horariosDoDia(estado.dia).forEach(({ hora, livre }) => {
    const [h] = hora.split(':').map(Number);
    const passou = estado.dia.toDateString() === agora.toDateString() && h <= agora.getHours();
    const b = criarOpcao('hora', hora, `${hora}${livre && !passou ? '' : ', ocupado'}`, () => { estado.hora = hora; atualizar(); });
    if (!livre || passou) b.disabled = true;
    horasEl.appendChild(b);
  });
}

dias.forEach((d) => {
  const rotulo = fmtData.format(d);
  diasEl.appendChild(criarOpcao('dia', `<small>${semana(d)}</small><b>${fmtDia.format(d)}</b>`, rotulo, () => {
    estado.dia = d;
    estado.hora = null;
    montarHoras();
    atualizar();
  }));
});
montarHoras();

function atualizar() {
  const servico = form.querySelector('input[name="servico"]:checked');
  const barbeiro = form.querySelector('input[name="barbeiro"]:checked');
  document.getElementById('r-servico').textContent = servico ? `${servico.dataset.nome} (${servico.dataset.min} min)` : 'Escolha um serviço';
  document.getElementById('r-barbeiro').textContent = barbeiro ? barbeiro.value : 'Escolha um barbeiro';
  document.getElementById('r-quando').textContent = estado.dia
    ? `${fmtData.format(estado.dia)}${estado.hora ? ` às ${estado.hora}` : ', escolha o horário'}`
    : 'Escolha dia e hora';
  document.getElementById('r-total').textContent = fmtReal.format(servico ? Number(servico.dataset.preco) : 0);

  const feitos = { servico: !!servico, barbeiro: !!barbeiro, data: !!(estado.dia && estado.hora) };
  const tudo = feitos.servico && feitos.barbeiro && feitos.data;
  let ativoMarcado = false;
  passos.forEach((p) => {
    const chave = p.dataset.passo;
    const feito = chave === 'confirmar' ? false : feitos[chave];
    p.classList.toggle('is-feito', feito);
    const ativo = !feito && !ativoMarcado;
    p.classList.toggle('is-ativo', ativo);
    if (ativo) ativoMarcado = true;
  });
  if (tudo) document.getElementById('r-erro').hidden = true;
  return tudo;
}

form.addEventListener('change', atualizar);
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!atualizar()) {
    document.getElementById('r-erro').hidden = false;
    const pendente = !form.querySelector('input[name="servico"]:checked') ? 'campo-servico'
      : !form.querySelector('input[name="barbeiro"]:checked') ? 'campo-barbeiro' : 'campo-data';
    document.getElementById(pendente).focus();
    return;
  }
  const s = document.getElementById('r-servico').textContent;
  const b = document.getElementById('r-barbeiro').textContent;
  const q = document.getElementById('r-quando').textContent;
  abrirAviso(`No site real, este botão reservaria ${s} com ${b}, ${q}, e enviaria a confirmação pelo WhatsApp.`);
});

// Botão do serviço em destaque já deixa o combo marcado
document.querySelectorAll('[data-servico]').forEach((el) => {
  el.addEventListener('click', () => {
    const input = form.querySelector(`input[name="servico"][value="${el.dataset.servico}"]`);
    if (input) { input.checked = true; atualizar(); }
  });
});

// Revelar seções ao entrar na tela
const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const alvos = document.querySelectorAll('.servico, .agenda__painel, .pessoa, .g, .aval, .mapa, .contato__info');
if (!reduzir && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-visivel'); io.unobserve(en.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  alvos.forEach((el, i) => { el.classList.add('revelar'); el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });
}
