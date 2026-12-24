const root = document.documentElement;
const header = document.querySelector('header');
const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
const mobile = matchMedia('(max-width: 900px)');
nav.querySelectorAll('a').forEach((a, i) => a.style.setProperty('--i', i));

const toggle = (open) => {
  nav.classList.toggle('aberto', open);
  root.classList.toggle('travado', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  document.querySelectorAll('main, footer').forEach((el) => (el.inert = open));
  if (open) header.classList.remove('oculto');
};
const aberto = () => nav.classList.contains('aberto');
menu.addEventListener('click', () => toggle(!aberto()));
nav.addEventListener('click', (e) => e.target.closest('a') && toggle(false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && aberto()) { toggle(false); menu.focus(); }
});
mobile.addEventListener('change', () => toggle(false));

// Cabeçalho: some ao descer, volta ao subir (com margem contra oscilações)
let anchor = 0;
addEventListener('scroll', () => {
  const y = Math.max(scrollY, 0);
  if (aberto()) return;
  const hidden = header.classList.contains('oculto');
  if (y < 90) header.classList.remove('oculto');
  else if (!hidden && y - anchor > 14) header.classList.add('oculto');
  else if (hidden && anchor - y > 40) header.classList.remove('oculto');
  else if (hidden ? y < anchor : y > anchor) return;
  anchor = y;
}, { passive: true });
header.addEventListener('focusin', () => header.classList.remove('oculto'));

// Soluções: categoria e foto trocam juntas
const tabs = document.querySelectorAll('.tabs button');
const fotos = document.querySelectorAll('.quadro img');
tabs.forEach((tab, i) => tab.addEventListener('click', () => {
  tabs.forEach((t) => t.setAttribute('aria-pressed', t === tab));
  fotos.forEach((f, j) => f.classList.toggle('ativa', i === j));
  document.querySelector('.palco p').textContent = tab.dataset.desc;
  if (mobile.matches) document.querySelector('.palco').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}));

// Ampliação das fotos
const dialog = document.querySelector('dialog');
const big = dialog.querySelector('img');
document.querySelectorAll('figure button').forEach((button) => button.addEventListener('click', () => {
  const img = button.querySelector('img');
  big.src = img.getAttribute('src');
  big.alt = img.alt;
  dialog.showModal();
}));
dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());
document.querySelector('#ano').textContent = new Date().getFullYear();

// UX: entradas, paralaxe do símbolo e filtros
const io = new IntersectionObserver((list) => list.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
}), { threshold: 0.12 });
document.querySelectorAll('.entra').forEach((el) => io.observe(el));

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  addEventListener('scroll', () => requestAnimationFrame(() => {
    document.querySelectorAll('.marca').forEach((el) => {
      el.style.setProperty('--y', `${el.getBoundingClientRect().top * -0.07}px`);
    });
  }), { passive: true });
}

const buttons = document.querySelectorAll('.filtros button');
const filtrar = (area) => {
  buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.area === area));
  document.querySelectorAll('.area').forEach((s) => {
    s.hidden = area !== 'todos' && s.id !== area;
    if (!s.hidden) s.querySelectorAll('.entra').forEach((el) => el.classList.add('visto'));
  });
};
buttons.forEach((b) => b.addEventListener('click', () => filtrar(b.dataset.area)));
if (buttons.length && document.getElementById(location.hash.slice(1))) filtrar(location.hash.slice(1));
