/* ===== CONFIGURAÇÃO ===== */
const PIXEL_ID = '';               // cole aqui o ID do Meta Pixel; vazio = pixel desligado
const WHATSAPP = '5585986244440';  // Sheyla
const VALOR = 297;                 // valor da assessoria por solicitante
/* ======================== */

if (PIXEL_ID) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', PIXEL_ID); fbq('track', 'PageView');
}
const track = (ev, d = {}) => window.fbq && fbq('track', ev, { content_name: 'Visto americano de turismo', ...d });
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* origem do anúncio (UTMs da URL), enviada junto na mensagem do passaporte */
const qs = new URLSearchParams(location.search);
const origem = ['utm_source', 'utm_campaign', 'utm_content'].map(k => (qs.get(k) || '').replace(/\s+/g, ' ').trim().slice(0, 60)).filter(Boolean).join(' / ');
const waLink = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;

/* ---------- passaporte ---------- */
const FAIXAS = [['ate13', 'Até 13 anos'], ['14a17', '14 a 17 anos'], ['18a79', '18 a 79 anos'], ['80mais', '80 anos ou mais']];
const S = { tipo: '', motivo: '', nome: '', idades: { ate13: 0, '14a17': 0, '18a79': 0, '80mais': 0 } };
let passo = 1, iniciou = false;
const total = () => Object.values(S.idades).reduce((a, b) => a + b, 0);
const plural = n => n === 1 ? '1 viajante' : `${n} viajantes`;
const reais = n => 'R$ ' + n.toLocaleString('pt-BR');

const ink = (id, seed) => `<defs><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="3" seed="${seed + 3}"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 4.05"/><feComposite in="d" operator="in"/></filter></defs>`;
const carimbo = {
  tipo(v) {
    const [a, b] = v === 'Renovação' ? ['RENOVAÇÃO', 'DE VISTO'] : ['PRIMEIRO', 'VISTO'];
    return `<svg viewBox="0 0 300 150">${ink('i1', 2)}<g filter="url(#i1)" fill="none" stroke="#861414" stroke-width="6"><rect x="5" y="5" width="290" height="140" rx="22"/><rect x="16" y="16" width="268" height="118" rx="13" stroke-width="2"/><g fill="#861414" stroke="none"><text x="150" y="73" font-size="36">${a}</text><text x="150" y="117" font-size="33">${b}</text></g></g></svg>`;
  },
  motivo(v) {
    const t = v === 'Viagem a lazer' ? 'LAZER' : v.toUpperCase();
    return `<svg viewBox="0 0 240 170">${ink('i2', 9)}<g filter="url(#i2)" fill="none" stroke="#0f2852" stroke-width="5"><ellipse cx="120" cy="85" rx="115" ry="80"/><ellipse cx="120" cy="85" rx="103" ry="69" stroke-width="2"/><g fill="#0f2852" stroke="none"><text x="120" y="55" font-size="17">MOTIVO</text><text x="120" y="100" font-size="${t.length > 7 ? 27 : 34}">${t}</text><path d="M96 124l48-9-3 6-17 6-9 11h-6l4-10-12 1z"/></g></g></svg>`;
  },
  qtd(n) {
    return `<svg viewBox="0 0 200 200">${ink('i3', 15)}<g filter="url(#i3)" fill="none" stroke="#861414" stroke-width="5"><circle cx="100" cy="100" r="95"/><circle cx="100" cy="100" r="82" stroke-width="2" stroke-dasharray="7 5"/><g fill="#861414" stroke="none"><text x="100" y="${n > 9 ? 112 : 114}" font-size="${n > 9 ? 66 : 80}">${n}</text><text x="100" y="145" font-size="18">${n === 1 ? 'VIAJANTE' : 'VIAJANTES'}</text></g></g></svg>`;
  }
};
const stage = $('.stage'), wrap = $('.book-wrap');
function carimbar(sel, svg, atraso) {
  const el = $(sel); el.innerHTML = svg; el.classList.remove('on'); void el.offsetWidth;
  el.style.setProperty('--dl', atraso + 's'); el.classList.add('on');
  setTimeout(() => { wrap.classList.remove('thud'); void wrap.offsetWidth; wrap.classList.add('thud'); }, atraso * 1000);
}
function escrever() {
  $('#d-nome').textContent = S.nome || 'Seu nome';
  $('#d-tipo').textContent = S.tipo; $('#d-motivo').textContent = S.motivo;
  $('#d-qtd').textContent = total() ? plural(total()) : '';
  const nm = (S.nome || 'VIAJANTE').normalize('NFD').replace(/[^a-z ]/gi, '').trim().toUpperCase().replace(/ +/g, '<');
  $('#mrz').textContent = `CALIOPE<<${nm}`.padEnd(24, '<').slice(0, 24) + '\n' + 'VISTO<TURISMO<<EUA'.padEnd(24, '<');
}
function ir(n, foco = true) {
  passo = n;
  $$('.q').forEach(q => q.hidden = +q.dataset.q !== n);
  $('#back').hidden = n === 1; $('#pcount').textContent = `Pergunta ${n} de 4`; $('#pbar').style.transform = `scaleX(${n / 4})`;
  if (n === 4) {
    const nota = $('#note'); nota.hidden = S.motivo === 'Viagem a lazer';
    nota.textContent = `${S.motivo} costuma pedir uma categoria de visto diferente da de turismo. A Sheyla orienta você antes de começar.`;
  }
  if (foco) $(`.q[data-q="${n}"] h2`).focus({ preventScroll: true });
}
function escolher(k, v) {
  if (!iniciou) { iniciou = true; track('InitiateCheckout'); }
  S[k] = v; $$(`[data-k="${k}"]`).forEach(b => b.classList.toggle('sel', b.dataset.v === v));
  const fechado = !stage.classList.contains('open'); stage.classList.add('open'); escrever();
  carimbar(k === 'tipo' ? '#st1' : '#st2', carimbo[k](v), fechado ? .95 : .05);
  contar(); ir(k === 'tipo' ? 2 : 3); mensagem();
}
$$('[data-k]').forEach(b => b.addEventListener('click', () => escolher(b.dataset.k, b.dataset.v)));
$('#back').addEventListener('click', () => ir(passo - 1));

