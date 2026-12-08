document.documentElement.classList.add('js');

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

// Revelação ao rolar (IntersectionObserver, sem ouvir o scroll)
const revela = document.querySelectorAll('.revela');
revela.forEach((el) => {
  const irmaos = [...el.parentElement.children].filter((c) => c.classList.contains('revela'));
  el.style.setProperty('--i', irmaos.indexOf(el));
});
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('visivel'); io.unobserve(en.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  revela.forEach((el) => io.observe(el));
} else {
  revela.forEach((el) => el.classList.add('visivel'));
}

// Formulário de orçamento: validação simples, nada é enviado
const form = document.getElementById('form-orcamento');
const regras = [
  { campo: 'f-nome', erro: 'e-nome', ok: (v) => v.trim().length >= 2 },
  { campo: 'f-whats', erro: 'e-whats', ok: (v) => v.replace(/\D/g, '').length >= 10 },
  { campo: 'f-ideia', erro: 'e-ideia', ok: (v) => v.trim().length >= 5 },
];
function checar(r) {
  const input = document.getElementById(r.campo);
  const erro = document.getElementById(r.erro);
  const valido = r.ok(input.value);
  input.setAttribute('aria-invalid', valido ? 'false' : 'true');
  erro.hidden = valido;
  const ids = (input.getAttribute('aria-describedby') || '').split(' ').filter((id) => id && id !== r.erro);
  if (!valido) ids.push(r.erro);
  if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
  else input.removeAttribute('aria-describedby');
  return valido;
}
regras.forEach((r) => {
  document.getElementById(r.campo).addEventListener('blur', (e) => { if (e.target.value) checar(r); });
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const resultados = regras.map(checar);
  const primeiroErro = regras.find((r, i) => !resultados[i]);
  if (primeiroErro) { document.getElementById(primeiroErro.campo).focus(); return; }
  abrirAviso('No site real, seu pedido de orçamento seria enviado ao estúdio e a resposta chegaria pelo WhatsApp. Neste modelo, nenhum dado é coletado ou enviado.');
  form.reset();
  regras.forEach((r) => document.getElementById(r.campo).setAttribute('aria-invalid', 'false'));
});

document.getElementById('ano').textContent = new Date().getFullYear();