$('#ages').innerHTML = FAIXAS.map(([k, t]) => `<div class="age"><span id="l-${k}">${t}</span><div role="group" aria-labelledby="l-${k}"><button type="button" data-a="${k}" data-d="-1" aria-label="Menos um, ${t}" disabled>-</button><output id="o-${k}">0</output><button type="button" data-a="${k}" data-d="1" aria-label="Mais um, ${t}">+</button></div></div>`).join('');
function contar() {
  const n = total();
  FAIXAS.forEach(([k]) => { $('#o-' + k).textContent = S.idades[k]; $(`[data-a="${k}"][data-d="-1"]`).disabled = !S.idades[k]; });
  $('#go4').disabled = !n;
  const s = $('#sum');
  if (!n) s.textContent = 'Toque em + para somar cada pessoa.';
  else if (S.motivo === 'Viagem a lazer') s.innerHTML = `${plural(n)}: assessoria por <b>${reais(n * VALOR)}</b>, em até 3x sem juros. Taxas consulares à parte.`;
  else s.textContent = `${plural(n)}. A Sheyla confirma o valor para o seu motivo de viagem.`;
}
$('#ages').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.idades[b.dataset.a] = Math.max(0, Math.min(20, S.idades[b.dataset.a] + +b.dataset.d)); contar(); escrever(); mensagem();
});
$('#go4').addEventListener('click', () => { carimbar('#st3', carimbo.qtd(total()), .05); ir(4); mensagem(); });

function mensagem() {
  const id = FAIXAS.filter(([k]) => S.idades[k]).map(([k, t]) => `${S.idades[k]} (${t.toLowerCase()})`).join(', ');
  const l = [`Olá, Sheyla!${S.nome ? ` Meu nome é ${S.nome}.` : ''} Quero assessoria para o visto americano.`, ''];
  if (S.tipo) l.push(`Processo: ${S.tipo}`);
  if (S.motivo) l.push(`Motivo da viagem: ${S.motivo}`);
  if (total()) l.push(`Pessoas: ${total()}`, `Idades: ${id}`);
  if (origem) l.push('', `Origem: ${origem}`);
  $('#enviar').href = waLink(l.join('\n').trim());
}
$('#nome').addEventListener('input', e => { S.nome = e.target.value.trim(); escrever(); mensagem(); });
$('#quiz').addEventListener('submit', e => { e.preventDefault(); if (passo === 4) $('#enviar').click(); });
$('#enviar').addEventListener('click', () => track('Lead', S.motivo === 'Viagem a lazer' ? { value: total() * VALOR, currency: 'BRL' } : {}));
$$('[data-wa]').forEach(a => { a.href = waLink('Olá, Sheyla! Quero assessoria para o visto americano de turismo.'); a.addEventListener('click', () => track('Contact')); });
$$('[data-start]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); $('#inicio').scrollIntoView();
  if (a.dataset.start) setTimeout(() => escolher('tipo', a.dataset.start), calm ? 0 : 600);
}));
escrever(); contar(); mensagem();

/* ---------- painel de embarque ---------- */
const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';
const linhas = $$('.board li').map(li => {
  const h = li.querySelector('h3'), w = li.dataset.w.padEnd(11, ' ');
  h.setAttribute('aria-label', h.textContent); h.textContent = '';
  return [...w].map(c => { const f = document.createElement('span'), s = document.createElement('span'); f.className = 'f'; f.setAttribute('aria-hidden', 'true'); s.textContent = c; f.append(s); h.append(f); return { f, s, c }; });
});
function girar() {
  linhas.forEach((cs, r) => cs.forEach((o, i) => {
    let n = 5 + i + r * 3; const id = setInterval(() => {
      o.s.textContent = n-- > 0 ? AB[Math.random() * AB.length | 0] : o.c;
      o.f.classList.remove('t'); void o.f.offsetWidth; o.f.classList.add('t');
      if (n < 0) { o.s.textContent = o.c; clearInterval(id); }
    }, 75);
  }));
}
const vistoUma = (sel, fn, th) => { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); fn(); } }), { threshold: th }); o.observe($(sel)); };
if (!calm) vistoUma('#board', girar, .35);
vistoUma('#valor', () => track('ViewContent', { value: VALOR, currency: 'BRL' }), .4);
new IntersectionObserver(es => es.forEach(e => $('.float').classList.toggle('off', e.isIntersecting)), { threshold: .15 }).observe($('#quiz'));
