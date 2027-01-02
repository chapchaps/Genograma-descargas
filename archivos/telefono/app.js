'use strict';
// Página del modo teléfono. Los datos llegan enteros de la PC (/api/datos) y no se guardan en el teléfono. Los cambios se mandan con api().
// Todo texto del árbol entra con textContent (función h): nunca como HTML.
const $ = s => document.querySelector(s), main = $('#main'), ver = $('#ver');
let D = null, P = new Map(), F = new Map(), etag = '', limpiar = null, lmap = null;
const guardado = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches, px = e => e + 'px';
const pos = {}, est = {pq: '', pf: 'todas', po: 'carga', fq: '', bq: '', rs: 'todo', arbol: 0, cerca: 0};

function h(tag, at, ...kids) {
  const e = document.createElement(tag);
  for (const k in at || {}) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), at[k]);
    else if (k === 'cls') e.className = at[k];
    else if (at[k] === true) e.setAttribute(k, '');
    else if (at[k] != null && at[k] !== false) e.setAttribute(k, at[k]);
  }
  for (const c of kids.flat(9)) if (c != null && c !== false && c !== '') e.append(c);
  return e;
}
const DIB = {
  per: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c2.200.8 3.500 2.700 3.500 5.500',
  arb: 'M9 3h6v5H9zM2.500 16h6v5h-6zM15.500 16h6v5h-6zM12 8v4M5.500 16v-4h13v4',
  fot: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M16 9h.01', rec: 'M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h8',
  vid: 'M3 5h18v14H3zM10 9l5 3-5 3z', map: 'M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12M12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5',
  tag: 'M3 12V4h8l10 10-8 8zM7.500 8h.01', sub: 'M12 16V4M7 9l5-5 5 5M4 20h16', per2: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7',
  edi: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', ojo: 'M2.500 12s3.500-6 9.500-6 9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6M12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5', cap: 'M8 8h12v12H8zM16 8V4H4v12h4',
  alb: 'M3 8h13v13H3zM7 8V4h14v13h-5M3 17l4-4 3 3 2-2 4 4', cor: 'M7 2v15h15M2 7h15v15', lin: 'M6 3v18M4 7h4M4 13h4M4 19h4M12 7h9M12 13h6M12 19h8', num: 'M3 20h18M6 20v-7M12 20V5M18 20v-10', izq: 'M4 10h10a6 6 0 0 1 0 12h-3M4 10l5-5M4 10l5 5', der: 'M20 10H10a6 6 0 0 0 0 12h3M20 10l-5-5M20 10l-5 5',
  lup: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13M15.500 15.500L21 21', bas: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6', dor: 'M4 5h16v14H4zM8 10h8M8 14h5', par: 'M7 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M17 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M7 14v5h10v-5',
  mas: 'M12 5v14M5 12h14', men: 'M5 12h14', tod: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'};
function ic(n) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', DIB[n]); s.append(p);
  return s;
}
const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const img = (c, i, t, v) => `/i/${c}/${i}/${t}?v=${v}`;
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
// Historial propio: nunca se navega a un «#...» de verdad (en iPhone eso movía toda la pantalla y a veces la dejaba en blanco)
const INI = '#/personas', camino = []; let aca = location.hash || INI, paso = history.state?.n || 0, pend = 0, volviendo = false;
camino[paso] = aca; history.replaceState({n: paso}, '', aca);
function ir(u) {
  const d = '#' + u; if (d === aca && !V) return;
  camino.length = ++paso;  // desde el visor: ocupa su lugar en el historial
  camino[paso] = aca = d; history[V ? 'replaceState' : 'pushState']({n: paso}, '', d); dibujar();
}
function atras() {  // muestra la anterior ya mismo y después acomoda el historial del navegador
  volviendo = true;
  if (paso && camino[paso - 1]) {
    aca = camino[--paso]; camino.length = paso + 1; pend++; history.back(); dibujar();
    setTimeout(() => { pend = 0; if (!V && location.hash !== aca) history.replaceState({n: paso}, '', aca); }, 700);
  } else { const r = ruta()[0]; aca = camino[paso] = '#/' + (MADRE[r] || 'personas'); history.replaceState({n: paso}, '', aca); dibujar(); }
  volviendo = false;
}
addEventListener('popstate', e => {
  if (callado) { callado = false; return; }
  document.querySelector('body>.tapa')?.click();  // un menú abierto se cierra
  if (E) { if (!E.atras()) history.pushState({n: paso, visor: 1}, '', aca); return; }  // «atrás» con una ficha abierta: cierra solo la ficha
  if (pend && --pend) return;
  const d = location.hash || INI; if (V) cerrarVisor();
  if (e.state?.visor) return history.back();  // «adelante» hacia un visor ya cerrado
  paso = e.state?.n || 0; camino.length = paso + 1; camino[paso] = d;
  if (d !== aca) { aca = d; volviendo = true; dibujar(); volviendo = false; }
});
let E = null, callado = false, avT, sinRed = false;
const hayRed = () => { if (sinRed) { sinRed = false; aviso(''); } };  // no borrar otros avisos
function aviso(t, bot, fn) { const a = $('#aviso'); a.replaceChildren(...[t, bot && h('button', {onclick: () => { aviso(''); fn(); }}, bot), t && h('button', {cls: 'cie', 'aria-label': 'Cerrar este aviso', onclick: () => aviso('')}, '✕')].filter(Boolean)); a.hidden = !t; clearTimeout(avT); if (t) avT = setTimeout(() => { a.hidden = true; }, 5000); }

// Pantalla de carga, como la de la PC: se va cuando ya hay algo para mostrar
const t0 = performance.now();
function carga(f, t) { const c = $('#carga'); if (!c) return; c.querySelector('u').style.width = f * 100 + '%'; if (t) c.querySelector('span').textContent = t; }
function fuera() {
  const c = $('#carga'); if (!c || c.dataset.va) return; c.dataset.va = 1; carga(1);
  setTimeout(() => { if (quieto()) return c.remove(); c.animate([{opacity: 1}, {opacity: 0}], {duration: 320, easing: 'ease-in-out', fill: 'forwards'}); setTimeout(() => c.remove(), 320); }, Math.max(180, 800 - (performance.now() - t0)));  // que no sea un parpadeo
}

// ---- datos ----
async function traer(primera) {
  try { return await traer_(primera); } finally { if (primera) fuera(); }
}
async function traer_(primera) {
  let r;
  try { r = await fetch('/api/datos', {headers: etag ? {'If-None-Match': etag} : {}, cache: 'no-store'}); }
  catch (e) { return sinPC('No se pudo llegar a la PC.'); }
  if (r.status === 401) { D = null; etag = ''; fueraEditor(); cerrarVisor(); return entrar(); }
  if (r.status === 304) return hayRed();
  if (!r.ok) { const j = await r.json().catch(() => ({})); return sinPC(j.error || 'La PC no contestó.'); }
  carga(.6, 'Leyendo personas, fotos y recuerdos...'); const nuevo = await r.json();
  etag = r.headers.get('ETag') || '';
  D = nuevo; P = new Map(D.personas.map(p => [p.i, p])); F = new Map(D.fotos.map(f => [f.i, f]));
  for (const p of D.personas) p.k = norm(`${p.n} ${p.ap || ''}`);
  for (const f of D.fotos) f.k = norm([f.d, f.f, f.l, f.t, f.c, ...(f.q || []).map(q => P.get(q[0])?.n)].join(' '));
  hayRed(); carga(.9, 'Preparando las pantallas...');
  dibujar(!primera); V && V.datos();
}
function sinPC(t) {
  sinRed = true; if (D) return aviso(t + ' Se muestra lo último que se cargó.');
  marco('Genograma', false); $('#nav').hidden = true;
  main.className = '';
  main.replaceChildren(h('div', {cls: 'vac'}, h('p', {}, t), h('p', {cls: 'gr'}, 'Fijate que la PC esté prendida, con Genograma abierto en un árbol, y que Tailscale esté conectado en este teléfono.'),
    h('button', {cls: 'bt', onclick: () => traer(true)}, 'Probar de nuevo')));
}
function entrar(err) {
  marco('Genograma', false); $('#nav').hidden = true; main.className = '';
  const inp = h('input', {cls: 'cod', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 9, 'aria-label': 'Código', placeholder: '0000 0000'});
  const e = h('p', {cls: 'err', role: 'alert'}, err);
  const mandar = async () => {
    try {
      const r = await fetch('/api/entrar', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({codigo: inp.value, ipad: esIpad})});
      const j = await r.json();
      if (r.ok) { inp.blur(); return traer(true); }
      e.textContent = j.error; inp.select();
    } catch (x) { e.textContent = 'No se pudo llegar a la PC.'; }
  };
  inp.addEventListener('keydown', k => { if (k.key === 'Enter') mandar(); });
  const suelto = navigator.standalone === false && (/iPhone/.test(navigator.userAgent) || esIpad);
  main.replaceChildren(h('div', {cls: 'ent'}, h('img', {src: '/arte/icono', alt: ''}), h('h2', {}, 'Vincular este dispositivo'),
    suelto && h('p', {cls: 'hoja'}, 'Antes de escribir el código, tocá Compartir → «Agregar a pantalla de inicio» y abrí Genograma desde ese ícono. Si no, después te va a pedir otro código.'),
    h('p', {style: 'margin-top:10px'}, 'Escribí el código que aparece en la PC, en Opciones → Modo teléfono.'), inp, e, h('button', {cls: 'bt', onclick: mandar}, 'Vincular')));
}

// ---- marco ----
const TABS = [['personas', 'per', 'Personas'], ['arbol', 'arb', 'Árbol'], ['fotos', 'fot', 'Fotos'], ['recuerdos', 'rec', 'Recuerdos'], ['videos', 'vid', 'Videos'], ['mapa', 'map', 'Mapa']];
const MADRE = {persona: 'personas', album: 'fotos', libro: 'recuerdos', video: 'videos', linea: 'personas', estadisticas: 'personas', parentesco: 'personas', fechas: 'personas', buscar: 'personas'};
function marco(t, volver, ...der) {
  $('#top').replaceChildren(...[volver && h('button', {onclick: atras}, '‹ Volver'), h('h1', {}, t), ...der].filter(Boolean));
}
function nav(act) {
  const n = $('#nav'); n.hidden = false;
  if (!n.firstChild) n.append(h('div', {cls: 'lem', 'aria-hidden': 'true'}, h('b'), h('i', {}, 'Genograma')), h('div', {cls: 'cinta'}), ...TABS.map(([r, i, t]) => {  // riel de cuero, como el de la PC
    const d = h('span', {cls: 'ri'}), u = '/arte/' + r, im = new Image();
    im.onload = () => { d.classList.add('ma'); d.style.webkitMaskImage = d.style.maskImage = `url(${u})`; }; im.onerror = () => d.append(ic(i)); im.src = u;
    return h('button', {'data-r': r, onclick: () => { if (ruta()[0] === r && !ruta()[1]) main.scrollTo({top: 0, behavior: 'smooth'}); else ir('/' + r); }}, d, t);
  }));
  n.querySelector('.lem b').textContent = D.nombre; n.style.setProperty('--n', Math.max(0, TABS.findIndex(t => t[0] === act)));  // la cinta viaja hasta la elegida
  for (const b of n.querySelectorAll('button')) { const on = b.dataset.r === act; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
}
const esIpad = /iPad/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;  // el iPad se presenta como Mac
// Tamaños: los decide la pantalla (app.css tiene los mismos límites). En una tablet la lista de personas queda al lado de la tarjeta
const tablet = matchMedia('(min-width:740px) and (min-height:501px)');
tablet.addEventListener('change', () => { if (!D || V || E) return; const p = ruta()[0]; dibujar(p === 'arbol' || p === 'mapa' || p === 'video'); });
let ladoD = null, ladoL = null;
function lado(r) {
  const si = tablet.matches && /^(personas?|linea)?$/.test(r); let l = $('#lado'); $('#medio').classList.toggle('con', si);
  if (!si) return; if (!l) { l = h('aside', {id: 'lado', 'aria-label': 'Personas'}); $('#medio').prepend(l); ladoL = listaPersonas(l, true); } else if (ladoD !== D) ladoL();
  ladoD = D;
}
const marcaLado = id => { est.sel = id; for (const b of document.querySelectorAll('#lado .per')) b.classList.toggle('on', +b.dataset.i === id);
  const b = $('#lado .per.on'), l = b?.parentElement; if (b) { const x = b.getBoundingClientRect(), y = l.getBoundingClientRect(); if (x.top < y.top || x.bottom > y.bottom) l.scrollTop += x.top - y.top - y.height / 3; } };
const ruta = () => aca.replace(/^#\/?/, '').split('/');
let antes = null;
function dibujar(igual) {
  if (!D) return;
  const act = aca, visor = !!V, r0 = antes !== aca; lado(ruta()[0]);
  if (antes && !igual) pos[antes] = main.scrollTop;
  const dib = !igual && r0 && !quieto() && antes?.startsWith('#/arbol') && main.querySelector('canvas');
  if (visor && !igual) cerrarVisor();
  if (igual && main.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
  const [r, id] = ruta(), n = +id || 0, de = volviendo && antes && antes.match(/^#\/persona\/(\d+)/);
  if (r === 'arbol' && de) est.irA = +de[1];  // de la tarjeta se vuelve al árbol con esa persona en el centro
  const y = igual ? main.scrollTop : pos[act] || 0;
  if (igual && (r === 'arbol' || r === 'mapa' || r === 'video')) return;  // no mover lo que se está mirando
  if (limpiar) { limpiar(!!dib); limpiar = null; }
  main.className = '';
  if (dib) { const q = h('div', {cls: 'queda'}, dib); $('#medio').append(q); q.animate([{opacity: 1}, {opacity: 0}], {duration: 280, easing: 'ease-in-out', fill: 'forwards'}); setTimeout(() => { q.remove(); dib.width = dib.height = 0; }, 290); }  // el árbol se desvanece sobre lo nuevo
  ({arbol: vArbol, fotos: vFotos, album: vAlbum, recuerdos: vRecuerdos, libro: vLibro, videos: vVideos, video: vVideo, mapa: vMapa, persona: vPersona, linea: vLinea, estadisticas: vNumeros, parentesco: vParentesco, fechas: vFechas, buscar: vBuscar}[r] || vPersonas)(n);
  if (!igual && !dib && antes && antes !== act && !quieto()) $('#velo').animate([{opacity: .85}, {opacity: 0}], {duration: 190, easing: 'ease-out'});  // el velo, no la pantalla: animar lo que se desplaza parpadea en iPhone
  nav(MADRE[r] || r || 'personas');
  main.scrollTop = y; antes = act;
}
const falta = () => { marco('Genograma', true); main.replaceChildren(h('p', {cls: 'vac'}, 'Esto ya no está en el árbol.')); };

// ---- piezas ----
const inic = p => p.n.split(/\s+/).map(x => x.replace(/[^\p{L}]/gu, '')).filter(Boolean).map(x => x[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toUpperCase() || '?';
const av = (p, g) => p.a ? h('img', {cls: 'av' + (g ? ' g' : ''), src: img('a', p.i, 's', p.a), alt: '', loading: 'lazy'}) : h('div', {cls: 'av' + (g ? ' g' : ''), 'aria-hidden': 'true'}, inic(p));
const filaP = (p, nota) => h('button', {cls: 'per', 'data-i': p.i, 'data-m': 'p' + p.i, onclick: () => ir('/persona/' + p.i)}, av(p), h('div', {}, h('b', {}, p.n), h('div', {cls: 'gr'}, [p.ap, p.y, nota].filter(Boolean).join(' · '))));
const caja = (id, nota) => { const p = P.get(id); return p && h('button', {cls: 'cj', 'data-m': 'p' + id, onclick: () => ir('/persona/' + id)}, p.n, h('small', {}, [p.y, nota].filter(Boolean).join(' · '))); };
const grupo = (t, cs) => { cs = cs.filter(Boolean); return cs.length ? [h('h2', {}, t), h('div', {cls: 'dos'}, cs)] : []; };
const pares = ps => { ps = ps.filter(x => x[1]); return ps.length ? h('dl', {}, ps.map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])) : null; };
const texto = (t, x) => x ? [h('h2', {}, t), h('div', {cls: 'hoja'}, x)] : [];
const mini = (f, lista, rot) => h('button', {cls: 'ft', 'data-m': 'f' + f.i, 'aria-label': rot || f.d || 'Foto', onclick: () => abrirVisor(lista, lista.findIndex(x => x.f === f.i))},
  h('img', {src: img('p', f.i, 's', f.v), loading: 'lazy', decoding: 'async', alt: ''}), rot && h('span', {}, rot));
// Galería de a tandas: agrega más al acercarse al final
function galeria(fs, rot, raiz = main) {
  const g = h('div', {cls: 'gal'}), fin = h('div', {style: 'height:1px'}), lista = fs.map(f => ({f: f.i}));
  let n = 0;
  const mas = () => { g.append(...fs.slice(n, n + 60).map(f => mini(f, lista, rot && rot(f)))); n += 60; if (n >= fs.length) { ob.disconnect(); fin.remove(); } };
  const ob = new IntersectionObserver(e => { if (e[0].isIntersecting) mas(); }, {root: raiz, rootMargin: '900px'});
  mas();
  const falta_ = (pos[aca] || 0) / 110 * Math.max(3, Math.ceil(raiz.clientWidth / 110));  // al volver, lo suficiente para quedar en el mismo lugar
  while (n < fs.length && n < falta_ + 30) mas();
  if (n < fs.length) ob.observe(fin);
  return [g, n < fs.length && fin];
}
const libre = f => !f.o;
const porFecha = (a, b) => (a.z || 99999999) - (b.z || 99999999) || a.i - b.i;

// ---- personas ----
function vPersonas() {
  marco(D.nombre, false, lupa(), puede() && h('button', {cls: 'mas', onclick: () => edPersona(0), 'aria-label': 'Nueva persona'}, ic('mas')), h('button', {onclick: menu, 'aria-label': 'Más opciones'}, '•••'));
  if (!tablet.matches) return void listaPersonas(main);
  const i = [...vistos, D.cur, D.personas[0]?.i].find(x => P.has(x)); if (i) vPersona(i, true); else main.replaceChildren(h('p', {cls: 'vac'}, 'Todavía no hay personas en este árbol.'));
}
function listaPersonas(donde, alLado) {
  const lista = h('div', {cls: 'lisp'}), q = h('input', {type: 'search', placeholder: alLado ? 'Buscar persona' : 'Buscar por nombre o apodo', value: est.pq, 'aria-label': 'Buscar personas', autocomplete: 'off'});
  const pinta = () => {
    est.pq = q.value;
    const ws = norm(q.value).split(/\s+/).filter(Boolean), ps = D.personas.filter(p => ws.every(w => p.k.includes(w)));
    const ar = !ws.length && ps.filter(p => p.ar), rec = !alLado && !ws.length && vistos.map(i => P.get(i)).filter(Boolean).slice(0, 5);
    lista.replaceChildren(...[rec && rec.length ? [h('h2', {}, 'Vistos hace poco'), rec.map(p => filaP(p))] : [], ar && ar.length ? [h('h2', {}, 'Acceso rápido'), ar.map(p => filaP(p))] : [],
      h('h2', {}, ws.length ? plural(ps.length, 'persona', 'personas') : `Todas las personas (${ps.length})`), ps.map(p => filaP(p))].flat(9)); if (alLado) marcaLado(est.sel);
  };
  q.addEventListener('input', pinta);
  donde.replaceChildren(q, lista); pinta(); return pinta;
}
const vistos = [];
const lupa = () => h('button', {cls: 'mas', 'aria-label': 'Buscar en todo', onclick: () => { ir('/buscar'); main.querySelector('input')?.focus(); }}, ic('lup'));
function menu() {
  cerrarVisor();
  main.replaceChildren(...[h('button', {cls: 'acc', onclick: () => { ir('/buscar'); main.querySelector('input')?.focus(); }}, ic('lup'), 'Buscar en todo'), puede5() && h('button', {cls: 'acc', onclick: () => ir('/fechas')}, ic('num'), 'Próximos cumpleaños y aniversarios'), puede5() && h('button', {cls: 'acc', onclick: () => ir('/parentesco')}, ic('par'), 'Ver parentesco'), h('h2', {}, 'Este árbol'), pares([['Personas', D.personas.length], ['Fotos', D.fotos.filter(f => f.r !== 1 && !f.o).length], ['Libros', D.libros.length], ['Videos', D.videos.length], ['Genograma', 'v' + D.version]]),
    puede() && [h('h2', {}, 'Cambios'), h('p', {cls: 'gr'}, D.des ? `Último cambio: ${D.des[1]}` : 'Acá podés deshacer el último cambio hecho desde el teléfono. Los hechos en la PC se deshacen allá.'),
      D.des && h('button', {cls: 'bt s', onclick: async () => { if (await deshacer(D.des[0])) menu(); }}, 'Deshacer')],
    puede4() && h('button', {cls: 'bt', onclick: () => ir('/estadisticas')}, 'Estadísticas'), h('button', {cls: 'bt s', onclick: () => dibujar()}, 'Volver'),
    h('button', {cls: 'bt s', onclick: async () => {
      if (!confirm('¿Desvincular este dispositivo? Para volver a entrar vas a necesitar otro código.')) return;
      await fetch('/api/salir', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: '{}'}).catch(() => 0); location.reload();
    }}, 'Desvincular este dispositivo')].flat(9).filter(Boolean));
  main.scrollTop = 0;
}
function vPersona(id, madre) {
  const p = P.get(id);
  if (!p) return falta();
  marcaLado(id);
  const k = vistos.indexOf(id); if (k >= 0) vistos.splice(k, 1); vistos.unshift(id); vistos.length = Math.min(vistos.length, 20);
  const delArbol = (camino[paso - 1] || '').startsWith('#/arbol');  // «Volver» ya lleva a esta persona en el árbol
  marco(tablet.matches ? 'Personas' : '', !madre, !delArbol && h('button', {onclick: () => { est.irA = id; est.arbol = 0; ir('/arbol'); }}, 'Ver en el árbol'), puede() && h('button', {onclick: () => edPersona(id)}, 'Editar'),
    tablet.matches && lupa(), tablet.matches && puede() && h('button', {cls: 'mas', onclick: () => edPersona(0), 'aria-label': 'Nueva persona'}, ic('mas')), tablet.matches && h('button', {onclick: menu, 'aria-label': 'Más opciones'}, '•••'));
  const mias = D.fotos.filter(f => libre(f) && (f.q || []).some(q => q[0] === id)).sort(porFecha);
  const fs = mias.filter(f => f.r !== 1), ds = mias.filter(f => f.r === 1), en = i => F.get(i)?.q?.some(q => q[0] === id);
  const ls = D.libros.filter(b => b.q.includes(id) || b.h.some(x => en(x[1]))), vs = D.videos.filter(v => v.q.some(q => q[0] === id));
  const dato = (a, b) => [a, b].filter(Boolean).join(' · ');
  const perfil = () => { const l = fs.some(f => f.i === p.af) ? fs : [F.get(p.af)]; abrirVisor(l.map(f => ({f: f.i})), l.findIndex(f => f.i === p.af)); };  // la foto entera, con las demás al lado
  main.replaceChildren(...[h('div', {cls: 'cab'}, F.has(p.af) ? h('button', {cls: 'avb', 'aria-label': 'Ver la foto de perfil', onclick: perfil}, av(p, 1)) : av(p, 1), h('div', {}, h('h3', {}, p.n), p.ap && h('div', {}, p.ap), h('div', {cls: 'gr'}, p.y))),
    pares([['Nacimiento', dato(p.nf, p.nl)], ['Fallecimiento', dato(p.mf, p.ml) || (p.m ? 'Sin datos' : '')], ['Edad', p.ed]]),
    puede() && h('button', {cls: 'acc an', onclick: () => pariente(p)}, ic('mas'), 'Agregar pariente'), puedeF() && h('button', {cls: 'acc', onclick: () => eligeFotos('photo', 0, [id])}, ic('sub'), 'Subir fotos suyas'), puede4() && h('button', {cls: 'acc', onclick: () => ir('/linea/' + id)}, ic('lin'), 'Línea de tiempo'),
    puede5() && h('button', {cls: 'acc', onclick: () => ir('/parentesco/' + id)}, ic('par'), 'Ver parentesco'),
    grupo('Padres', [p.pa, p.ma].map(i => caja(i))), grupo((p.pj || []).length > 1 ? 'Parejas' : 'Pareja', (p.pj || []).map(x => caja(x[0], x[1]))),
    grupo('Hijos', (p.hi || []).map(i => caja(i))), grupo('Hermanos', (p.hm || []).map(i => caja(i))), grupo('Amigos', (p.am || []).map(x => caja(x[0], x[1]))),
    texto('Biografía', p.bi), texto('Notas', p.no),
    fs.length ? [h('h2', {}, `Fotos (${fs.length})`), galeria(fs)] : [], ds.length ? [h('h2', {}, `Documentos y recuerdos (${ds.length})`), galeria(ds, f => f.d)] : [],
    ls.length ? [h('h2', {}, 'Libros'), gLibros(ls)] : [], vs.length ? [h('h2', {}, 'Videos'), gVideos(vs)] : []].flat(9).filter(Boolean));
}

// ---- fotos, álbumes, recuerdos, libros y videos ----
const chips = (ops, act, fn) => h('div', {cls: 'ch'}, ops.map(([v, t]) => h('button', {cls: v === act ? 'on' : '', 'aria-pressed': String(v === act), onclick: () => fn(v)}, t)));
function buscador(k, hint, pinta) {
  const q = h('input', {type: 'search', placeholder: hint, value: est[k], 'aria-label': hint, autocomplete: 'off'}); let t;
  q.addEventListener('input', () => { est[k] = q.value; clearTimeout(t); t = setTimeout(pinta, 180); });
  return q;
}
const filtra = (fs, q) => { const ws = norm(q).split(/\s+/).filter(Boolean); return fs.filter(f => ws.every(w => f.k.includes(w))); };
function vFotos() {
  marco('Fotos', false, puedeF() && h('button', {cls: 'mas', 'aria-label': 'Subir fotos', onclick: () => eligeFotos('photo')}, ic('sub')));
  const g = h('div'), enAl = new Set(D.albumes.flatMap(a => a.f));
  const pinta = () => {
    let fs = D.fotos.filter(f => libre(f) && f.r !== 1);
    if (est.pf === 'albumes') {
      const as = D.albumes.filter(a => norm(a.n).includes(norm(est.fq)));
      return g.replaceChildren(puede4() ? h('button', {cls: 'acc', style: 'margin:2px 0 14px', onclick: nuevoAlbum}, ic('mas'), 'Álbum nuevo') : '', as.length ? h('div', {cls: 'gal an'}, as.map(a => { const f = a.f.map(i => F.get(i)).find(Boolean);
        return h('button', {cls: 'ft', 'data-m': 'a' + a.i, onclick: () => ir('/album/' + a.i)}, f && h('img', {src: img('p', f.i, 's', f.v), loading: 'lazy', alt: ''}), h('span', {}, `${a.n} (${a.f.length})`)); })) : h('p', {cls: 'vac'}, 'No hay álbumes.'));
    }
    if (est.pf === 'clas') fs = fs.filter(f => f.q || enAl.has(f.i));
    if (est.pf === 'sin') fs = fs.filter(f => !f.q && !enAl.has(f.i));
    fs = filtra(fs, est.fq).sort(est.po === 'fecha' ? porFecha : (a, b) => b.i - a.i);
    g.replaceChildren(...[h('p', {cls: 'gr', style: 'margin-bottom:8px'}, plural(fs.length, 'foto', 'fotos')), fs.length ? galeria(fs) : h('p', {cls: 'vac'}, 'No hay fotos para mostrar.')].flat(9).filter(Boolean));
  };
  const filas = h('div'), botones = () => filas.replaceChildren(chips([['todas', 'Todas'], ['clas', 'Clasificadas'], ['sin', 'Sin clasificar'], ['albumes', 'Álbumes']], est.pf, v => { est.pf = v; botones(); pinta(); }),
    est.pf === 'albumes' ? '' : chips([['carga', 'Últimas cargadas'], ['fecha', 'Por fecha']], est.po, v => { est.po = v; botones(); pinta(); }));
  main.replaceChildren(h('div', {cls: 'fila'}, buscador('fq', 'Buscar por persona, lugar o texto', pinta)), filas, g); botones(); pinta();
}
function vAlbum(id) {
  const a = D.albumes.find(x => x.i === id); if (!a) return falta();
  const fs = a.f.map(i => F.get(i)).filter(Boolean).sort(porFecha);
  marco(a.n, true, puede4() && h('button', {onclick: () => edAlbum(a)}, 'Editar')); main.replaceChildren(...[h('p', {cls: 'gr', style: 'margin-bottom:8px'}, plural(fs.length, 'foto', 'fotos')), fs.length ? galeria(fs) : h('p', {cls: 'vac'}, 'Este álbum está vacío.')].flat(9).filter(Boolean));
}
const gLibros = ls => h('div', {cls: 'gal an'}, ls.map(b => h('button', {cls: 'ft', 'data-m': 'l' + b.i, onclick: () => ir('/libro/' + b.i)}, h('img', {src: img('c', b.i, 's', b.v), loading: 'lazy', alt: ''}), h('span', {}, `📖 ${b.n}`))));
const gVideos = vs => h('div', {cls: 'gal an'}, vs.map(v => h('button', {cls: 'ft', 'data-m': 'v' + v.i, onclick: () => ir('/video/' + v.i)}, h('img', {src: img('v', v.i, 's', v.v), loading: 'lazy', alt: ''}), h('span', {}, `▶ ${v.n}`))));
function vRecuerdos() {
  marco('Documentos y recuerdos', false, puedeF() && h('button', {cls: 'mas', 'aria-label': 'Subir recuerdos', onclick: () => eligeFotos('doc', +est.rs || 0)}, ic('sub')));  // a la sección que se está viendo
  const g = h('div'), filas = h('div');
  const pinta = () => {
    const s = est.rs, sec = x => s === 'todo' || (s === 'no' ? !x.s : x.s === s);
    const ds = filtra(D.fotos.filter(f => libre(f) && f.r === 1 && sec(f)), est.fq).sort(porFecha);
    const ls = D.libros.filter(b => sec(b) && norm(`${b.n} ${b.d} ${b.l} ${b.f}`).includes(norm(est.fq)));
    g.replaceChildren(...[ls.length ? [h('h2', {}, 'Libros'), gLibros(ls)] : [], ds.length ? [h('h2', {}, plural(ds.length, 'recuerdo', 'recuerdos')), galeria(ds, f => f.d)] : [],
      !ls.length && !ds.length ? h('p', {cls: 'vac'}, 'No hay nada para mostrar.') : ''].flat(9).filter(Boolean));
  };
  const botones = () => filas.replaceChildren(chips([['todo', 'Todos'], ...D.secciones.map(s => [s.i, `${s.c} ${s.n}`]), ['no', 'No clasificados']], est.rs, v => { est.rs = v; botones(); pinta(); }));
  main.replaceChildren(h('div', {cls: 'fila'}, buscador('fq', 'Buscar por persona, lugar o texto', pinta)), filas, g); botones(); pinta();
}
const gente = ids => h('div', {cls: 'ch env gen'}, [...new Set(ids)].map(i => P.get(i)).filter(Boolean).map(p => h('button', {'data-m': 'p' + p.i, onclick: () => ir('/persona/' + p.i)}, av(p), p.n)));  // personas: pastilla con su cara
const accion = (i, t, fn, at) => h('button', {cls: 'acc', onclick: fn, ...at}, ic(i), t);  // acciones: recuadro con ícono
function vLibro(id) {
  const b = D.libros.find(x => x.i === id); if (!b) return falta();
  marco(b.n, true, puede() && h('button', {onclick: () => edDatos('l', id)}, 'Editar'));
  const lista = b.h.map(([t, f]) => ({f, t})), hs = b.h.filter(x => F.has(x[1]));
  main.replaceChildren(...[pares([['Fecha', b.f], ['Lugar', b.l]]), b.q.length ? gente(b.q) : null, lista.length ? h('button', {cls: 'bt', onclick: () => abrirVisor(lista, 0, true)}, 'Leer') : null,
    texto('Descripción', b.d), texto('Transcripción', b.t), texto('Contexto histórico', b.c), h('h2', {}, plural(hs.length, 'hoja', 'hojas')),
    h('div', {cls: 'gal'}, hs.map(([t, f], i) => h('button', {cls: 'ft', 'data-m': 'f' + f, onclick: () => abrirVisor(lista, lista.findIndex(x => x.f === f && x.t === t), true)}, h('img', {src: img('p', f, 's', F.get(f).v), loading: 'lazy', alt: ''}), h('span', {}, t))))].flat(9).filter(Boolean));
}
function vVideos() { marco('Videos', false, puede5() && h('button', {cls: 'mas', 'aria-label': 'Agregar video', onclick: nuevoVideo}, ic('mas'))); main.replaceChildren(D.videos.length ? gVideos(D.videos) : h('p', {cls: 'vac'}, 'No hay videos.')); }
const hora = s => { s = Math.floor(s); const m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'), H = Math.floor(s / 3600); return H ? `${H}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
let vidAct = null;  // el video abierto: tras un cambio se rehacen sus datos sin volver a cargar el reproductor
const otraVez = () => { if (V || ruta()[0] !== 'video') return; const id = +ruta()[1]; vidAct && vidAct.id === id && D.videos.some(x => x.i === id) && main.contains(vidAct.el) ? vidAct.pinta() : dibujar(); };
function vVideo(id) {
  let v = D.videos.find(x => x.i === id); if (!v) return falta();
  const marcable = () => puede5() && (v.p === 'youtube' || v.p === 'vimeo'), cuerpo = h('div');
  let fr = v.e && h('iframe', {allow: 'fullscreen; encrypted-media; picture-in-picture', allowfullscreen: true, title: v.n, referrerpolicy: 'strict-origin-when-cross-origin'});
  const en = (t, ya) => { const s = Math.floor(t), viejo = fr; if (fr.src) fr = fr.cloneNode(); fr.src = v.p === 'youtube' ? `${v.e}&enablejsapi=1&start=${s}${ya ? '&autoplay=1' : ''}` : v.p === 'vimeo' ? `${v.e}#t=${s}s` : v.e; if (fr !== viejo) viejo.replaceWith(fr); };
  if (fr) en(v.ini);
  // El segundo por el que va: YouTube lo manda solo después de un «listening»; a Vimeo se le pregunta. Sin respuesta, 0
  const momento = () => new Promise(ok => {
    const w = fr.contentWindow, yt = v.p === 'youtube', fin = x => { removeEventListener('message', oye); clearTimeout(tm); ok(x); }, tm = setTimeout(() => fin(0), 900);
    const oye = e => { if (e.source !== w || !/^https:\/\/(www\.youtube\.com|player\.vimeo\.com)$/.test(e.origin)) return; let m = e.data; try { if (typeof m === 'string') m = JSON.parse(m); } catch (x) { return; } const s = yt ? m?.info?.currentTime : m?.method === 'getCurrentTime' ? m.value : null; if (typeof s === 'number') fin(s); };
    addEventListener('message', oye); w.postMessage(yt ? '{"event":"listening","id":1,"channel":"widget"}' : '{"method":"getCurrentTime"}', yt ? 'https://www.youtube.com' : 'https://player.vimeo.com');
  });
  const marcar = async q => {  // q: la etiqueta que se corrige; sin ella, una nueva
    const t = q ? q[1] : Math.floor(await momento()); let p = q ? q[0] : 0;
    const r = await conHoja(async () => { if (!p) p = await elige('¿Quién aparece?', new Set(), {rec: D.rec}); return p && hojaMarca(quien(p), t, q ? q[2] : '', async () => { const x = await elige('¿Quién aparece?', new Set([p])); if (x) p = x; return quien(p); }); });
    if (r) await hace('marca', {v: id, i: q ? q[3] : 0, p, t: r.t === Math.floor(t) ? t : r.t, nota: r.nota, quitar: false}, `${quien(p)}: etiqueta guardada.`);
  };
  const ops = async q => { const x = await opciones(`${quien(q[0])} · ${hora(q[1])}`, [[1, 'Cambiar la persona, el momento o la nota'], [2, 'Quitar la etiqueta']]); if (x === 1) await marcar(q);
    if (x === 2 && confirm(`¿Quitar la etiqueta de ${quien(q[0])} en ${hora(q[1])}?`)) await hace('marca', {v: id, i: q[3], p: q[0], t: q[1], nota: '', quitar: true}, 'Etiqueta quitada.'); };
  main.replaceChildren(fr || h('img', {src: img('v', v.i, 's', v.v), alt: '', style: 'width:100%;border-radius:8px'}), cuerpo);
  const pinta = () => { v = D.videos.find(x => x.i === id); marco(v.n, true, puede() && h('button', {onclick: () => edDatos('v', id)}, 'Editar')); cuerpo.replaceChildren(...[marcable() && accion('tag', 'Marcar quién aparece', () => marcar(null)), h('a', {cls: 'bt s', href: v.u, target: '_blank', rel: 'noopener noreferrer'}, 'Abrir en su página'),
    pares([['Fecha', v.f], ['Lugar', v.l]]), v.q.length ? [h('h2', {}, 'Quiénes aparecen'), v.q.filter(q => P.has(q[0])).map(([p, t, n, k], j) => h('div', {cls: 'per'}, av(P.get(p)),
      h('button', {style: 'flex:1', 'data-m': 'p' + p, onclick: () => ir('/persona/' + p)}, h('b', {}, P.get(p).n), h('div', {cls: 'gr'}, n)),
      fr && v.p !== 'facebook' ? h('button', {cls: 'cj', onclick: () => { en(t, true); main.scrollTop = 0; }}, '▶ ' + hora(t)) : h('span', {cls: 'gr'}, hora(t)), marcable() && k && h('button', {cls: 'pts', 'aria-label': 'Opciones de la etiqueta de ' + quien(p), onclick: () => ops([p, t, n, k])}, '•••')))] : [],
    texto('Descripción', v.d), texto('Transcripción', v.t), texto('Contexto histórico', v.c)].flat(9).filter(Boolean)); };
  vidAct = {id, el: cuerpo, pinta}; pinta();
}
const aSegundos = s => { const m = s.trim().match(/^(?:(?:(\d+):)?(\d{1,3}):)?(\d{1,5})$/); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + +m[3] : null; };
const hojaMarca = (n, t, nota, otra) => encima((s, ya) => {
  const a = campo('Momento (minutos:segundos)', hora(t), {ej: '1:25'}), b = campo('Qué hace o qué pasa', nota, {ej: 'Opcional'}), q = h('b', {}, n); a.nombra(); b.nombra();
  const va = () => { const x = aSegundos(a.val()); if (x == null || x >= 360000) { aviso('Escribí el momento así: 1:25'); return a.i.focus(); } ya({t: x, nota: b.val()}); };
  const cambia = async () => { const at = E && E.sub; q.textContent = await otra(); if (E) E.sub = at; };
  s.append(h('div', {cls: 'cabl'}, h('b', {}, 'Quién aparece'), h('button', {onclick: () => ya(null)}, 'Cancelar')), h('div', {cls: 'cue'}, h('div', {cls: 'vin'}, h('button', {type: 'button', onclick: cambia}, q, h('div', {cls: 'gr'}, 'Tocá para cambiar'))), a.el, b.el, h('button', {cls: 'bt', onclick: va}, 'Guardar')));
});
async function nuevoVideo() {
  const r = await conHoja(() => encima((s, ya) => {
    const u = campo('Link del video', '', {ej: 'https://...'}), t = campo('Título (opcional)', ''), va = () => { if (!u.val()) return u.i.focus(); ya({url: u.val(), titulo: t.val()}); }; u.nombra(); t.nombra(); u.i.inputMode = 'url'; u.i.autocapitalize = 'off'; u.i.maxLength = 2000; t.i.maxLength = 500;
    s.append(h('div', {cls: 'cabl'}, h('b', {}, 'Agregar video'), h('button', {onclick: () => ya(null)}, 'Cancelar')), h('div', {cls: 'cue'}, h('p', {cls: 'gr'}, 'Pegá el link de YouTube, Vimeo, Facebook u otra página. En YouTube y Vimeo, el título se completa solo.'), u.el, t.el, h('button', {cls: 'bt', onclick: va}, 'Agregar')));
  })); if (!r) return;
  const op = clave(); let j = null; for (let n = 0; !j; n++) try { j = await api('video', {...r, op}); } catch (e) { if (n || !/llegar|ocupad/.test(e.message)) return aviso(e.message); }
  await traer(); ir('/video/' + j.i); if (j.ya) return aviso('Ese video ya estaba cargado.'); aviso('Video agregado.', 'Deshacer', async () => { if (await deshacer(op)) atras(); });
  setTimeout(async () => { await traer(); otraVez(); }, 5000);  // el título y la miniatura los busca la PC
}

// ---- dedos: arrastrar, pellizcar, doble toque, toque largo. v = {x, y, z}: pantalla = punto * z + (x, y) ----
function dedos(el, v, op) {
  const ps = new Map(); let ini = null, mov = 0, ult = 0, tu = null, vx = 0, vy = 0, tv = 0, cuadro = 0, largo = 0;
  const val = x => typeof x === 'function' ? x() : x;
  const pt = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const zoom = (cx, cy, z) => { z = Math.max(val(op.min), Math.min(val(op.max), z)); v.x = cx - (cx - v.x) * z / v.z; v.y = cy - (cy - v.y) * z / v.z; v.z = z; op.cambio(); };
  const base = () => { const a = [...ps.values()]; ini = a.length > 1 ? {d: Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), c: [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2]} : null; };
  const pon = (id, p) => { ps.delete(id); ps.set(id, p); };  // el último que se movió queda al final
  // El teléfono a veces no avisa que un dedo se levantó: manda la cuenta de toques reales, no la propia
  const reales = e => { const n = [...e.touches].filter(t => el.contains(t.target)).length; if (n >= ps.size) return; while (ps.size > n) ps.delete(ps.keys().next().value); tu = [...ps.values()][0] || tu; mov = 99; vx = vy = 0; base(); };
  const baja = e => {
    cancelAnimationFrame(cuadro); clearTimeout(largo); if (e.isPrimary) ps.clear();  // el primer dedo: no puede haber otros apoyados
    try { el.setPointerCapture(e.pointerId); } catch (x) { /* ya se levantó */ }
    pon(e.pointerId, pt(e));
    if (ps.size === 1) { mov = 0; tu = pt(e); vx = vy = 0; op.empieza && op.empieza(); if (op.largo) { const p = tu; largo = setTimeout(() => { if (ps.size === 1 && mov < 7) { mov = 99; op.largo(p[0], p[1]); } }, 520); } }
    else { mov = 99; op.dos && op.dos(); }
    base();
  };
  const mueve = e => {
    if (!ps.has(e.pointerId)) return;
    const a = ps.get(e.pointerId), b = pt(e);
    if (ps.size === 1) {
      mov = Math.max(mov, Math.hypot(b[0] - tu[0], b[1] - tu[1])); if (mov < 7) return;
      clearTimeout(largo); pon(e.pointerId, b);
      const dx = b[0] - a[0], dy = b[1] - a[1], t = e.timeStamp, dt = Math.max(1, t - tv); vx = vx * .4 + dx / dt * .6; vy = vy * .4 + dy / dt * .6; tv = t;
      if (op.arrastra && op.arrastra(b[0] - tu[0], b[1] - tu[1])) return;
      v.x += dx; v.y += dy; op.cambio();
    } else {
      pon(e.pointerId, b); const o = ini; base(); if (!o || !ini) return;
      v.x += ini.c[0] - o.c[0]; v.y += ini.c[1] - o.c[1]; zoom(ini.c[0], ini.c[1], v.z * ini.d / Math.max(1, o.d));
    }
  };
  const sube = e => {
    clearTimeout(largo); if (!ps.delete(e.pointerId)) return; base(); if (ps.size) { tu = [...ps.values()][0]; vx = vy = 0; return; }
    const p = pt(e), t = e.timeStamp; if (t - tv > 90) vx = vy = 0;
    if (e.type !== 'pointerup') { op.suelta && op.suelta(0, 0, 0); return; }
    if (mov < 7) { op.suelta && op.suelta(0, 0, 0); if (t - ult < 300) { ult = 0; op.doble(p[0], p[1], zoom); } else { ult = t; op.toque && op.toque(p[0], p[1]); } return; }
    if (op.suelta && op.suelta(p[0] - tu[0], p[1] - tu[1], vx)) return;
    if (!quieto() && Math.hypot(vx, vy) > .15) { let ta = performance.now(); const sig = n => { const d = Math.min(40, n - ta); ta = n; const k = .94 ** (d / 16); vx *= k; vy *= k; v.x += vx * d; v.y += vy * d; op.cambio(); if (Math.hypot(vx, vy) > .03) cuadro = requestAnimationFrame(sig); }; cuadro = requestAnimationFrame(sig); }
  };
  const rueda = e => { e.preventDefault(); const p = pt(e); zoom(p[0], p[1], v.z * Math.exp(-e.deltaY / 400)); };
  el.addEventListener('pointerdown', baja); el.addEventListener('pointermove', mueve); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(k, sube);
  for (const k of ['touchstart', 'touchmove', 'touchend']) el.addEventListener(k, reales, {passive: true});
  el.addEventListener('wheel', rueda, {passive: false}); el.addEventListener('contextmenu', e => { if (!(op.nativo && e.target.tagName === 'IMG' && op.nativo())) e.preventDefault(); });
  return zoom;
}
let tocando = 0; for (const k of ['touchstart', 'touchend', 'touchcancel']) addEventListener(k, e => { tocando = e.touches.length; }, {capture: true, passive: true});
const sacaImg = v => { v.style.visibility = 'hidden'; const q = () => tocando ? setTimeout(q, 250) : v.remove(); q(); };  // si se saca la imagen que tiene un dedo encima, el teléfono deja de avisar cuándo se levanta

// ---- visor de fotos: una tira con la anterior, la actual y la siguiente, que sigue al dedo ----
let V = null;
const SEP = 18;
function abrirVisor(lista, i, libro, nuevas) {
  const f = lista[i] && lista[i].f; lista = lista.filter(x => F.has(x.f)); i = lista[i]?.f === f ? i : lista.findIndex(x => x.f === f);
  if (i < 0) return;
  history.pushState({n: paso, visor: 1}, '', aca); ver.hidden = false; ver.className = ''; V = armaVisor(lista, i, !!libro, nuevas && new Map());
  if (!quieto()) ver.animate([{opacity: 0}, {opacity: 1}], {duration: 180, easing: 'ease-out'});
}
function cerrarVisor() {
  if (!V) return; V.fin(); V = null; const fuera = () => { if (!V) { ver.hidden = true; ver.replaceChildren(); } };
  if (quieto()) return fuera(); ver.classList.add('sale'); ver.animate([{opacity: 1}, {opacity: 0}], {duration: 170, fill: 'forwards'}); setTimeout(() => { ver.getAnimations().forEach(a => a.cancel()); fuera(); }, 160);
}
// La imagen incrustada en la página: al compartir, el iPhone manda la foto; con una dirección común manda el link como texto
const incrusta = async u => { try { const r = await fetch(u); if (!r.ok) return u; const b = await r.blob(); return await new Promise((ok, no) => { const l = new FileReader(); l.onload = () => ok(l.result); l.onerror = no; l.readAsDataURL(b); }); } catch (e) { return u; } };
// Una foto en la tira. Va subiendo de calidad: miniatura, pantalla completa y, al agrandarla, el archivo en su tamaño real
function cuadro(f, cara, li) {
  const o = {f, cara, t: {x: 0, y: 0, z: 1}, niv: 0, real: 0, el: h('div', {cls: 'cu'}), marcas: []}, NIV = ['s', 'l', 'o']; let zs = 1, im = null, pide = 0, tz = 0;
  o.pone = () => {
    const W = li.clientWidth, H = li.clientHeight, t = o.t; if (!im || !im.naturalWidth || !W || !H) return;
    const k = Math.min(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, a = im.naturalHeight * k, x0 = (W - w) / 2, y0 = (H - a) / 2;
    const lim = (v, c0, n, T) => n * t.z <= T ? (T - n * t.z) / 2 - c0 * t.z : Math.min(-c0 * t.z, Math.max(T - (c0 + n) * t.z, v));  // sin dejar huecos
    t.x = lim(t.x, x0, w, W); t.y = lim(t.y, y0, a, H); o.real = im.naturalWidth / (w * (devicePixelRatio || 1));
    im.style.width = px(w * zs); im.style.height = px(a * zs); im.style.transform = `translate(${x0 * t.z + t.x}px,${y0 * t.z + t.y}px) scale(${t.z / zs})`;
    for (const [m, x, y] of o.marcas) { m.style.left = px((x0 + x * w) * t.z + t.x); m.style.top = px((y0 + y * a) * t.z + t.y); }
    const zj = Math.min(t.z, Math.max(1, o.real));  // pasado el tamaño real no se gana nitidez y sí se gasta memoria
    if (Math.abs(zj - zs) > .001) { clearTimeout(tz); tz = setTimeout(() => { zs = Math.min(t.z, Math.max(1, o.real)); o.pone(); }, 140); }  // al soltar, a su tamaño de verdad: así se ve nítida
    if (t.z > 1.15) o.carga(2);
  };
  const entra = (g, n) => { if (n < o.niv || o.listo > n) return; if (im) sacaImg(im); o.el.prepend(g); im = g; o.listo = n; o.pone(); o.vino(); o.cargando && o.cargando(false); };
  o.carga = n => {
    if (n <= pide && im) return; pide = Math.max(pide, n); const g = h('img', {alt: n ? f.d || 'Foto' : '', draggable: 'false'}), u = img(cara, f.i, NIV[n], f.v);
    if (n === 2 && o.cargando) o.cargando(true);
    (n ? incrusta(u) : Promise.resolve(u)).then(x => { g.src = x; return g.decode ? g.decode() : new Promise((ok, no) => { g.onload = ok; g.onerror = no; }); }).then(() => entra(g, n), () => { if (n === 2) { o.cargando && o.cargando(false); } });
  };
  o.llego = new Promise(ok => { o.vino = ok; }); o.img = () => im;
  o.caja = () => { const W = li.clientWidth, H = li.clientHeight; if (!im || !im.naturalWidth) return null; const k = Math.min(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, a = im.naturalHeight * k; return {x: (W - w) / 2, y: (H - a) / 2, w, h: a}; };
  o.listo = -1; o.carga(0); pide = 0; o.nitida = () => { if (pide < 1) o.carga(1); };
  o.nombres = si => { o.marcas.forEach(m => m[0].remove()); o.marcas = []; if (si && cara === 'p') for (const [p, x, y] of F.get(f.i)?.q || []) if (x != null && y != null && P.has(p)) { const m = h('i', {}, P.get(p).n); m.dataset.p = p; o.marcas.push([m, x, y]); o.el.append(m); } o.frente(o.sel); o.pone(); };
  // La etiqueta que se toca pasa adelante; si ya lo está y tapa a otra, pasa la de abajo. En un lugar sin etiquetas, ninguna
  o.frente = p => { o.sel = p; for (const [m] of o.marcas) { const si = m.dataset.p === String(p); m.classList.toggle('sel', si); if (si) o.el.append(m); } };
  o.tocaNombre = (X, Y) => {
    const r = li.getBoundingClientRect(), en = [...o.el.querySelectorAll('i')].filter(m => { const c = m.getBoundingClientRect(); return X >= c.left - r.left - 4 && X <= c.right - r.left + 4 && Y >= c.top - r.top - 6 && Y <= c.bottom - r.top + 6; });
    const otra = en.filter(m => !m.classList.contains('sel')); if (otra.length) o.frente((en.length > otra.length ? otra[0] : otra[otra.length - 1]).dataset.p); else if (!en.length) o.frente(null); return otra.length > 0;
  };
  return o;
}
// Panel que se sube y se baja con el dedo desde el asa: oculto, a media altura, en toda la pantalla o donde se lo deje
function panel(asa, cont, zona, clave, medio) {
  const caja = zona.parentElement, tot = () => zona.clientHeight + cont.clientHeight, alLado = () => getComputedStyle(caja).getPropertyValue('--lat').trim() === '1'; caja.classList.add('conp'); let fr = guardado(clave), d = null, tap = 0;
  if (typeof fr !== 'number' || !(fr >= 0 && fr <= 1)) fr = medio; let ult = fr || medio;
  const pon = (f, anim) => { fr = f; if (f) ult = f; cont.classList.toggle('mueve', !anim); cont.style.height = alLado() ? '0px' : px(Math.round(tot() * f)); cont.inert = !f; caja.classList.toggle('cer', !f); asa.setAttribute('aria-expanded', String(!!f)); };
  const deja = f => { pon(f, true); guardado(clave, f); }, alterna = () => deja(fr ? 0 : ult > .95 ? medio : ult);
  asa.addEventListener('pointerdown', e => { try { asa.setPointerCapture(e.pointerId); } catch (x) { /* ya se levantó */ } d = {lat: alLado(), x: e.clientX, y: e.clientY, h: cont.clientHeight, t: tot(), v: 0, yu: e.clientY, tu: e.timeStamp, m: 0}; });
  asa.addEventListener('pointermove', e => {
    if (!d) return; d.m = Math.max(d.m, Math.abs(d.lat ? e.clientX - d.x : e.clientY - d.y)); if (d.lat) return; if (d.m < 6) return;
    d.v = d.v * .4 + (d.yu - e.clientY) / Math.max(1, e.timeStamp - d.tu) * .6; d.yu = e.clientY; d.tu = e.timeStamp;
    cont.classList.add('mueve'); caja.classList.remove('cer'); cont.style.height = px(Math.max(0, Math.min(d.t, d.h + d.y - e.clientY)));
  });
  const sube = e => {
    if (!d) return; const o = d; d = null; tap = e.timeStamp;
    if (o.m < 6) { if (e.type === 'pointerup') alterna(); return; }
    if (o.lat) return deja(e.clientX > o.x ? 0 : ult);  // al costado: se abre o se cierra
    let f = cont.clientHeight / Math.max(1, o.t); if (e.timeStamp - o.tu > 90) o.v = 0;
    if (Math.abs(o.v) > .5) f = o.v > 0 ? [medio, 1].find(x => x > f) || 1 : [medio, 0].find(x => x < f) || 0; else if (f < .1) f = 0; else if (f > .88) f = 1;
    deja(f);
  };
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) asa.addEventListener(k, sube);
  asa.addEventListener('click', e => { if (e.timeStamp - tap > 500) alterna(); });  // teclado y lector de pantalla
  const ro = new ResizeObserver(() => { if (!d) pon(fr); }); ro.observe(caja); pon(fr);
  return () => ro.disconnect();
}
const asaDe = t => h('button', {cls: 'asa', 'aria-label': t}, h('b', {'aria-hidden': 'true'}));

// Paso de hoja de los libros: la misma cuenta que page_pose y page_frame de la PC (arbol_estilo). p = 0 apoyada, 1 = del otro lado
function poseHoja(p, w, a) {
  const an = 46 * Math.PI / 180 * (1 - p) ** 1.15, nx = Math.cos(an), ny = Math.sin(an), lar = w * nx * p, s0 = w * nx + a * ny - lar;
  const r = Math.max(.01, Math.min(lar * .2, Math.min(w, a) * .11 * Math.min(1, (1 - p) * 2.2))), corte = s0 + Math.PI / 2 * r, q = [[0, 0], [w, 0], [w, a], [0, a]];
  const lado = frente => {
    const ps = [];
    q.forEach(([ax, ay], k) => { const [bx, by] = q[(k + 1) % 4]; for (let i = 0; i < 24; i++) {
      const u = [ax + (bx - ax) * i / 24, ay + (by - ay) * i / 24], v = [ax + (bx - ax) * (i + 1) / 24, ay + (by - ay) * (i + 1) / 24], du = u[0] * nx + u[1] * ny - corte, dv = v[0] * nx + v[1] * ny - corte;
      if ((du <= 0) === frente) ps.push(u); if (du * dv < 0) { const t = du / (du - dv); ps.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]); }
    } });
    return ps.map(([x, y]) => { const d = x * nx + y * ny - s0, m = d <= 0 ? 0 : (d < Math.PI * r ? r * Math.sin(d / r) : Math.PI * r - d) - d; return [x + nx * m, y + ny * m]; });
  };
  return {nx, ny, s0, r, frente: lado(true), rev: lado(false)};
}
function pintaHoja(cv, p, hoja, abajo, papel) {  // hoja y abajo = cuadros; la hoja se levanta y descubre la de abajo
  const dp = Math.min(3, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight, g = cv.getContext('2d'), c = hoja.caja(), b = abajo.caja(); if (!g || !c || !b) return;
  if (cv.width !== Math.round(W * dp) || cv.height !== Math.round(H * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); }
  g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, W, H);
  g.globalAlpha = Math.min(1, p / .16); g.drawImage(abajo.img(), b.x, b.y, b.w, b.h); g.globalAlpha = 1;
  const {nx, ny, s0, r, frente, rev} = poseHoja(p, c.w, c.h); let ve = p < .84 ? 1 : Math.max(0, (1 - p) / .16); ve = ve * ve * (3 - 2 * ve);
  const traza = q => { g.beginPath(); q.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const deg = (a, z, ps) => { const G = g.createLinearGradient(nx * a, ny * a, nx * z, ny * z); for (const [s, o] of ps) G.addColorStop(Math.max(0, Math.min(1, (s - a) / (z - a || 1))), `rgba(0,0,0,${o})`); return G; };
  g.translate(c.x, c.y);
  const fin = s0 + r + Math.max(1, r * 3.2); g.fillStyle = deg(s0, fin, [[s0, .41 * ve], [s0 + r * .9, .41 * ve], [s0 + r * 2.1, .14 * ve], [fin, 0]]); g.fillRect(0, 0, c.w, c.h);
  if (frente.length > 2) { g.save(); traza(frente); g.clip(); g.drawImage(hoja.img(), 0, 0, c.w, c.h); g.fillStyle = deg(s0, s0 + r, [[s0, 0], [s0 + r * .5, .09], [s0 + r, .35]]); g.fillRect(0, 0, c.w, c.h); g.restore(); }
  if (rev.length > 2) {
    const punta = s0 + Math.min(-1, Math.PI * r - c.w * nx * p); g.globalAlpha = ve; g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = Math.max(4, r * .5) * dp; g.shadowOffsetY = r * .12 * dp; g.fillStyle = papel; traza(rev); g.fill(); g.restore();
    g.fillStyle = deg(punta, s0 + r, [[punta, .06], [punta + (s0 - punta) * .5, 0], [s0, .06], [s0 + r * .6, .18], [s0 + r, .39]]); traza(rev); g.fill(); g.globalAlpha = 1;
  }
}
function papelDe(im) {
  try { const c = h('canvas', {width: 1, height: 1}), g = c.getContext('2d'); g.drawImage(im, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return `rgb(${[250, 243, 228].map((v, k) => Math.round(.45 * d[k] + .55 * v)).join()})`; } catch (e) { return '#eadfc6'; }
}
// Ficha de una foto recién subida, dentro del visor. Se guarda sola al pasar de foto, al cerrar o con el botón
function fichaNueva(f) {
  const el = h('div'), est = h('p', {cls: 'est', role: 'status'}), b = h('button', {cls: 'bt', onclick: () => o.guarda(true)}, 'Guardar datos'); let c = null, cs = [], cola = Promise.resolve(true), tm = 0;
  const toc = () => c ? cs.filter(([k, x]) => x.val() !== c[k]) : [], ve = t => { b.disabled = !toc().length; est.textContent = t ?? (b.disabled ? '' : 'Hay datos sin guardar: se guardan al pasar de foto o al cerrar.'); };
  const arma = async () => {
    el.replaceChildren(h('p', {cls: 'gr'}, 'Cargando datos...')); let r; try { r = await api('ficha', {t: 'f', i: f}); } catch (e) { return el.replaceChildren(h('p', {cls: 'gr'}, e.message), h('button', {cls: 'bt', onclick: arma}, 'Probar de nuevo')); }
    c = r.c; cs = camposDe('f', r); cs.forEach(([, x]) => x.i.addEventListener('input', () => ve())); el.replaceChildren(h('h2', {}, 'Datos'), ...cs.map(x => x[1].el), b, est); ve();
  };
  const o = {el, toc, guarda: avisa => cola = cola.then(async () => {
    const t = toc(); if (!t.length || !F.has(f)) return true; const antes = Object.fromEntries(t.map(([k]) => [k, c[k]])), ahora = Object.fromEntries(t.map(([k, x]) => [k, x.val()]));
    try { const r = await manda({t: 'f', i: f, antes, ahora}); if (!r) return false; Object.assign(c, ahora); ve('Guardado.'); clearTimeout(tm); tm = setTimeout(ve, 2500); await traer(); aviso('Datos guardados.', 'Deshacer', async () => { if (await deshacer(r.op)) arma(); }); return true; }
    catch (e) { ve('No se guardó: ' + e.message); if (avisa) aviso(e.message); return false; }
  })};
  arma(); return o;
}
function armaVisor(lista, i, libro, nuevas) {
  const pista = h('div', {cls: 'pista'}), hd = h('div', {cls: 'hd', hidden: true}, 'Cargando en tamaño real...'), cv = h('canvas', {cls: 'pag', hidden: true}), bts = h('div', {cls: 'vuel'}), li = h('div', {cls: 'li'}, pista, cv, hd, bts), da = h('div', {cls: 'da'}), cuenta = h('span'), t = {x: 0, y: 0, z: 1};
  const cab = h('div'), S = new Map(); let cerrada = false, etq = false, ubica = 0, toque = 0, cara = 'p', tags = false, x = 0, desde = 0, hoja = null, gira = false, vivo = true;
  const W = () => li.clientWidth + SEP, act = () => S.get(i);
  const corre = (a, ms) => { x = a; pista.style.transition = ms && !quieto() ? `transform ${ms}ms cubic-bezier(.22,.8,.3,1)` : 'none'; pista.style.transform = `translate3d(${a}px,0,0)`; };
  const llena = () => {  // deja armadas solo la actual y las de al lado
    for (const [k, o] of S) if (Math.abs(k - i) > 1 || o.f.i !== lista[k].f || o.f.v !== F.get(o.f.i)?.v) { o.el.remove(); S.delete(k); }
    for (const k of [i, i + 1, i - 1]) if (lista[k]) { let o = S.get(k); if (!o) { o = cuadro(F.get(lista[k].f), k === i ? cara : 'p', li); S.set(k, o); pista.append(o.el); } o.el.style.left = px((k - i) * W()); if (k !== i) o.cargando = null; o.nitida(); o.pone(); }
    const o = act(); o.cargando = si => { hd.hidden = !si; }; hd.hidden = true; Object.assign(t, o.t); o.t = t; o.pone();
  };
  const suelta = o => { o.t = {x: 0, y: 0, z: 1}; o.nombres(false); };
  const paso = d => { if (!lista[i + d]) return false; if (nuevas) { document.activeElement?.blur(); nuevas.get(lista[i].f)?.guarda(); } suelta(act()); i += d; cara = 'p'; const o = act(); if (o && o.cara !== 'p') { o.el.remove(); S.delete(i); } Object.assign(t, {x: 0, y: 0, z: 1}); llena(); datos(); return true; };
  // Hoja del libro: sigue al dedo y termina de pasar sola. d = 1 adelante, -1 atrás (la anterior vuelve desde el otro lado)
  const abre = d => { const o = act(), v = S.get(i + d); if (!libro || quieto() || !o || !v || !o.caja() || !v.caja()) return false; const pg = d > 0 ? o : v; hoja = {d, pg, ab: d > 0 ? v : o, q: 0, papel: papelDe(pg.img()), an: 0}; cv.hidden = false; pista.style.visibility = 'hidden'; pasa(0); return true; };
  const pasa = q => { hoja.q = q; pintaHoja(cv, hoja.d > 0 ? q : 1 - q, hoja.pg, hoja.ab, hoja.papel); };
  const listo = si => { const d = hoja.d; cancelAnimationFrame(hoja.an); hoja = null; if (si) paso(d); corre(0); pista.style.visibility = ''; cv.hidden = true; };
  const sigue = (si, ms) => { const a = hoja.q, z = si ? 1 : 0, t0 = performance.now(), n = t => { if (!vivo || !hoja) return; const k = Math.min(1, Math.max(0, t - t0) / ms); pasa(a + (z - a) * (a ? 1 - (1 - k) ** 2 : (1 - Math.cos(Math.PI * k)) / 2)); if (k < 1) hoja.an = requestAnimationFrame(n); else listo(si); }; hoja.an = requestAnimationFrame(n); hoja.va = si; };
  const ya = () => { if (hoja) listo(!!hoja.va); };  // otro gesto en pleno movimiento: termina de una
  const boton = d => { if (gira) return; ya(); if (!lista[i + d]) return; if (t.z > 1.01) { Object.assign(t, {x: 0, y: 0, z: 1}); act().pone(); } if (abre(d)) sigue(true, 760); else ir1(d, 300); };
  const ir1 = (d, ms) => { const a = x; if (!paso(d)) return corre(0, 220); corre(a + d * W()); pista.getBoundingClientRect(); corre(0, ms); };  // ya es la nueva, y llega deslizándose
  const ant = h('button', {onclick: () => boton(-1), 'aria-label': 'Anterior'}, '‹'), sig = h('button', {onclick: () => boton(1), 'aria-label': 'Siguiente'}, '›');
  const asa = asaDe('Datos de la foto');
  // Dar vuelta la foto: el giro de la PC (turn_pose). Si un lado es vertical y el otro horizontal, suma un cuarto de vuelta
  const voltea = (c, giro) => {
    if (gira) return; ya(); const vieja = act(); gira = true; Object.assign(t, {x: 0, y: 0, z: 1}); vieja.pone(); vieja.nombres(false); vieja.t = {x: 0, y: 0, z: 1};
    const nueva = cuadro(vieja.f, c, li), a = c === 'b' || c === 'f' ? 1 : -1; nueva.el.style.visibility = 'hidden'; pista.append(nueva.el); nueva.nitida();
    const cambia = () => { vieja.el.remove(); S.set(i, nueva); cara = c; nueva.el.style.visibility = ''; gira = false; llena(); datos(); };
    Promise.race([nueva.llego, new Promise(ok => setTimeout(ok, 2500))]).then(() => {
      if (!vivo) return; const A = vieja.caja(), B = nueva.caja(); if (quieto() || !A || !B) return cambia();
      if (!giro) { nueva.el.style.visibility = ''; nueva.el.animate([{opacity: 0}, {opacity: 1}], 200); vieja.el.animate([{opacity: 1}, {opacity: 0}], {duration: 200, fill: 'forwards'}); return void setTimeout(() => vivo && cambia(), 200); }
      const z = (A.w - A.h) * (B.w - B.h) < 0 ? 45 : 0, la = Math.max(A.w, A.h), lb = Math.max(B.w, B.h), me = (la + lb) / 2, ms = z ? 340 : 260, P = `perspective(${Math.round(2.6 * me)}px) `;
      const de = {transform: P + 'rotateY(0deg) rotateZ(0deg) scale(1)', opacity: 1}, medio = (s, l) => ({transform: P + `rotateY(${s * 89.5}deg) rotateZ(${z}deg) scale(${me / l})`, opacity: .72});
      vieja.el.animate([de, medio(a, la)], {duration: ms, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards'});
      setTimeout(() => { if (!vivo) return; vieja.el.style.visibility = 'hidden'; nueva.el.style.visibility = ''; nueva.el.animate([medio(-a, lb), de], {duration: ms, easing: 'cubic-bezier(.1,.4,.6,1)'}); setTimeout(() => vivo && cambia(), ms); }, ms);
    });
  };
  const ponEtq = si => { etq = si; ubica = 0; tags = si; ver.classList.toggle('etq', si); datos(); };
  const filaE = (f, q) => h('div', {cls: 'vin'}, h('button', {onclick: () => { ubica = ubica === q[0] ? 0 : q[0]; datos(); }, 'aria-pressed': String(ubica === q[0])}, h('b', {}, quien(q[0])), h('div', {cls: 'gr'}, ubica === q[0] ? 'Tocá en la foto dónde está' : q[1] == null ? 'Sin ubicar: tocá acá para marcar dónde está' : 'Tocá acá para moverla')),
    h('button', {cls: 'x', 'aria-label': 'Quitar', onclick: () => { if (confirm(`¿Quitar a ${quien(q[0])} de esta foto?`)) { ubica = 0; hace('etiqueta', {f: f.i, p: q[0], xy: null, quitar: true}, `Se quitó a ${quien(q[0])}.`); } }}, '✕'));
  const marca = (X, Y) => {  // un toque en modo etiquetar
    const c = act().caja(), f = F.get(lista[i].f); if (!etq || cara !== 'p' || !c || E) return; const x = ((X - t.x) / t.z - c.x) / c.w, y = ((Y - t.y) / t.z - c.y) / c.h; if (x < 0 || x > 1 || y < 0 || y > 1) return;
    if (ubica) { const q = ubica; ubica = 0; hace('etiqueta', {f: f.i, p: q, xy: [x, y], quitar: false}, `${quien(q)}: etiqueta guardada.`); } else etiqueta(f, [x, y]);
  };
  let previa = null;  // la lista de antes de eliminar: si se deshace, la foto vuelve a su lugar
  const salta = (l, k) => { if (l[k].f !== lista[i].f) { cara = 'p'; etq = tags = false; ubica = 0; ver.classList.remove('etq'); } lista = l; i = k; for (const o of S.values()) o.el.remove(); S.clear(); Object.assign(t, {x: 0, y: 0, z: 1}); corre(0); llena(); datos(); };
  const datos = () => {
    if (previa && F.has(previa.f) && !gira && !hoja) { const a = previa; previa = null; if (a.lista.every(x => F.has(x.f))) return salta(a.lista, a.lista.findIndex(x => x.f === a.f)); }
    if (lista.some(x => !F.has(x.f))) { if (!vivo) return; if (gira) return void setTimeout(() => vivo && datos(), 400); if (hoja) listo(false);
      const resto = lista.filter(x => F.has(x.f)), f0 = lista[i].f, k0 = resto.findIndex(x => x.f === f0);
      if (resto.length) { if (k0 < 0) previa = {lista, f: f0}; return salta(resto, k0 >= 0 ? k0 : Math.min(lista.slice(0, i).filter(x => F.has(x.f)).length, resto.length - 1)); }
      cerrarVisor(); if (!E) { callado = true; history.back(); setTimeout(() => { callado = false; }, 700); } return; }  // se borró o se deshizo la subida
    if (!gira && act() && act().f.v !== F.get(lista[i].f).v) return rehace();  // se giró o recortó
    const f = F.get(lista[i].f), it = lista[i], q = (f.q || []).filter(p => P.has(p[0])), otras = D.fotos.filter(y => y.w === f.i || (f.w && (y.w === f.w || y.i === f.w) && y.i !== f.i));
    cuenta.textContent = `${it.t ? it.t + ' · ' : ''}${i + 1} de ${lista.length}`; ant.style.opacity = i ? '' : .3; sig.style.opacity = lista[i + 1] ? '' : .3; act().nombres(tags);
    const sobre = cara === 'e' || cara === 'f', bt = (x, c, g) => h('button', {onclick: () => voltea(c, g), onpointerdown: e => e.stopPropagation()}, x);
    bts.replaceChildren(...[sobre ? f.rf && bt(cara === 'f' ? 'Ver frente' : 'Ver dorso', cara === 'f' ? 'e' : 'f', true) : f.rb && bt(cara === 'b' ? 'Ver frente' : 'Ver dorso', cara === 'b' ? 'p' : 'b', true), f.re && bt(sobre ? 'Ver carta' : 'Ver sobre', sobre ? 'p' : 'e', false)].filter(Boolean));
    const ps = [!nuevas && f.d && h('p', {}, h('b', {}, f.d)), !nuevas && (f.f || f.l) && h('p', {cls: 'gr'}, [f.f, f.l].filter(Boolean).join(' · ')),
      etq && cara === 'p' ? [h('p', {cls: 'gr'}, 'Tocá en la foto a cada persona y elegí quién es.'), q.map(x => filaE(f, x)), accion('mas', 'Agregar sin ubicar', () => etiqueta(f, null)), accion('tag', 'Terminar de etiquetar', () => ponEtq(false), {'aria-pressed': 'true'})] : q.length && gente(q.map(p => p[0])),
      !etq && puedeF() && cara === 'p' && accion('tag', 'Etiquetar personas', () => ponEtq(true)), !etq && q.some(p => p[1] != null) && cara === 'p' && accion('ojo', tags ? 'Ocultar nombres en la foto' : 'Mostrar nombres en la foto', () => { tags = !tags; datos(); }, {'aria-pressed': String(tags)}),
      !etq && puedeF() && cara === 'p' && accion('per2', 'Usar como foto de perfil', () => fotoPerfil(f)),
      !etq && puede5() && !f.rb && cara === 'p' && accion('dor', 'Agregar el dorso', () => ponDorso(f)),
      !etq && puede4() && !sobre && accion('cor', cara === 'b' ? 'Recortar o girar el dorso' : 'Recortar o girar', () => cortaFoto(f, cara)),
      !etq && puede4() && !f.o && cara === 'p' && [accion('alb', 'Agregar a un álbum', () => aAlbum(f)), deAlbumes(f)],
      !etq && otras.map(y => accion('cap', y.d ? 'Otra versión: ' + y.d : 'Otra versión', () => { lista = lista.slice(); lista[i] = {f: y.i, t: it.t}; cara = 'p'; rehace(); })),
      !nuevas && texto('Transcripción', f.t).map(claro), !nuevas && texto('Contexto histórico', f.c).map(claro)].flat(9).filter(Boolean);
    const y0 = da.scrollTop, misma = da.dataset.f === String(f.i); da.dataset.f = f.i;
    if (nuevas) {  // la ficha no se vuelve a armar: se está escribiendo en ella
      if (!nuevas.has(f.i)) nuevas.set(f.i, fichaNueva(f.i)); const fi = nuevas.get(f.i).el; fi.hidden = etq; cab.replaceChildren(...ps, ...(!etq && puede5() ? [accion('bas', 'Eliminar', () => borraFoto(f), {cls: 'acc pel'})] : [])); if (fi.parentNode !== da) da.replaceChildren(cab, fi); if (!misma) da.scrollTop = 0; return;
    }
    da.replaceChildren(...(ps.length ? ps : [h('p', {cls: 'gr'}, 'Esta foto no tiene datos cargados.')]), ...(puede() && !etq ? [accion('edi', 'Editar datos', () => edDatos('f', f.i))] : []), ...(!etq && puede5() ? [accion('bas', f.r === 1 ? 'Eliminar recuerdo' : 'Eliminar foto', () => borraFoto(f), {cls: 'acc pel'})] : [])); da.scrollTop = misma ? y0 : 0;
  };
  const rehace = () => { const o = act(); o.el.remove(); S.delete(i); Object.assign(t, {x: 0, y: 0, z: 1}); llena(); datos(); };
  dedos(li, t, {nativo: () => !etq, min: 1, max: () => Math.min(40, Math.max(12, act().real * 6)), cambio: () => act().pone(),
    empieza: () => { if (gira) return; ya(); const m = new DOMMatrix(getComputedStyle(pista).transform).m41; desde = t.z > 1.01 ? 0 : m; if (m || x) corre(desde); },  // agarrar la tira en pleno movimiento
    dos: () => { if (hoja) listo(false); corre(0, 150); }, arrastra: dx => { if (gira) return true; if (t.z > 1.01) return false;
      if (libro && !x) { const d = dx < 0 ? 1 : -1; if (hoja && hoja.d !== d) listo(false); if (hoja || (lista[i + d] && abre(d))) { pasa(Math.min(.98, Math.abs(dx) / (W() * .95))); return true; } }
      let a = desde + dx; if (!lista[i + (a < 0 ? 1 : -1)]) a *= .32; corre(a); return true; },
    suelta: (dx, dy, vx) => { if (gira) return true; if (hoja) { const si = hoja.q > .35 || (Math.abs(vx) > .3 && vx * hoja.d < 0 && hoja.q > .03); sigue(si, si ? 420 * (1 - hoja.q) + 120 : 240); return true; }
      if (!x) return t.z <= 1.01; const d = x < 0 ? 1 : -1; if (Math.abs(x) > W() * .35 || (Math.abs(vx) > .3 && vx * d < 0 && Math.abs(x) > 12)) ir1(d, 260); else corre(0, 220); return true; },
    toque: (a, b) => { clearTimeout(toque); if (!etq) act().tocaNombre(a, b); else toque = setTimeout(() => vivo && (!ubica && act().tocaNombre(a, b) || marca(a, b)), 310); }, doble: (a, b, zoom) => { clearTimeout(toque); zoom(a, b, t.z > 1.01 ? 1 : 2.5); }});
  const todas = async () => { let si = true; for (const x of nuevas.values()) si = await x.guarda(true) && si; return si; };
  const cierra = async e => { if (nuevas && !(e.currentTarget.disabled = true, document.activeElement?.blur(), await todas().finally(() => { cierraB().disabled = false; })) && !confirm('Hay datos que no se pudieron guardar. ¿Cerrar igual y perderlos?')) return; if (!vivo) return; cerrada = true; cerrarVisor(); history.back(); }, cierraB = () => ver.querySelector('.b button');
  // Con el teclado abierto: lo que queda a la vista, con la foto chica arriba y el campo siempre visible
  const vv = nuevas && window.visualViewport, mide = () => { const tec = innerHeight - vv.height > 120 && da.contains(document.activeElement); ver.style.height = tec ? px(vv.height) : ''; ver.style.top = tec ? px(vv.offsetTop) : ''; ver.classList.toggle('tec', tec); if (tec) { const a = document.activeElement.getBoundingClientRect(), d = da.getBoundingClientRect(); if (a.top < d.top + 30 || a.top + 60 > d.bottom) da.scrollTop += a.top - d.top - 40; } };
  if (vv) { vv.addEventListener('resize', mide); vv.addEventListener('scroll', mide); da.addEventListener('focusin', () => setTimeout(() => vivo && mide(), 60)); }
  ver.replaceChildren(h('div', {cls: 'b'}, h('button', {onclick: cierra}, '✕ Cerrar'), cuenta, ant, sig), li, asa, da); const finP = nuevas ? panel(asa, da, li, 'panel_nuevas', .6) : panel(asa, da, li, 'panel_foto', .32); llena(); datos();
  const ro = new ResizeObserver(() => { for (const [k, o] of S) { o.el.style.left = px((k - i) * W()); o.pone(); } if (hoja) pasa(hoja.q); }); ro.observe(li);
  return {datos, etiqueta: () => { if (cara === 'p') ponEtq(true); }, fin: () => { vivo = false; if (nuevas && !cerrada) (async () => { while (!await todas() && confirm('No se pudieron guardar los datos de las fotos nuevas. ¿Probar de nuevo?')); })(); if (vv) { vv.removeEventListener('resize', mide); vv.removeEventListener('scroll', mide); ver.style.height = ver.style.top = ''; } clearTimeout(toque); ro.disconnect(); finP(); }};
}
const claro = e => e.className === 'hoja' ? h('p', {}, e.textContent) : e;

// ---- árbol (lienzo: solo se dibuja lo que entra en la pantalla) ----
const BW = 150, BH = 60, caraImg = new Map(); let papelImg = null;
function vArbol() {
  marco('Árbol familiar', false); main.className = 'lleno';
  const c = h('canvas', {'aria-label': 'Árbol familiar. Tocá una persona para abrir su tarjeta.'}), g = c.getContext('2d'), v = {x: 0, y: 0, z: 1}; let A = est.dib && est.dib.a === est.arbol ? est.dib.A : null, irA = est.irA, ya = false, pend = 0, vivo = true, pedido = 0;
  const css = getComputedStyle(document.documentElement), col = n => css.getPropertyValue(n).trim();
  const min = () => A ? Math.min(.35, c.clientWidth / A.w, c.clientHeight / A.h) * .9 : .05;
  const pide = () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; if (vivo) pinta(); }); };
  const cambio = () => { const W = c.clientWidth, H = c.clientHeight, m = 80; v.x = Math.min(W - m, Math.max(m - A.w * v.z, v.x)); v.y = Math.min(H - m, Math.max(m - A.h * v.z, v.y)); est.vista = {...v, a: est.arbol}; pide(); };
  const partir = (t, w, n) => {
    const out = []; let l = '';
    for (const p of t.split(' ')) { const s = l ? l + ' ' + p : p; if (l && g.measureText(s).width > w) { out.push(l); l = p; } else l = s; }
    out.push(l);
    if (out.length > n) { out.length = n; out[n - 1] += '…'; }
    return out.map(s => { while (s.length > 2 && g.measureText(s).width > w) s = s.replace(/.…?$/, '…').replace(/(.)…$/, '$1…').slice(0, -2) + '…'; return s; });
  };
  // El papel de la PC (D.papel = su color medio): se corre con el árbol y no cambia de tamaño con el zoom, igual que allá
  const fondo = D.papel || '#e9dcbd'; let trama = null;
  if (D.papel && !papelImg) { papelImg = new Image(); papelImg.src = '/arte/papel'; }
  if (D.papel && !papelImg.naturalWidth) papelImg.addEventListener('load', () => pide());
  const pinta = () => {
    const W = c.clientWidth, H = c.clientHeight, dp = Math.min(3, devicePixelRatio || 1);
    if (c.width !== Math.round(W * dp) || c.height !== Math.round(H * dp)) { c.width = Math.round(W * dp); c.height = Math.round(H * dp); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = fondo; g.fillRect(0, 0, c.width, c.height);
    if (D.papel && papelImg.naturalWidth) {
      trama = trama || g.createPattern(papelImg, 'repeat'); const w = papelImg.naturalWidth, a = papelImg.naturalHeight, ox = (v.x % w + w) % w - w, oy = (v.y % a + a) % a - a;
      g.setTransform(dp, 0, 0, dp, Math.round(dp * ox), Math.round(dp * oy)); g.fillStyle = trama; g.fillRect(0, 0, W + w, H + a);
    }
    if (!A) return;
    g.setTransform(dp * v.z, 0, 0, dp * v.z, dp * v.x, dp * v.y);
    const x0 = -v.x / v.z, y0 = -v.y / v.z, x1 = x0 + W / v.z, y1 = y0 + H / v.z;
    g.strokeStyle = col('--linea'); g.lineWidth = Math.max(1.3, .8 / v.z);
    for (const d of [0, 1]) { g.lineWidth = Math.max(1.3, .8 / v.z); g.setLineDash(d ? [5, 4] : []); g.beginPath(); for (const l of A.l) if (l[4] === d && Math.max(l[0], l[2]) >= x0 && Math.min(l[0], l[2]) <= x1 && Math.max(l[1], l[3]) >= y0 && Math.min(l[1], l[3]) <= y1) { g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); } g.stroke(); }
    g.setLineDash([]); g.textAlign = 'center'; g.textBaseline = 'middle';
    const cerca = v.z > .38;
    if (cerca) for (const [x, y, t, i, ex] of A.t) {
      if (x < x0 - 120 || x > x1 + 120 || y < y0 - 40 || y > y1 + 40) continue;
      g.font = '700 11px N,serif'; const s = [t, i === 'heart' ? '💔' : i === 'cross' ? '✝\ufe0e' : ''].filter(Boolean).join(' ');
      if (s) { const w = g.measureText(s).width; g.fillStyle = fondo; g.fillRect(x - w / 2 - 2, y - 7, w + 4, 14); g.fillStyle = col('--gris'); g.fillText(s, x, y); }
      if (ex) { const k = ex.indexOf(' de '); g.font = '10px N,serif'; g.fillStyle = col('--gris'); g.fillText(k < 0 ? ex : ex.slice(0, k), x, y - 24); if (k >= 0) g.fillText(ex.slice(k + 1), x, y - 13); }
    }
    for (const [id, x, y, gh] of A.b) {
      if (x + BW / 2 < x0 || x - BW / 2 > x1 || y + BH / 2 < y0 || y - BH / 2 > y1) continue;
      const p = P.get(id); if (!p) continue;
      g.fillStyle = gh ? '#efe6d2' : id === est.cerca ? '#e3c48c' : col('--caja'); g.strokeStyle = id === est.cerca ? col('--ac') : col('--linea'); g.lineWidth = id === est.cerca ? 2.5 : 1.2;
      g.beginPath(); g.roundRect ? g.roundRect(x - BW / 2, y - BH / 2, BW, BH, 5) : g.rect(x - BW / 2, y - BH / 2, BW, BH); g.fill(); g.stroke();
      let l = x - BW / 2 + 5; const r = x + BW / 2 - 5;
      if (p.a && !gh) {
        const u = img('a', id, 's', p.a); let m = caraImg.get(u); if (!m) { m = new Image(); m.onload = pide; m.src = u; caraImg.set(u, m); }
        const n = cerca ? 40 : 52; if (m.complete && m.naturalWidth) g.drawImage(m, cerca ? l : x - n / 2, y - n / 2, n, n); l += n + 5;
      }
      if (!cerca) { if (!p.a || gh) { g.font = '700 26px N,serif'; g.fillStyle = col('--gris'); g.fillText(inic(p), x, y + 1); } continue; }
      const mx = (l + r) / 2; g.fillStyle = gh ? '#8a7458' : col('--tinta'); let px = 13, ls;
      do { g.font = `700 ${px}px N,serif`; ls = partir(p.n, r - l, 9); px--; } while (px > 8 && (ls.length > (p.ap ? 2 : 3) || p.n.split(' ').some(w => g.measureText(w).width > r - l)));
      ls = ls.slice(0, p.ap ? 2 : 3); const pas = (px + 1) * 1.12, y2 = y - (p.y ? 7 : 0), ap = p.ap && ls.length < 3, yy = y2 - (ls.length + (ap ? 1 : 0) - 1) * pas / 2;
      ls.forEach((s, k) => g.fillText(s, mx, yy + k * pas));
      if (ap) { g.font = 'italic 11px N,serif'; g.fillStyle = col('--ac'); g.fillText(partir(p.ap, r - l, 1)[0], mx, yy + ls.length * pas); }
      if (p.y) { g.font = '11.5px N,serif'; g.fillStyle = col('--gris'); g.fillText(p.y, mx, y + 22); }
    }
    for (const m of A.m) {  // insignias de lo que está oculto: ＋N rama, ▲N ancestros, ♥N pareja
      const [x, y, n, k] = m; if (x < x0 - 60 || x > x1 + 60 || y < y0 - 40 || y > y1 + 40) continue;
      const q = Math.max(1, .62 / v.z), t = `${{r: '+', a: '▲', p: '♥\ufe0e'}[k]}${n}`; g.font = `700 ${12 * q}px N,serif`; const w = g.measureText(t).width + 10 * q, a = 18 * q;
      g.fillStyle = col('--hoja'); g.strokeStyle = col('--ac'); g.lineWidth = 1.3 * q; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - a / 2, w, a, 4 * q) : g.rect(x - w / 2, y - a / 2, w, a); g.fill(); g.stroke(); g.fillStyle = col('--ac'); g.fillText(t, x, y + q);
      m.q = q; m.w = w;
    }
  };
  const ajustar = () => { const W = c.clientWidth, H = c.clientHeight; v.z = Math.min(1, W / A.w, H / A.h) * .96; v.x = (W - A.w * v.z) / 2; v.y = (H - A.h * v.z) / 2; cambio(); };
  const centrar = id => { const b = A.b.find(x => x[0] === id && !x[3]); if (!b) return false; v.z = Math.max(v.z, .8); v.x = c.clientWidth / 2 - b[1] * v.z; v.y = c.clientHeight / 2 - b[2] * v.z; cambio(); return true; };
  const caja_ = (X, Y) => A.b.find(k => Math.abs(k[1] - X) <= BW / 2 && Math.abs(k[2] - Y) <= BH / 2);
  const nom = id => P.get(id)?.n || 'esta persona';
  // Lo mismo que hace un clic en la PC: insignia = volver a mostrar; línea de hijos = ocultar la rama; línea de pareja = ocultar la pareja y su familia
  const tocaRama = (X, Y) => {
    const m = A.m.find(k => Math.abs(k[0] - X) <= Math.max((k.w || 30) / 2, 22 / v.z) && Math.abs(k[1] - Y) <= Math.max(10 * (k.q || 1), 20 / v.z));
    if (m) { const [, , , k, a, b] = m; pideArbol(k === 'r' ? ['rama', a] : k === 'p' ? ['pareja', a, b] : ['cambiar', a], a); return true; }
    if (caja_(X, Y) || v.z < .25) return false;
    let mejor = null, dm = 16 / v.z;
    for (const l of A.l) if (l.length > 5) { const d = Math.hypot(Math.max(Math.min(l[0], l[2]) - X, 0, X - Math.max(l[0], l[2])), Math.max(Math.min(l[1], l[3]) - Y, 0, Y - Math.max(l[1], l[3]))); if (d < dm) { dm = d; mejor = l; } }
    if (!mejor) return false;
    const [a, b] = mejor.slice(5), antes_ = JSON.stringify(est.oculto || null);
    pideArbol(b ? ['pareja', a, b] : ['rama', a], a, () => aviso(b ? `Se ocultó a ${nom(b)} y su familia.` : `Se ocultó la rama de ${nom(a)}.`, 'Deshacer', () => { est.oculto = JSON.parse(antes_); pideArbol(null, a); }));
    return true;
  };
  const menuCaja = (x, y) => {  // toque largo: el menú del clic derecho
    if (!A) return; const b = caja_((x - v.x) / v.z, (y - v.y) / v.z); if (!b || b[3] || v.z < .25) return;
    const id = b[0], cierra = () => m.remove(), it = (t, fn) => h('button', {onclick: () => { cierra(); fn(); }}, t);
    const m = h('div', {cls: 'tapa', onclick: cierra}, h('div', {cls: 'menu', role: 'menu'}, h('b', {}, nom(id)), h('div', {cls: 'lis'}, it('Abrir tarjeta', () => { est.cerca = id; ir('/persona/' + id); }),
      accP(id, true).slice(1).map(([t, fn]) => it(t, fn)), !est.arbol && it('Ocultar a ' + nom(id), () => { const antes_ = JSON.stringify(est.oculto || null); pideArbol(['ocultar', id], null, () => aviso(`Se ocultó a ${nom(id)}.`, 'Deshacer', () => { est.oculto = JSON.parse(antes_); pideArbol(null); })); })), it('Cancelar', () => 0)));
    main.append(m);
  };
  const ocultos = () => {  // «N ocultos»: a quién volver a mostrar
    const m = h('div', {cls: 'tapa', onclick: e => { if (e.target === m) m.remove(); }}, h('div', {cls: 'menu'}, h('b', {}, 'Personas ocultas'), h('p', {cls: 'gr'}, 'Tocá a quién volver a mostrar.'),
      h('div', {cls: 'lis'}, A.o.map(([id, suelta]) => h('button', {onclick: () => { m.remove(); pideArbol(['mostrar', id], null, () => centrar(id)); }}, nom(id) + (suelta ? ' (sin relación)' : '')))),
      h('button', {onclick: () => { m.remove(); pideArbol(['mostrar', ...A.o.map(o => o[0])]); }}, 'Mostrar a todos'), h('button', {onclick: () => m.remove()}, 'Cerrar')));
    main.append(m);
  };
  const zoom = dedos(c, v, {min, max: 3, largo: menuCaja, cambio: () => A && cambio(), doble: (x, y, z) => A && z(x, y, v.z * 1.8), toque: (x, y) => {
    if (!A) return; const X = (x - v.x) / v.z, Y = (y - v.y) / v.z;
    tocada = setTimeout(() => { if (!vivo || tocaRama(X, Y)) return; const b = caja_(X, Y); if (b && v.z > .25) { est.cerca = b[0]; ir('/persona/' + b[0]); } }, 310);
  }});
  let tocada = 0; c.addEventListener('pointerdown', () => clearTimeout(tocada));
  const msg = h('p', {cls: 'vac', style: 'position:absolute;inset:0'}, 'Cargando el árbol...');
  const btOc = h('button', {cls: 'oc', onclick: ocultos, hidden: true}), btTodo = h('button', {cls: 'oc', onclick: () => pideArbol(['todo'])}, 'Mostrar todo');
  // Cada teléfono tiene sus propias ramas ocultas (est.oculto): empieza como está la PC y no cambia nada allá
  const pideArbol = async (act, ancla, luego) => {
    if (act) aviso('');
    const n = ++pedido, cual = est.arbol, punto = A && ancla != null && A.b.find(b => b[0] === ancla && !b[3]), en = punto && [punto[1] * v.z + v.x, punto[2] * v.z + v.y];
    try {
      const r = await fetch('/api/arbol', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({id: cual, e: est.oculto || null, h: act || null})});
      if (!r.ok) throw 0; const a = await r.json(); if (!vivo || n !== pedido) return;
      A = a; est.dib = {a: cual, A}; if (a.e) est.oculto = a.e; msg.hidden = A.b.length > 0; if (!A.b.length) msg.textContent = 'Todavía no hay nadie para mostrar.';
      const k = (A.o || []).length; btOc.hidden = !k; btOc.textContent = `${k} ${k === 1 ? 'oculto' : 'ocultos'}`;
      btTodo.hidden = !a.e || !(a.e.r.length || a.e.t.length || a.e.p.length);
      const q = en && A.b.find(b => b[0] === ancla && !b[3]); if (q) { v.x = en[0] - q[1] * v.z; v.y = en[1] - q[2] * v.z; }  // lo que se tocó queda en su lugar
      if (act && act[0] !== 'ver') { cambio(); c.animate && !quieto() && c.animate([{opacity: .35}, {opacity: 1}], 200); } else if (ya) cambio(); else ubicar();
      luego && luego();
    } catch (e) { if (!vivo) return; if (A) aviso('No se pudo cambiar el árbol.'); else { msg.hidden = false; msg.textContent = 'No se pudo cargar el árbol.'; } }
  };
  const ubicar = () => {
    if (irA && centrar(irA)) { ya = true; return; }
    if (est.vista && est.vista.a === est.arbol) { Object.assign(v, {x: est.vista.x, y: est.vista.y, z: est.vista.z}); cambio(); } else if (!centrar(est.cerca || D.cur) && A.b.length) { const W = A.w / 2, b = A.b.filter(k => !k[3]).sort((a, c) => a[2] - c[2] || Math.abs(a[1] - W) - Math.abs(c[1] - W))[0]; v.z = .7; centrar(b[0]); }
  };
  const bz = (i, t, fn) => h('button', {'aria-label': t, onclick: () => A && fn()}, ic(i)), med = k => zoom(c.clientWidth / 2, c.clientHeight / 2, v.z * k);
  main.replaceChildren(...[c, msg, D.arboles.length && h('select', {cls: 'sel', 'aria-label': 'Elegir árbol', onchange: e => { est.arbol = +e.target.value; est.vista = null; A = null; irA = 0; ya = false; pide(); pideArbol(); }},
    h('option', {value: 0}, 'Árbol completo'), D.arboles.map(a => h('option', {value: a.i, selected: a.i === est.arbol}, a.n))),
    h('div', {cls: 'ocs'}, btOc, btTodo), h('div', {cls: 'flo'}, bz('mas', 'Acercar', () => med(1.4)), bz('men', 'Alejar', () => med(1 / 1.4)), bz('tod', 'Ver todo', ajustar))].filter(Boolean));
  const ro = new ResizeObserver(pide); ro.observe(c); document.fonts.ready.then(pide); for (const f of ['700 13px N', '13px N']) document.fonts.load(f).then(pide, () => 0);
  limpiar = queda => { vivo = false; if (queda) pinta(); aviso(''); clearTimeout(tocada); ro.disconnect(); if (!queda) c.width = c.height = 0; };  // el iPhone tarda en soltar la memoria de los lienzos
  btTodo.hidden = true; est.irA = 0; if (irA) est.cerca = irA;
  if (est.vista && est.vista.a === est.arbol) Object.assign(v, {x: est.vista.x, y: est.vista.y, z: est.vista.z});
  if (A) { msg.hidden = true; ya = !!irA && centrar(irA); if (!ya) cambio(); pinta(); }
  pideArbol(irA && !est.arbol ? ['ver', irA] : null, ya ? irA : null);
}

// ---- mapa (Leaflet, igual que en la PC) ----
const LAB = {birth: ['Nacimiento', 'Nacimientos'], death: ['Fallecimiento', 'Fallecimientos'], photo: ['Foto', 'Fotos'], doc: ['Recuerdo', 'Recuerdos'], video: ['Video', 'Videos']};
function cargarMapa() {  // no llamarla «leaflet»: esa biblioteca crea una global con ese nombre y la pisa
  if (window.L) return Promise.resolve();
  const u = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.';
  return new Promise((ok, no) => {
    document.head.append(h('link', {rel: 'stylesheet', href: u + 'css', integrity: 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=', crossorigin: ''}),
      h('script', {src: u + 'js', integrity: 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=', crossorigin: '', onload: ok, onerror: no}));
  });
}
const grupoMapa = (k, n, cuerpo) => {
  let an = null; const d = h('details', {open: !est.cerr.has(k)}, h('summary', {onclick: e => {  // se pliega como en la PC
    e.preventDefault(); if (an) return; const abre = !d.open; est.cerr[abre ? 'delete' : 'add'](k); if (abre) d.open = true; if (quieto()) { d.open = abre; return; }
    const a = px(cuerpo.offsetHeight), q = [{height: '0px'}, {height: a}]; cuerpo.style.overflow = 'hidden'; an = cuerpo.animate(abre ? q : q.reverse(), {duration: 220, easing: 'ease', fill: 'forwards'});
    setTimeout(() => { d.open = abre; an.cancel(); an = null; cuerpo.style.overflow = ''; }, 215);
  }}, `${LAB[k][1]} (${n})`), cuerpo); return d;
};
function vMapa() {
  marco('Mapa', false); main.className = 'lleno';
  est.cerr = est.cerr || new Set(); est.capas = est.capas || guardado('mapa_capas') || ['birth', 'photo', 'doc', 'video'];  // como viene en la PC
  const m = h('div', {id: 'mapa'}), l = h('div', {cls: 'lug'}), filas = h('div', {cls: 'filt'}); let vivo = true, puntos = [], finP = null;
  limpiar = () => { vivo = false; finP && finP(); if (lmap) { est.mv = [lmap.getCenter(), lmap.getZoom()]; lmap.remove(); lmap = null; } };
  if (!D.mapa.length) { limpiar = null; main.className = ''; return main.replaceChildren(h('p', {cls: 'vac'}, 'Todavía no hay lugares ubicados. Se detectan en la PC, en la pestaña Mapa.')); }
  const asa = asaDe('Lista del mapa');
  const lista = () => {  // lo del punto elegido o, si no hay ninguno, todo lo que hay en el mapa
    const p = D.mapa.find(x => x.n === est.lug), de = k => est.capas.includes(k) ? [...new Set((p ? [p] : D.mapa).flatMap(x => x.q[k] || []))] : [];
    const per = k => { const s = new Set(de(k)), ps = D.personas.filter(x => s.has(x.i)); return ps.length ? grupoMapa(k, ps.length, h('div', {}, ps.map(x => filaP(x)))) : null; };
    const fo = k => { const fs = de(k).map(i => F.get(i)).filter(Boolean).sort(porFecha); return fs.length ? grupoMapa(k, fs.length, h('div', {}, galeria(fs, null, l).filter(Boolean))) : null; };
    const vs = de('video'), vi = D.videos.filter(x => vs.includes(x.i));
    const ps = [per('birth'), per('death'), fo('photo'), fo('doc'), vi.length ? grupoMapa('video', vi.length, gVideos(vi)) : null].filter(Boolean);
    l.replaceChildren(h('div', {cls: 'cabl'}, h('b', {}, p ? p.n : 'Todo lo que hay en el mapa'), p && h('button', {onclick: () => elegir(null)}, 'Ver todo')), ...(ps.length ? ps : [h('p', {cls: 'gr'}, 'No hay nada de lo que elegiste mostrar.')]));
  };
  const elegir = n => { est.lug = n; est.mscr = 0; for (const [k, p] of puntos) k.getElement().classList.toggle('on', p.n === n); lista(); l.scrollTop = 0; };
  const marcas = () => {
    for (const [k] of puntos) k.remove(); puntos = [];
    for (const p of D.mapa) {
      const n = est.capas.reduce((a, k) => a + (p.q[k] || []).length, 0), s = Math.min(46, 26 + Math.sqrt(n) * 5); if (!n) continue;
      const k = L.marker([p.la, p.lo], {icon: L.divIcon({className: 'pt' + (p.n === est.lug ? ' on' : ''), html: String(n), iconSize: [s, s]}), alt: p.n}).addTo(lmap); k.getElement().style.lineHeight = s - 4 + 'px';
      k.on('click', () => elegir(p.n)); puntos.push([k, p]);
    }
  };
  const filtros = () => filas.replaceChildren(h('div', {cls: 'ch'}, Object.keys(LAB).map(k => { const on = est.capas.includes(k); return h('button', {cls: on ? 'on' : '', 'aria-pressed': String(on), onclick: () => {
    est.capas = on ? est.capas.filter(x => x !== k) : [...est.capas, k]; guardado('mapa_capas', est.capas); const x = filas.firstChild.scrollLeft; filtros(); filas.firstChild.scrollLeft = x;
    const p = D.mapa.find(q => q.n === est.lug); if (p && !est.capas.some(c => (p.q[c] || []).length)) est.lug = null; if (lmap) marcas(); lista(); }}, LAB[k][1]); })));
  l.addEventListener('scroll', () => { est.mscr = l.scrollTop; }, {passive: true});
  const sc = est.mscr || 0; main.replaceChildren(filas, m, asa, l); filtros(); finP = panel(asa, l, m, 'panel_mapa', .42); lista(); l.scrollTop = sc;
  const ro = new ResizeObserver(() => lmap && m.clientHeight > 40 && lmap.invalidateSize({pan: false})); ro.observe(m);
  cargarMapa().then(() => {
    if (!vivo) return;
    lmap = L.map(m, {zoomControl: false}); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 18, attribution: '&copy; OpenStreetMap'}).addTo(lmap);
    if (est.mv) lmap.setView(...est.mv); else lmap.fitBounds(D.mapa.map(p => [p.la, p.lo]), {padding: [34, 34], maxZoom: 12});  // antes que los puntos
    lmap.on('click', () => { if (est.lug) elegir(null); }); marcas();
  }, () => { m.replaceChildren(h('p', {cls: 'vac'}, 'El mapa necesita internet.')); });
}

// ---- editar: una ficha encima de todo; al guardar manda solo lo que cambió y cómo estaba antes (la PC no pisa lo que no coincide) ----
const puede = () => !!(D && 'des' in D);
const clave = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');  // (randomUUID exige https)
async function api(que, d) {
  let r; try { r = await fetch('/api/' + que, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(d)}); } catch (e) { throw Error('No se pudo llegar a la PC. Probá de nuevo.'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.error || 'La PC no contestó.'); return j;
}
async function deshacer(op) {
  try { await api('deshacer', {op}); await traer(); otraVez(); aviso('Cambio deshecho.'); return true; } catch (e) { aviso(e.message); return false; }
}
let ultimo = ['', ''];  // el mismo cambio, si se reintenta, lleva la misma clave: la PC no lo hace dos veces
async function manda(d) {  // true si se guardó; null si se arrepintió
  const s = JSON.stringify(d); if (ultimo[0] !== s) ultimo = [s, clave()]; const op = ultimo[1];
  let r = await api('guardar', {...d, op});
  if (r.avisos) { if (!confirm(r.avisos.map(x => '• ' + x).join('\n') + '\n\n¿Guardar igual?')) return null; r = await api('guardar', {...d, op, igual: true}); }
  ultimo = ['', '']; r.op = op; return r;
}
const listo = async (r, t) => { await traer(); otraVez(); aviso(t || 'Guardado.', 'Deshacer', () => deshacer(r.op)); };

function fueraEditor() { if (!E) return; E.fin(); E = null; $('#ed').hidden = true; $('#ed').replaceChildren(); }
async function cierraEditor() {  // desde un botón: también saca su paso del historial
  fueraEditor(); callado = true;
  await new Promise(ok => { addEventListener('popstate', ok, {once: true}); history.back(); setTimeout(ok, 700); }); callado = false;
}
function editor(titulo, cuerpo, cambio, guardar) {  // cambio() = ¿hay algo sin guardar?; guardar() → respuesta de manda()
  const ed = $('#ed'), vv = window.visualViewport, sigue = () => !cambio() || confirm('Hay cambios sin guardar. ¿Descartarlos?');
  const si = h('button', {cls: 'si', onclick: async () => {
    if (!cambio()) return cierraEditor(); si.disabled = true; document.activeElement?.blur();
    try { const r = await guardar(); if (r) { await cierraEditor(); await listo(r); if (r.fn) await r.fn(); else if (r.va) ir('/persona/' + r.va); } } catch (e) { aviso(e.message); } si.disabled = false;
  }}, 'Guardar');
  const mide = () => { ed.style.height = px(vv.height); ed.style.top = px(vv.offsetTop); };  // con el teclado abierto, lo que queda a la vista
  if (vv) { vv.addEventListener('resize', mide); vv.addEventListener('scroll', mide); }
  E = {sub: null, atras: () => { if (E.sub) { E.sub(); return false; } if (!sigue()) return false; fueraEditor(); return true; }, fin: () => { if (vv) { vv.removeEventListener('resize', mide); vv.removeEventListener('scroll', mide); } ed.style.height = ed.style.top = ''; }};
  ed.replaceChildren(h('div', {cls: 'b'}, h('button', {onclick: () => { if (sigue()) cierraEditor(); }}, 'Cancelar'), h('b', {}, titulo), si), h('div', {cls: 'cue'}, cuerpo));
  ed.hidden = false; history.pushState({n: paso, visor: 1}, '', aca);
  if (!quieto()) ed.animate([{opacity: 0}, {opacity: 1}], {duration: 180, easing: 'ease-out'});
}
// Lo ya cargado que coincide con lo que se escribe, debajo del campo. Solo entra si se toca; si no, queda lo escrito, igual que en la PC
function sugiere(i, lista) {
  const c = h('div', {cls: 'sug', role: 'group', 'aria-label': 'Sugerencias', hidden: true}), xs = lista.map(x => [x, norm(x)]), fuera_ = () => { c.hidden = true; };
  const pone = x => { i.value = x; i.dispatchEvent(new Event('input', {bubbles: true})); fuera_(); };
  const mira = () => {
    const t = norm(i.value.trimStart()); if (!t.trim()) return fuera_();
    const a = [], b = []; for (const [x, k] of xs) { if (k === t.trim()) { if (x !== i.value.trim()) a.unshift(x); } else if (k.startsWith(t)) a.push(x); else if (k.includes(' ' + t)) b.push(x); }
    const r = [...a, ...b].slice(0, 4); c.replaceChildren(...r.map(x => h('button', {type: 'button', onpointerdown: e => e.pointerType === 'mouse' && e.preventDefault(), onmousedown: e => e.preventDefault(), onclick: () => pone(x)}, x))); c.hidden = !r.length;
  };
  i.addEventListener('input', e => { if (e.isTrusted !== false || e.inputType) mira(); }); i.addEventListener('blur', () => setTimeout(() => document.activeElement !== i && !c.contains(document.activeElement) && fuera_(), 250)); return c;
}
function campo(t, v, op = {}) {  // op: largo, lista (sugerencias), duda, ej
  const i = op.largo ? h('textarea', {rows: 4}) : h('input', {type: 'text', autocomplete: 'off', placeholder: op.ej}); i.value = v || '';
  const ini = i.value, crece = () => { i.style.height = 'auto'; i.style.height = px(Math.max(110, i.scrollHeight + 2)); };
  if (op.largo) { i.addEventListener('input', crece); requestAnimationFrame(crece); }
  const d = op.duda != null && h('button', {cls: 'duda', type: 'button', 'aria-pressed': String(op.duda), onclick: () => d.setAttribute('aria-pressed', String(d.getAttribute('aria-pressed') !== 'true'))}, '? Sin confirmar');
  return {el: h('div', {cls: 'cam'}, h('span', {}, h('label', {}, t), d), i, op.lista && sugiere(i, op.lista)), i, val: () => i.value.trim(), toco: () => i.value !== ini, duda: () => !!d && d.getAttribute('aria-pressed') === 'true', nombra: () => i.setAttribute('aria-label', t)};
}
const ETI = {caption: 'Descripción', title: 'Título', name: 'Nombre', date: 'Fecha', place: 'Lugar', transcription: 'Transcripción', context: 'Contexto histórico'};
function campoSec(v) {  // sección de un recuerdo
  const i = h('select', {}, [[0, 'No clasificados'], ...D.secciones.map(s => [s.i, `${s.c} ${s.n}`])].map(([k, t]) => h('option', {value: k, selected: k === v}, t)));
  return {el: h('div', {cls: 'cam'}, h('span', {}, 'Sección'), i), i, val: () => +i.value, toco: () => +i.value !== v, nombra: () => i.setAttribute('aria-label', 'Sección')};
}
function camposDe(t, f) {
  const cs = Object.keys(f.c).map(k => [k, k === 'section_id' ? campoSec(f.c[k]) : campo(ETI[k], f.c[k], {largo: k === 'transcription' || k === 'context' || k === 'caption' && t !== 'f', lista: k === 'place' ? f.lu : k === 'caption' ? f.de : null, ej: k === 'date' ? '25/12/1930, 1930, c. 1920' : null})]);
  cs.forEach(c => c[1].nombra()); return cs;
}
async function edDatos(t, i) {  // foto o recuerdo, libro y video
  let f; try { f = await api('ficha', {t, i}); } catch (e) { return aviso(e.message); }
  if (E) return; const cs = camposDe(t, f), toc = () => cs.filter(c => c[1].toco());
  editor(t === 'f' ? F.get(i)?.r === 1 ? 'Datos del recuerdo' : 'Datos de la foto' : t === 'l' ? 'Datos del libro' : 'Datos del video', cs.map(c => c[1].el), () => toc().length > 0,
    () => manda({t, i, antes: Object.fromEntries(toc().map(([k]) => [k, f.c[k]])), ahora: Object.fromEntries(toc().map(([k, c]) => [k, c.val()]))}));
}
// Hoja por encima de la ficha (o de la tarjeta): devuelve lo elegido, o null
function encima(arma) {
  return new Promise(ok => {
    const ya = x => { s.remove(); if (E) E.sub = null; ok(x ?? null); }, s = h('div', {cls: 'sub'}); arma(s, ya); $('#ed').append(s); if (E) E.sub = () => ya(null);
  });
}
const opciones = (t, ops) => new Promise(ok => {  // menú de abajo
  const ya = x => { m.remove(); ok(x); }, m = h('div', {cls: 'tapa', onclick: e => { if (e.target === m) ya(null); }}, h('div', {cls: 'menu', role: 'menu'}, h('b', {}, t), h('div', {cls: 'lis'}, ops.filter(Boolean).map(([v, x]) => h('button', {onclick: () => ya(v)}, x))), h('button', {onclick: () => ya(null)}, 'Cancelar'))); document.body.append(m);
});
const elige = (t, fuera, op = {}) => encima((s, ya) => {
  const q = h('input', {type: 'search', placeholder: 'Buscar por nombre o apodo', 'aria-label': 'Buscar personas', autocomplete: 'off'}), l = h('div', {cls: 'cue'});
  const pinta = () => { const ws = norm(q.value).split(/\s+/).filter(Boolean), ps = D.personas.filter(p => !fuera.has(p.i) && ws.every(w => p.k.includes(w)));
    const fila = p => h('button', {cls: 'per', onclick: () => ya(p.i)}, av(p), h('div', {}, h('b', {}, p.n), h('div', {cls: 'gr'}, [p.ap, p.y].filter(Boolean).join(' · ')))), rec = !ws.length && (op.rec || []).filter(i => P.has(i) && !fuera.has(i)).slice(0, 8).map(i => fila(P.get(i)));
    l.replaceChildren(...[op.nueva && h('button', {cls: 'acc', onclick: () => ya('nueva')}, ic('mas'), 'Persona nueva'), rec && rec.length ? [h('h2', {}, 'Etiquetadas hace poco'), rec, h('h2', {}, 'Todas')] : [], ps.length ? ps.slice(0, 300).map(fila) : h('p', {cls: 'vac'}, 'No hay nadie con ese nombre.')].flat(9).filter(Boolean)); };
  q.addEventListener('input', pinta); s.append(h('div', {cls: 'cabl'}, h('b', {}, t), h('button', {onclick: () => ya(null)}, 'Cancelar')), q, l); pinta();
});
const TIPOS = ['Casamiento', 'Pareja', 'Unión de hecho', 'Otro'];
const relacion = (quien, r = ['Pareja', '', '', '']) => encima((s, ya) => {  // tipo, inicio, casamiento, fin
  const k = h('select', {'aria-label': 'Tipo'}, [...new Set([...TIPOS, r[0]])].filter(Boolean).map(x => h('option', {value: x, selected: x === r[0]}, x)));
  const c = [campo('Inicio de la relación', r[1]), campo('Fecha de casamiento', r[2]), campo('Fin de la relación', r[3], {ej: 'Si terminó (separación, divorcio)'})]; c.forEach(x => x.nombra());
  s.append(h('div', {cls: 'cabl'}, h('b', {}, 'Pareja con ' + quien), h('button', {onclick: () => ya(null)}, 'Cancelar')), h('div', {cls: 'cue'}, h('div', {cls: 'cam'}, h('span', {}, 'Tipo'), k), c.map(x => x.el),
    h('button', {cls: 'bt', onclick: () => ya([c[1].val() ? 'Casamiento' : k.value, ...c.map(x => x.val())])}, 'Aceptar')));
});
const amistad = (quien, r = ['', ''], ori) => encima((s, ya) => {
  const c = [campo('De dónde se conocen', r[0], {lista: ori || ['Escuela', 'Trabajo', 'Barrio', 'Club', 'Universidad', 'Servicio militar', 'Vacaciones', 'Otros amigos']}), campo('Desde cuándo', r[1])]; c.forEach(x => x.nombra());
  s.append(h('div', {cls: 'cabl'}, h('b', {}, 'Amistad con ' + quien), h('button', {onclick: () => ya(null)}, 'Cancelar')), h('div', {cls: 'cue'}, c.map(x => x.el), h('button', {cls: 'bt', onclick: () => ya(c.map(x => x.val()))}, 'Aceptar')));
});
const quien = i => P.get(i)?.n || 'esta persona';
async function edPersona(id, pre = {}) {  // pre: lo que ya viene puesto al agregar un pariente nuevo {c, pj, hi, hm, am, de}
  let f; try { f = await api('ficha', {t: 'p', i: id}); } catch (e) { return aviso(e.message); }
  if (E) return; const c = f.c, n = {...c, ...pre.c}, du = k => c.uncertain_fields.includes(k), fe = '25/12/1930, 1930, c. 1920';
  const S = {pj: [...f.pj, ...(pre.pj || [])], hi: [...f.hi, ...(pre.hi || [])], hm: [...f.hm, ...(pre.hm || [])], am: [...f.am, ...(pre.am || [])], father_id: n.father_id, mother_id: n.mother_id};
  const I = {name: campo('Nombre', c.name, {duda: du('name')}), surname: campo('Apellido', c.surname, {duda: du('surname'), lista: f.ap}), nickname: campo('Apodos (varios: separalos con coma)', c.nickname, {duda: du('nickname')}),
    birth_date: campo('Fecha', c.birth_date, {duda: du('birth_date'), ej: fe}), birth_place: campo('Lugar', c.birth_place, {duda: du('birth_place'), lista: f.lu}),
    death_date: campo('Fecha', c.death_date, {duda: du('death_date'), ej: fe}), death_place: campo('Lugar', c.death_place, {duda: du('death_place'), lista: f.lu}), notes: campo('Notas', c.notes, {largo: true}), bio: campo('Biografía', c.bio, {largo: true})};
  for (const k in I) I[k].nombra(); for (const [k, t] of [['birth_date', 'Fecha de nacimiento'], ['birth_place', 'Lugar de nacimiento'], ['death_date', 'Fecha de fallecimiento'], ['death_place', 'Lugar de fallecimiento']]) I[k].i.setAttribute('aria-label', t);
  const sx = h('select', {'aria-label': 'Sexo'}, [['', ''], ['F', 'Femenino'], ['M', 'Masculino'], ['O', 'Otro']].map(([v, t]) => h('option', {value: v, selected: v === n.sex}, t)));
  const fa = h('input', {type: 'checkbox', checked: !!c.deceased}), apaga = () => { I.death_date.i.disabled = fa.checked; }; fa.addEventListener('change', apaga); apaga();
  const fam = h('div'), ids = l => l.map(x => Array.isArray(x) ? x.length === 3 && Array.isArray(x[2]) ? x[1] : x[0] : x), todos = k => new Set([id, ...ids(S[k])]);
  const fila = (i, nota, toca, saca, t) => h('div', {cls: 'vin'}, h('button', {onclick: toca || (() => 0), type: 'button'}, h('b', {}, quien(i)), h('div', {cls: 'gr'}, nota)), saca && h('button', {cls: 'x', type: 'button', 'aria-label': 'Quitar', onclick: () => { if (confirm(`¿Quitar a ${quien(i)} de ${t}? (No se elimina a la persona.)`)) { saca(); pinta(); } }}, '✕'));
  const suma = (t, fn) => h('button', {cls: 'acc', type: 'button', onclick: async () => { await fn(); pinta(); }}, ic('mas'), t);
  const pinta = () => fam.replaceChildren(...[
    [['father_id', 'Padre', 'su padre'], ['mother_id', 'Madre', 'su madre']].map(([k, t, tt]) => { const otro = async () => { const x = await elige(t, new Set([id, S.father_id, S.mother_id, ...S.hi])); if (x) { S[k] = x; pinta(); } };
      return [h('h2', {}, t), S[k] && P.has(S[k]) ? fila(S[k], 'Tocá para cambiar', otro, () => { S[k] = 0; }, 'ser ' + tt) : suma('Elegir', otro)]; }),
    h('h2', {}, 'Parejas'), S.pj.map((x, j) => fila(x[1], [x[2][0], x[2][2] && 'casados ' + x[2][2], [x[2][1], x[2][3]].filter(Boolean).join(' – ')].filter(Boolean).join(' · '), async () => { const r = await relacion(quien(x[1]), x[2]); if (r) { S.pj[j] = [x[0], x[1], r]; pinta(); } }, () => S.pj.splice(j, 1), 'las parejas')),
    suma('Agregar pareja', async () => { const x = await elige('Agregar pareja', todos('pj')), r = x && await relacion(quien(x)); if (r) S.pj.push([0, x, r]); }),
    h('h2', {}, 'Hijos'), S.hi.map((x, j) => fila(x, P.get(x)?.y, null, () => S.hi.splice(j, 1), 'los hijos')), suma('Agregar hijo o hija', async () => { const x = await elige('Agregar hijo o hija', new Set([...todos('hi'), S.father_id, S.mother_id])); if (x) S.hi.push(x); }),
    h('h2', {}, 'Hermanos'), S.hm.map((x, j) => { const d = f.hd.includes(x); return fila(x, d ? 'Por padre o madre en común' : P.get(x)?.y, null, !d && (() => S.hm.splice(j, 1)), 'los hermanos'); }), suma('Agregar hermano o hermana', async () => { const x = await elige('Agregar hermano o hermana', todos('hm')); if (x) S.hm.push(x); }),
    h('h2', {}, 'Amigos'), S.am.map((x, j) => fila(x[0], [x[1], x[2] && 'desde ' + x[2]].filter(Boolean).join(', ') || 'Tocá para agregar detalles', async () => { const r = await amistad(quien(x[0]), x.slice(1), f.ori); if (r) { S.am[j] = [x[0], ...r]; pinta(); } }, () => S.am.splice(j, 1), 'los amigos')),
    suma('Agregar amigo o amiga', async () => { const x = await elige('Agregar amigo o amiga', todos('am')); if (x) S.am.push([x, '', '']); })].flat(9).filter(Boolean));
  const arma = () => {  // solo lo que cambió
    const antes = {}, ahora = {}, pone = (k, v) => { antes[k] = c[k]; ahora[k] = v; }, v = {}, mete = (k, x) => { if (x.length) v[k] = x; }, ig = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    for (const k in I) if (I[k].toco()) pone(k, I[k].val());
    const un = Object.keys(I).filter(k => I[k].duda()).sort(); if (!ig(un, c.uncertain_fields)) pone('uncertain_fields', un);
    if (sx.value !== c.sex) pone('sex', sx.value); if (+fa.checked !== c.deceased) pone('deceased', +fa.checked); for (const k of ['father_id', 'mother_id']) if (S[k] !== c[k]) pone(k, S[k]);
    mete('pj+', S.pj.filter(x => !x[0]).map(x => [x[1], x[2]])); mete('pj-', f.pj.filter(x => !S.pj.some(y => y[0] === x[0])).map(x => x[0])); mete('pj~', S.pj.map(y => [f.pj.find(x => x[0] === y[0]), y]).filter(([a, b]) => a && !ig(a[2], b[2])).map(([a, b]) => [a[0], a[2], b[2]]));
    for (const k of ['hi', 'hm']) { mete(k + '+', S[k].filter(x => !f[k].includes(x))); mete(k + '-', f[k].filter(x => !S[k].includes(x))); }
    mete('am+', S.am.filter(x => !f.am.some(y => ig(x, y)))); mete('am-', f.am.filter(x => !S.am.some(y => y[0] === x[0])).map(x => x[0]));
    return {t: 'p', i: id, antes, ahora, v};
  }, nada = JSON.stringify(arma());
  pinta();
  const borrar = id && h('button', {cls: 'bt pel', type: 'button', onclick: async () => {
    if (!confirm(`¿Eliminar a ${quien(id)}? Sus fotos no se borran. Después podés deshacerlo.`)) return;
    const op = clave(); try { await api('borrar', {i: id, op}); } catch (e) { return aviso(e.message); }
    await cierraEditor(); if (V) { cerrarVisor(); } aca = camino[paso] = '#/personas'; history.replaceState({n: paso}, '', aca); await listo({op}, 'Persona eliminada.'); dibujar();
  }}, 'Eliminar persona');
  editor(id ? quien(id) : 'Nueva persona', [h('h2', {}, 'Identidad'), I.name.el, I.surname.el, I.nickname.el, h('div', {cls: 'cam'}, h('span', {}, 'Sexo'), sx), h('h2', {}, 'Nacimiento'), I.birth_date.el, I.birth_place.el, h('h2', {}, 'Fallecimiento'), h('label', {cls: 'til'}, fa, 'Fallecido (fecha desconocida)'), I.death_date.el, I.death_place.el,
    fam, h('h2', {}, 'Notas y biografía'), I.notes.el, I.bio.el, borrar], () => JSON.stringify(arma()) !== nada, async () => {
    const d = arma(); if (d.v['hi+'] && !'MF'.includes(sx.value || '-')) { const r = await opciones('Para los hijos, ¿esta persona es...?', [['father_id', 'Padre'], ['mother_id', 'Madre']]); if (!r) return null; d.col = r; }
    const r = await manda(d); if (r && pre.luego) r.fn = () => pre.luego(r.i); else if (r && !id && !pre.de) r.va = r.i; return r;
  });
}
async function pariente(p) {  // desde la tarjeta: a quién agregar y si ya está en el árbol o es alguien nuevo
  const q = await opciones('Agregar a ' + p.n, [!p.pa && ['pa', 'Padre'], !p.ma && ['ma', 'Madre'], ['pj', 'Pareja'], ['hi', 'Hijo o hija'], ['hm', 'Hermano o hermana'], ['am', 'Amigo o amiga']]); if (!q) return;
  const nueva = await opciones('¿Quién es?', [[1, 'Una persona nueva'], [2, 'Alguien que ya está en el árbol']]); if (!nueva) return;
  let yo = {F: 'mother_id', M: 'father_id'}[p.s], padres = {};
  if (q === 'hi') {
    if (!yo && !(yo = await opciones(`${p.n} es...`, [['father_id', 'El padre'], ['mother_id', 'La madre']]))) return;
    const ps = (p.pj || []).map(x => x[0]), o = ps.length ? await opciones(yo === 'father_id' ? '¿Quién es la madre?' : '¿Quién es el padre?', [...ps.map(i => [i, quien(i)]), [-1, 'Otra persona o no se sabe']]) : -1; if (!o) return;
    padres = {[yo]: p.i, ...(o > 0 ? {[yo === 'father_id' ? 'mother_id' : 'father_id']: o} : {})};
  }
  if (nueva === 1) {
    const otro = q === 'pa' ? p.ma : p.pa;
    return edPersona(0, {de: p.i, ...({pa: {c: {sex: 'M'}, hi: [p.i]}, ma: {c: {sex: 'F'}, hi: [p.i]}, pj: {pj: [[0, p.i, ['Pareja', '', '', '']]]}, hi: {c: padres}, am: {am: [[p.i, '', '']]},
      hm: p.pa || p.ma ? {c: {father_id: p.pa || 0, mother_id: p.ma || 0}} : {hm: [p.i]}}[q]), ...((q === 'pa' || q === 'ma') && otro ? {pj: [[0, otro, ['Pareja', '', '', '']]]} : {})});
  }
  const ed = $('#ed'); ed.replaceChildren(); ed.hidden = false; history.pushState({n: paso, visor: 1}, '', aca); E = {sub: null, atras: () => { E.sub && E.sub(); fueraEditor(); return true; }, fin: () => 0};
  let x = null, r = null;
  try {
    x = await elige({pa: 'Elegir al padre', ma: 'Elegir a la madre', pj: 'Elegir a la pareja', hi: 'Elegir al hijo o la hija', hm: 'Elegir al hermano o la hermana', am: 'Elegir al amigo o la amiga'}[q], new Set([p.i, p.pa, p.ma, ...(p.hi || []), ...(p.hm || []), ...(p.pj || []).map(y => y[0]), ...(p.am || []).map(y => y[0])].slice(0, 99999)));
    const rel = x && q === 'pj' ? await relacion(quien(x)) : 1;
    if (x && rel) {
      const d = {t: 'p', i: p.i, antes: {}, ahora: {}, v: {}}, k = P.get(x);
      if (q === 'pa' || q === 'ma') { const c = q === 'pa' ? 'father_id' : 'mother_id'; d.antes[c] = 0; d.ahora[c] = x; }
      if (q === 'pj') d.v['pj+'] = [[x, rel]]; if (q === 'hm') d.v['hm+'] = [x]; if (q === 'am') d.v['am+'] = [[x, '', '']];
      if (q === 'hi') { d.i = x; for (const c in padres) { const ya = c === 'father_id' ? k.pa : k.ma; if (ya && ya !== padres[c]) throw Error(`${k.n} ya tiene a ${quien(ya)} como ${c === 'father_id' ? 'padre' : 'madre'}. Se cambia desde su ficha.`); d.antes[c] = ya || 0; d.ahora[c] = padres[c]; } }
      r = await manda(d);
    }
  } catch (e) { aviso(e.message); }
  if (E) await cierraEditor(); if (r) await listo(r);
}

// ---- subir fotos: van de a una a una carpeta de paso y al final entran juntas al árbol (un solo «Deshacer») ----
const puedeF = () => !!(D && D.sube);
function eligeFotos(clase, sec, quienes) {  // se llama directo desde un toque: si no, el iPhone no abre el selector
  const i = h('input', {type: 'file', multiple: true, accept: 'image/jpeg,image/png,image/webp', hidden: true});  // así el iPhone convierte las suyas a JPEG
  i.addEventListener('change', () => { const fs = [...i.files]; i.remove(); if (fs.length) subeFotos(fs, clase, sec, quienes); }); i.addEventListener('cancel', () => i.remove());
  document.body.append(i); i.click();
}
async function subeUna(f, corte) {
  for (let n = 0; ; n++) {
    try {
      const r = await fetch(`/api/subir?n=${encodeURIComponent(f.name)}&t=${f.lastModified || 0}`, {method: 'POST', headers: {'Content-Type': 'application/octet-stream'}, body: f, signal: corte.signal}), j = await r.json();
      if (r.ok) return j.k; if (r.status < 500) return {error: j.error}; throw 0;
    } catch (e) { if (corte.signal.aborted) return null; if (n < 2) { await new Promise(ok => setTimeout(ok, 1500)); continue; } if (!confirm(`No se pudo mandar «${f.name}»: se cortó la conexión con la PC.\n\n¿Probar de nuevo? (Si no, se saltea.)`)) return {error: 'No se pudo mandar.'}; n = 0; }
  }
}
async function subeFotos(fs, clase, sec, quienes) {
  if (fs.length > 200) { aviso('Se pueden subir hasta 200 por vez.'); return; }
  const corte = new AbortController(), t = h('b', {}), b = h('i'), m = h('div', {cls: 'tapa'}, h('div', {cls: 'menu', role: 'status'}, t, h('div', {cls: 'barra'}, b), h('p', {cls: 'gr'}, 'No cierres la app ni bloquees el teléfono hasta que termine.'), h('button', {onclick: () => corte.abort()}, 'Cancelar')));
  document.body.append(m); const lote = [], mal = []; let r = null;
  for (let n = 0; n < fs.length && !corte.signal.aborted; n++) {
    t.textContent = `Subiendo ${n + 1} de ${fs.length}...`; b.style.width = 100 * n / fs.length + '%';
    const k = fs[n].size > 80e6 ? {error: 'Es demasiado grande.'} : await subeUna(fs[n], corte); if (typeof k === 'string') lote.push(k); else if (k) mal.push(`${fs[n].name}: ${k.error}`);
  }
  if (!corte.signal.aborted && lote.length) {
    t.textContent = 'Guardando en el árbol...'; b.style.width = '100%'; const d = {clase, lote, sec: sec || 0, quienes: quienes || [], op: clave()};
    for (let n = 0; !r; n++) try { r = await api('cargar', d); r.op = d.op; } catch (e) { if (n > 1) { mal.push(e.message); break; } await new Promise(ok => setTimeout(ok, 1500)); }
  }
  m.remove(); if (corte.signal.aborted) return aviso('No se subió ninguna foto.');
  if (mal.length) alert('No se pudieron subir:\n' + mal.slice(0, 8).join('\n') + (mal.length > 8 ? `\n... y ${mal.length - 8} más` : ''));
  if (!r) return; const c = clase === 'doc' ? ['recuerdo', 'recuerdos'] : ['foto', 'fotos'];
  await traer(); if (!V) abrirVisor(r.ids.map(f => ({f, t: r.nuevas ? 'Nuevas' : ''})), 0, false, true);
  aviso([r.nuevas ? `${r.nuevas === 1 ? 'Se subió' : 'Se subieron'} ${plural(r.nuevas, ...c)}.` : '', r.ya ? `${r.ya} ya ${r.ya === 1 ? 'estaba' : 'estaban'} en el árbol.` : '', r.parecidas ? `${r.parecidas} se ${r.parecidas === 1 ? 'parece' : 'parecen'} a otras ya cargadas.` : ''].filter(Boolean).join(' '), (r.nuevas || (quienes || []).length) && 'Deshacer', () => deshacer(r.op));
}
// ---- etiquetar y foto de perfil ----
async function conHoja(fn) {  // hojas sueltas (elegir persona, recortar) sin una ficha abierta debajo
  const ed = $('#ed'); ed.replaceChildren(); ed.hidden = false; history.pushState({n: paso, visor: 1}, '', aca);
  const yo = E = {sub: null, atras: () => { const s = E.sub; s && s(); fueraEditor(); return true; }, fin: () => 0}; let r = null;
  try { r = await fn(); } finally { if (E === yo) await cierraEditor(); } return r;
}
async function hace(que, d, t) {  // un cambio de un toque
  const op = clave(); for (let n = 0; ; n++) try { await api(que, {...d, op}); break; } catch (e) { if (n || !/llegar|ocupad/.test(e.message)) { aviso(e.message); return false; } }
  await listo({op}, t); return true;
}
const recorta = (f, quien_, ini, centro) => encima((s, ya) => {  // la foto se mueve debajo de un cuadro fijo
  const im = h('img', {src: img('p', f.i, 'l', f.v), alt: '', draggable: 'false'}), ven = h('div', {cls: 'ven'}), z = h('div', {cls: 'rec'}, im, ven), v = {x: 0, y: 0, z: 1}; let w = 0, a = 0, S = 0, l = 0, t = 0;
  const pon = () => { if (!w) return; const lim = (p, c, n) => Math.min(c, Math.max(c + S - n * v.z, p)); v.x = lim(v.x, l, w); v.y = lim(v.y, t, a); im.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`; };
  const arma = () => {
    const W = z.clientWidth, H = z.clientHeight; if (!W || !im.naturalWidth) return; S = Math.min(W, H) - 36; l = (W - S) / 2; t = (H - S) / 2; Object.assign(ven.style, {left: px(l), top: px(t), width: px(S), height: px(S)});
    const k = S / Math.min(im.naturalWidth, im.naturalHeight); w = im.naturalWidth * k; a = im.naturalHeight * k; im.style.width = px(w); im.style.height = px(a);
    if (ini) { v.z = Math.max(1, S / ((ini[2] - ini[0]) * w)); v.x = l - ini[0] * w * v.z; v.y = t - ini[1] * a * v.z; } else { const [cx, cy] = centro || [.5, .5]; v.z = centro ? 1 / .35 : 1 / .6; v.x = l + S / 2 - cx * w * v.z; v.y = t + S / 2 - cy * a * v.z; } pon();
  };
  dedos(z, v, {min: 1, max: 20, cambio: pon, doble: (x, y, zo) => zo(x, y, v.z * 1.6)}); im.addEventListener('load', arma);
  const val = () => { const c = [(l - v.x) / (w * v.z), (t - v.y) / (a * v.z), (l + S - v.x) / (w * v.z), (t + S - v.y) / (a * v.z)]; return c.map(x => Math.max(0, Math.min(1, x))); };
  s.classList.add('osc'); s.append(h('div', {cls: 'cabl'}, h('b', {}, 'Foto de perfil de ' + quien_), h('button', {onclick: () => ya(null)}, 'Cancelar')), h('p', {cls: 'gr'}, 'Mové la foto con un dedo y agrandala con dos.'), z,
    h('div', {cls: 'pie'}, h('button', {cls: 'bt s', onclick: () => ya({c: null})}, 'Usar la foto entera'), h('button', {cls: 'bt', onclick: () => w && ya({c: val()})}, 'Usar este recorte')));
});
async function fotoPerfil(f) {
  const q = [...new Set((f.q || []).map(x => x[0]))].filter(i => P.has(i)); let x = q.length ? await opciones('¿Foto de perfil de quién?', [...q.map(i => [i, quien(i) + (P.get(i).af === f.i ? ' (es la actual)' : '')]), [-1, 'Otra persona...']]) : -1; if (!x) return;
  if (x === -1) x = await conHoja(() => elige('Foto de perfil de...', new Set())); if (!x) return;
  const p = P.get(x), era = p.af || 0;
  if (era === f.i) { const o = await opciones(p.n, [[1, 'Ajustar el recorte'], [2, 'Sacarla de foto de perfil']]); if (!o) return; if (o === 2) return hace('perfil', {p: x, f: 0, recorte: null, antes: era}, 'Se sacó la foto de perfil.'); }
  else if (era && !confirm(`${p.n} ya tiene foto de perfil. ¿Cambiarla por esta?`)) return;
  const e = (f.q || []).find(y => y[0] === x && y[1] != null), r = await conHoja(() => recorta(f, p.n, era === f.i ? p.ac : null, e && [e[1], e[2]]));
  if (r) await hace('perfil', {p: x, f: f.i, recorte: r.c, antes: era}, 'Foto de perfil guardada.');
}
async function etiqueta(f, xy) {  // elige a alguien y lo marca; «Persona nueva» la crea primero
  const ya = new Set((f.q || []).filter(x => !xy || x[1] != null).map(x => x[0])), pon = i => hace('etiqueta', {f: f.i, p: i, xy, quitar: false}, `${quien(i)}: etiqueta guardada.`);
  const x = await conHoja(() => elige(xy ? '¿Quién es?' : '¿Quién aparece?', ya, {rec: D.rec, nueva: true})); if (x === 'nueva') return edPersona(0, {luego: pon}); if (x) await pon(x);
}

// ---- girar y recortar: se elige acá y lo hace la PC sobre la foto en su tamaño real ----
const puede4 = () => !!(D && D.t4);
const hojaCorte = (f, cara) => encima((s, ya) => {
  const im = h('img', {src: img(cara, f.i, 'l', f.v), alt: '', draggable: 'false', style: 'transform-origin:50% 50%'}), cj = h('div', {cls: 'cor', hidden: true}, h('i'), h('i'), h('i'), h('i')), z = h('div', {cls: 'rec'}, im, cj);
  let g = 0, b = [0, 0, 1, 1], W = 0, H = 0, L = 0, T = 0, ag = null, tg = 0;  // b: lo que queda, en fracciones de la foto ya girada
  const entera = () => b.every((v, k) => Math.abs(v - (k > 1)) < .003), giro = () => (g % 360 + 360) % 360;
  const pon = () => {
    const zw = z.clientWidth, zh = z.clientHeight, nw = im.naturalWidth, nh = im.naturalHeight; if (!zw || !nw) return; const ac = giro() % 180, rw = ac ? nh : nw, rh = ac ? nw : nh, k = Math.min((zw - 44) / rw, (zh - 30) / rh);
    W = rw * k; H = rh * k; L = (zw - W) / 2; T = (zh - H) / 2; Object.assign(im.style, {width: px(nw * k), height: px(nh * k), transform: `translate(${(zw - nw * k) / 2}px,${(zh - nh * k) / 2}px) rotate(${g}deg)`});
    Object.assign(cj.style, {left: px(L + b[0] * W), top: px(T + b[1] * H), width: px((b[2] - b[0]) * W), height: px((b[3] - b[1]) * H)}); cj.hidden = false; si.disabled = !giro() && entera();
  };
  const gira = d => { g += d; b = d > 0 ? [1 - b[3], b[0], 1 - b[1], b[2]] : [b[1], 1 - b[2], b[3], 1 - b[0]]; if (!quieto()) { z.classList.add('gi'); clearTimeout(tg); tg = setTimeout(() => z.classList.remove('gi'), 260); } pon(); };
  z.addEventListener('pointerdown', e => {
    if (ag || !W) return; const r = z.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, x0 = L + b[0] * W, y0 = T + b[1] * H, x1 = L + b[2] * W, y1 = T + b[3] * H, t = 30;
    if (x < x0 - t || x > x1 + t || y < y0 - t || y > y1 + t) return;
    const tx = Math.min(t, (x1 - x0) / 3), ty = Math.min(t, (y1 - y0) / 3), l = x - x0 < tx, d = x1 - x < tx, a = y - y0 < ty, j = y1 - y < ty;  // con un recuadro chico, el medio lo sigue moviendo
    ag = {id: e.pointerId, x, y, b: b.slice(), l, d, a, j, m: !(l || d || a || j)}; try { z.setPointerCapture(e.pointerId); } catch (x_) { /* ya se levantó */ } e.preventDefault();
  });
  z.addEventListener('pointermove', e => {
    if (!ag || e.pointerId !== ag.id) return; const r = z.getBoundingClientRect(), dx = (e.clientX - r.left - ag.x) / W, dy = (e.clientY - r.top - ag.y) / H, o = ag.b, lim = (v, a, c) => Math.max(a, Math.min(c, v)), mx = Math.min(1, 44 / W), my = Math.min(1, 44 / H);
    if (ag.m) { const p = lim(dx, -o[0], 1 - o[2]), q = lim(dy, -o[1], 1 - o[3]); b = [o[0] + p, o[1] + q, o[2] + p, o[3] + q]; }
    else b = [ag.l ? lim(o[0] + dx, 0, o[2] - mx) : o[0], ag.a ? lim(o[1] + dy, 0, o[3] - my) : o[1], ag.d ? lim(o[2] + dx, o[0] + mx, 1) : o[2], ag.j ? lim(o[3] + dy, o[1] + my, 1) : o[3]];
    pon();
  });
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(k, e => { if (ag && e.pointerId === ag.id) ag = null; });
  const si = h('button', {cls: 'bt', disabled: true, onclick: () => ya({giro: giro(), recorte: entera() ? null : b.map(v => Math.max(0, Math.min(1, v)))})}, 'Guardar');
  im.addEventListener('load', pon); new ResizeObserver(pon).observe(z); s.classList.add('osc');
  s.append(h('div', {cls: 'cabl'}, h('b', {}, cara === 'b' ? 'Recortar o girar el dorso' : 'Recortar o girar'), h('button', {onclick: () => ya(null)}, 'Cancelar')), h('p', {cls: 'gr'}, 'Arrastrá los bordes o las esquinas: lo de afuera se descarta.'), z,
    h('div', {cls: 'pie'}, h('button', {cls: 'bt s cu4', 'aria-label': 'Girar a la izquierda', onclick: () => gira(-90)}, ic('izq')), h('button', {cls: 'bt s cu4', 'aria-label': 'Girar a la derecha', onclick: () => gira(90)}, ic('der')), h('button', {cls: 'bt s', onclick: () => { b = [0, 0, 1, 1]; pon(); }}, 'Toda'), si));
});
async function cortaFoto(f, cara) {
  const r = await conHoja(() => hojaCorte(f, cara)); if (!r) return; aviso('Guardando la foto...');
  await hace('editar', {f: f.i, dorso: cara === 'b', giro: r.giro, recorte: r.recorte, v: f.v}, 'Foto guardada.');
}

// ---- álbumes: las fotos nunca se borran, solo entran o salen ----
const album = (que, a, n, fotos, t) => hace('album', {que, a, n, fotos}, t);
const deAlbumes = f => { const as = D.albumes.filter(a => a.f.includes(f.i)); return as.length ? h('p', {cls: 'gr alb'}, as.length === 1 ? 'En el álbum ' : 'En los álbumes ', as.map((a, k) => [k ? ', ' : '', h('button', {'data-m': 'a' + a.i, onclick: () => ir('/album/' + a.i)}, a.n)])) : null; };
const pideNombre = (t, v, bot) => conHoja(() => encima((s, ya) => {
  const c = campo('Nombre del álbum', v), va = () => { const x = c.val(); if (!x) return c.i.focus(); if (x === v) return ya(null); if (D.albumes.some(a => norm(a.n) === norm(x) && a.n !== v)) return aviso(`Ya hay un álbum llamado «${x}».`); ya(x); }; c.nombra(); c.i.addEventListener('keydown', e => { if (e.key === 'Enter') va(); });
  s.append(h('div', {cls: 'cabl'}, h('b', {}, t), h('button', {onclick: () => ya(null)}, 'Cancelar')), h('div', {cls: 'cue'}, c.el, h('button', {cls: 'bt', onclick: va}, bot)));
}));
const marcaFotos = (t, fs, bot) => conHoja(() => encima((s, ya) => {  // elegir varias; lo marcado se conserva al buscar
  const si = new Set(), q = h('input', {type: 'search', placeholder: 'Buscar por persona, lugar o texto', 'aria-label': 'Buscar fotos', autocomplete: 'off'}), l = h('div', {cls: 'cue'}), b = h('button', {cls: 'bt', disabled: true, onclick: () => ya([...si])}); let ob = null, tt = 0;
  const cuenta = () => { b.disabled = !si.size; b.textContent = si.size ? `${bot} ${plural(si.size, 'foto', 'fotos')}` : 'Tocá las fotos que quieras'; };
  const una = f => { const e = h('button', {cls: 'ft', 'aria-pressed': String(si.has(f.i)), 'aria-label': f.d || 'Foto', onclick: () => { if (!si.delete(f.i)) si.add(f.i); e.setAttribute('aria-pressed', String(si.has(f.i))); cuenta(); }}, h('img', {src: img('p', f.i, 's', f.v), loading: 'lazy', decoding: 'async', alt: ''})); return e; };
  const pinta = () => {
    ob?.disconnect(); const xs = filtra(fs, q.value), g = h('div', {cls: 'gal'}), fin = h('div', {style: 'height:1px'}); let n = 0;
    const mas = () => { g.append(...xs.slice(n, n + 60).map(una)); n += 60; if (n >= xs.length) { ob.disconnect(); fin.remove(); } };
    ob = new IntersectionObserver(e => { if (e[0].isIntersecting) mas(); }, {root: l, rootMargin: '900px'}); l.replaceChildren(...(xs.length ? [g, fin] : [h('p', {cls: 'vac'}, 'No hay fotos para mostrar.')])); l.scrollTop = 0; mas(); if (n < xs.length) ob.observe(fin);
  };
  q.addEventListener('input', () => { clearTimeout(tt); tt = setTimeout(pinta, 180); }); cuenta();
  s.append(h('div', {cls: 'cabl'}, h('b', {}, t), h('button', {onclick: () => ya(null)}, 'Cancelar')), q, l, h('div', {cls: 'pie'}, b)); pinta();
}));
const ordenF = fs => fs.sort(est.po === 'fecha' ? porFecha : (a, b) => b.i - a.i), deGaleria = fuera => ordenF(D.fotos.filter(f => libre(f) && f.r !== 1 && !fuera.has(f.i)));
async function nuevoAlbum() {
  const n = await pideNombre('Álbum nuevo', '', 'Elegir las fotos'); if (!n) return; const fs = await marcaFotos(`Fotos para «${n}»`, deGaleria(new Set()), 'Agregar'); if (!fs) return;
  if (await album('agregar', 0, n, fs, `Álbum «${n}» creado.`)) { const a = D.albumes.find(x => x.n === n); if (a && !V) ir('/album/' + a.i); }
}
async function aAlbum(f) {
  const x = await opciones('¿A qué álbum?', [[-1, 'Álbum nuevo...'], ...D.albumes.map(a => [a.i, a.n + (a.f.includes(f.i) ? ' (ya está: tocá para quitarla)' : '')])]); if (!x) return;
  if (x === -1) { const n = await pideNombre('Álbum nuevo', '', 'Crear'); if (n) await album('agregar', 0, n, [f.i], `Álbum «${n}» creado con esta foto.`); return; }
  const a = D.albumes.find(y => y.i === x); if (!a) return;
  if (!a.f.includes(f.i)) await album('agregar', x, '', [f.i], `Agregada a «${a.n}».`); else if (confirm(`¿Quitar esta foto del álbum «${a.n}»? La foto no se borra.`)) await album('quitar', x, '', [f.i], `Quitada de «${a.n}».`);
}
async function edAlbum(a, abrir) {
  const x = await opciones(a.n, [abrir && [5, 'Abrir'], [1, 'Agregar fotos'], a.f.length && [2, 'Quitar fotos'], [3, 'Cambiar el nombre'], [4, 'Eliminar el álbum']]);
  if (x === 5) ir('/album/' + a.i);
  if (x === 1) { const fs = await marcaFotos(`Agregar a «${a.n}»`, deGaleria(new Set(a.f)), 'Agregar'); if (fs) await album('agregar', a.i, '', fs, `${plural(fs.length, 'foto agregada', 'fotos agregadas')}.`); }
  if (x === 2) { const fs = await marcaFotos(`Quitar de «${a.n}»`, a.f.map(i => F.get(i)).filter(Boolean).sort(porFecha), 'Quitar'); if (fs && confirm(`¿Quitar ${plural(fs.length, 'foto', 'fotos')} del álbum? No se ${fs.length === 1 ? 'borra' : 'borran'} del árbol.`)) await album('quitar', a.i, '', fs, `${plural(fs.length, 'foto quitada', 'fotos quitadas')} del álbum.`); }
  if (x === 3) { const n = await pideNombre('Cambiar el nombre', a.n, 'Guardar'); if (n) await album('nombre', a.i, n, [], 'Nombre guardado.'); }
  if (x === 4 && confirm(`¿Eliminar el álbum «${a.n}»? ${a.f.length === 1 ? 'Su foto no se borra' : `Sus ${a.f.length} fotos no se borran`} del árbol.`)) { const u = '#/album/' + a.i; if (await album('borrar', a.i, '', [], 'Álbum eliminado.') && aca === u && !V) { atras(); } }
}

// ---- estadísticas y línea de tiempo: las calcula la PC, con las mismas cuentas que allá ----
let pedido4 = null;
async function pide(que, d, pinta) {  // lo último que se sabía y, si el árbol cambió, lo nuevo sin mover la pantalla
  const k = que + JSON.stringify(d), yo = aca, c = pedido4; if (c && c.k === k) { pinta(c.r); if (c.D === D) return; } else main.replaceChildren(h('p', {cls: 'vac'}, 'Calculando...'));
  const de = D; let r; try { r = await api(que, d); } catch (e) { if (aca === yo && !(c && c.k === k)) main.replaceChildren(h('div', {cls: 'vac'}, h('p', {}, e.message), h('button', {cls: 'bt', onclick: () => dibujar()}, 'Probar de nuevo'))); return; }
  pedido4 = {k, D: de, r}; if (aca !== yo) return; const y = c && c.k === k ? main.scrollTop : pos[yo] || 0; pinta(r); main.scrollTop = y;
}
function vNumeros() {
  marco('Estadísticas', true);
  const cuadro4 = (t, n, x) => h('div', {cls: 'nu'}, h('span', {}, t), h('b', {}, String(n)), x && h('small', {}, x));
  const barras = (t, xs, op = {}) => { const mx = op.pc ? 100 : Math.max(1, ...xs.map(x => x[1])); return h('section', {}, h('h2', {}, t), xs.length ? xs.map(([a, n]) => { const p = op.per && P.get(a), c = [h('span', {}, op.per ? quien(a) : a), h('i', {}, h('u', {style: `width:${Math.max(1, 100 * n / mx)}%`})), h('em', {}, n + (op.pc ? ' %' : ''))]; return p ? h('button', {cls: 'ba', 'data-m': 'p' + a, onclick: () => ir('/persona/' + a)}, c) : h('div', {cls: 'ba'}, c); }) : h('p', {cls: 'gr'}, 'Sin datos.')); };
  const dato = (t, x, u) => x && h('p', {}, h('span', {cls: 'gr'}, t + ': '), P.has(x[0]) ? h('button', {cls: 'en', onclick: () => ir('/persona/' + x[0])}, quien(x[0])) : '', ` (${x[1]}${u || ''})`);
  return void pide('numeros', {}, r => main.replaceChildren(h('div', {cls: 'nus'}, cuadro4('Personas', r.vivas + r.muertas, `${r.vivas} vivas · ${r.muertas} fallecidas · ${r.h} hombres · ${r.m} mujeres`), cuadro4('Generaciones', r.gen), cuadro4('Parejas', r.par), cuadro4('Fotos', r.fotos, r.sin ? `${r.sin} sin clasificar` : 'Todas clasificadas'), cuadro4('Recuerdos', r.rec, plural(r.lib, 'libro', 'libros')), cuadro4('Videos', r.vid, plural(r.alb, 'álbum', 'álbumes'))),
    h('div', {cls: 'bas'}, barras('Nacimientos por década', r.dec), barras('Apellidos más frecuentes', r.ape), barras('Personas con más fotos', r.top, {per: 1}), barras('Lugares de nacimiento más frecuentes', r.lug), barras('Datos completos', r.comp, {pc: 1}),
      h('section', {cls: 'cur'}, h('h2', {}, 'Curiosidades'), r.prom != null && h('p', {}, h('span', {cls: 'gr'}, 'Edad promedio al fallecer: '), plural(r.prom, 'año', 'años')), dato('Vivió más años', r.mayor, ' años'), dato('Nacimiento más antiguo', r.prim), dato('Nacimiento más reciente', r.ult), !r.prim && h('p', {cls: 'gr'}, 'Sin datos.')))));
}
const HECHO = {birth: ['✦', '#2f7d32'], sib: ['•'], union: ['♥', '#b03a2e'], wed: ['♥', '#b03a2e'], end: ['♡'], kid: ['✿', '#2563a8'], grand: ['❀', '#5b7fa8'], friend: ['●', '#8a6d3b'], death2: ['✝'], death: ['✝']};  // los de la PC
function vLinea(id) {
  const p = P.get(id); if (!p) return falta(); marcaLado(id); marco('Línea de tiempo', true);
  const fa = new Map(); for (const f of D.fotos) if (libre(f) && f.r !== 1 && f.z && (f.q || []).some(q => q[0] === id)) { const a = Math.floor(f.z / 10000); if (!a) continue; if (!fa.has(a)) fa.set(a, []); fa.get(a).push(f); }
  for (const l of fa.values()) l.sort(porFecha);
  const cab = () => h('button', {cls: 'per', onclick: () => ir('/persona/' + id)}, av(p), h('div', {}, h('b', {}, p.n), h('div', {cls: 'gr'}, p.y)));
  return void pide('linea', {i: id}, r => {
    const años = [...new Set([...r.e.map(x => x[0]), ...fa.keys()])].sort((a, b) => a - b);
    main.replaceChildren(cab(), años.length ? h('div', {cls: 'ldt'}, años.map(a => { const ed = a - r.na, fs = fa.get(a) || [], l = fs.map(f => ({f: f.i})), cab_ = 7; return h('div', {cls: 'an4'}, h('div', {cls: 'ao'}, h('b', {}, String(a)), r.na && ed >= 0 && (!r.mu || a <= r.mu) ? h('small', {}, plural(ed, 'año', 'años')) : ''), h('div', {cls: 'he'},
      r.e.filter(x => x[0] === a).map(([, f, k, t, w]) => { const [s, c] = HECHO[k] || ['•'], x = [h('i', {style: c && `color:${c}`, 'aria-hidden': 'true'}, s + '\uFE0E'), h('span', {}, t, f && h('small', {}, ' ' + f))]; return P.has(w) ? h('button', {'data-m': 'p' + w, onclick: () => ir('/persona/' + w)}, x) : h('div', {}, x); }),
      fs.length ? h('div', {cls: 'fo4'}, (fs.length > cab_ + 1 ? fs.slice(0, cab_) : fs).map(f => mini(f, l)), fs.length > cab_ + 1 && h('button', {cls: 'en', onclick: () => abrirVisor(l, cab_)}, `+${fs.length - cab_} fotos`)) : '')); })) : h('p', {cls: 'vac'}, 'No hay fechas cargadas para armar la línea de tiempo de esta persona.'));
  });
}

// ---- eliminar, dorso y copiar una foto; parentesco, próximas fechas y búsqueda ----
const puede5 = () => !!(D && D.t5);
async function borraFoto(f) {
  const doc = f.r === 1, l = D.libros.find(b => b.h.some(x => x[1] === f.i)), ps = D.personas.filter(p => p.af === f.i);
  if (!confirm(`¿Eliminar ${doc ? 'este recuerdo' : 'esta foto'} del árbol?${f.rb ? ' Se elimina también el dorso.' : ''}${l ? ` Sale también del libro «${l.n}».` : ''}${ps.length ? ` Es la foto de perfil de ${ps.map(p => p.n).join(' y ')}.` : ''}\n\nPodés deshacerlo mientras Genograma siga abierto en la PC.`)) return;
  await hace('eliminar', {f: f.i}, doc ? 'Recuerdo eliminado.' : 'Foto eliminada.');
}
function ponDorso(f) {  // directo desde un toque: si no, el iPhone no abre el selector
  const i = h('input', {type: 'file', accept: 'image/jpeg,image/png,image/webp', hidden: true}); i.addEventListener('cancel', () => i.remove()); document.body.append(i);
  i.addEventListener('change', async () => {
    const x = i.files[0]; i.remove(); if (!x) return; if (x.size > 80e6) return aviso('Es demasiado grande.');
    const corte = new AbortController(), m = h('div', {cls: 'tapa'}, h('div', {cls: 'menu', role: 'status'}, h('b', {}, 'Subiendo el dorso...'), h('p', {cls: 'gr'}, 'No cierres la app hasta que termine.'), h('button', {onclick: () => corte.abort()}, 'Cancelar'))); document.body.append(m);
    const k = await subeUna(x, corte); m.remove(); if (!k) return aviso('No se agregó el dorso.'); if (k.error) return aviso(k.error);
    await hace('dorso', {f: f.i, k}, 'Dorso agregado.');
  }); i.click();
}
function vParentesco(id) {
  const r = est.rel = est.rel && (!id || est.rel[0] === id) ? est.rel : [id, 0]; for (const k of [0, 1]) if (!P.has(r[k])) r[k] = 0;
  marco('Parentesco', true);
  const pone = async k => { const x = await conHoja(() => elige(k ? 'Segunda persona' : 'Primera persona', new Set([r[1 - k]]))); if (x) { r[k] = x; if (id && !k) { est.rel = r; aca = camino[paso] = '#/parentesco/' + x; history.replaceState({n: paso}, '', aca); } dibujar(); } };
  const una = k => { const p = P.get(r[k]); return h('button', {cls: 'per', onclick: () => pone(k)}, p ? av(p) : h('div', {cls: 'av', 'aria-hidden': 'true'}, '?'), h('div', {}, h('b', {}, p ? p.n : k ? 'Elegir a la segunda persona' : 'Elegir a la primera persona'), h('div', {cls: 'gr'}, p ? [p.y, 'Tocá para cambiar'].filter(Boolean).join(' · ') : ''))); };
  const arriba = () => [una(0), una(1)]; if (!r[0] || !r[1]) return void main.replaceChildren(h('p', {cls: 'gr'}, 'Elegí dos personas para ver qué son entre sí.'), ...arriba());
  const min1 = t => t[0].toLowerCase() + t.slice(1), de = (a, b, [t, d]) => h('div', {cls: 'hoja pare'}, h('h3', {}, t), h('p', {}, `${quien(b)} es ${min1(t)} de ${quien(a)}.`), d && h('p', {cls: 'gr'}, d + '.'));
  return void pide('parentesco', {a: r[0], b: r[1]}, ({r: x}) => main.replaceChildren(...arriba(), ...(x[0][0].startsWith('Sin ') ? [h('div', {cls: 'hoja pare'}, h('h3', {}, x[0][0]), h('p', {cls: 'gr'}, x[0][1] + '.'))] : [de(r[0], r[1], x[0]), de(r[1], r[0], x[1])])));
}
function vFechas() {
  marco('Próximas fechas', true);
  return void pide('fechas', {}, r => { let ult = null; main.replaceChildren(h('p', {cls: 'gr'}, 'Cumpleaños y aniversarios de los próximos 60 días.'), ...(r.e.length ? r.e.flatMap(([n, f, ids, t]) => { const ps = ids.map(i => P.get(i)).filter(Boolean), cab = n !== ult && h('h2', {}, n === 0 ? `Hoy, ${f}` : n === 1 ? `Mañana, ${f}` : `En ${n} días, ${f}`); ult = n;
    return [cab, h('div', {cls: 'per'}, ps.map(p => h('button', {'aria-label': p.n, onclick: () => ir('/persona/' + p.i)}, av(p))), h('button', {style: 'flex:1', 'data-m': ps[0] && 'p' + ps[0].i, onclick: () => ps[0] && ir('/persona/' + ps[0].i)}, h('b', {}, ps.map(p => p.n).join(' y ')), h('div', {cls: 'gr'}, t)))].filter(Boolean); }) : [h('p', {cls: 'vac'}, 'No hay fechas próximas. Solo cuentan las fechas completas, como 25/12/1930.')])); });
}
// Las mismas reglas que Ctrl+F en la PC: todas las palabras, en cualquier orden y sin importar tildes
function vBuscar() {
  marco('Buscar en todo', true); const g = h('div'), toda = new Set();
  const donde = (cs, ws) => { for (const [n, v] of cs) { if (!v) continue; const s = String(v).replace(/\s+/g, ' '), k = norm(s), w = ws.find(x => k.includes(x)); if (!w) continue; const a = Math.max(0, k.indexOf(w) - 25); return `${n}: ${a ? '…' : ''}${s.slice(a, a + 70)}${a + 70 < s.length ? '…' : ''}`; } return ''; };
  const pinta = () => {
    const ws = norm(est.bq).split(/\s+/).filter(Boolean), va = cs => { const k = norm(cs.map(c => c[1] || '').join(' ')); return ws.every(w => k.includes(w)); }, gs = q => (q || []).map(x => P.get(Array.isArray(x) ? x[0] : x)?.n).filter(Boolean).join(', '), tx = x => [['Descripción', x.d], ['Fecha', x.f], ['Lugar', x.l], ['Personas', gs(x.q)], ['Transcripción', x.t], ['Contexto', x.c]];
    if (!ws.length) return g.replaceChildren(h('p', {cls: 'vac'}, 'Busca en personas, fotos, recuerdos, libros, videos y álbumes: nombres, lugares, fechas, descripciones, transcripciones, notas y biografías.'));
    const sec = (k, t, xs, n, arma) => xs.length ? [h('h2', {}, `${t} (${xs.length})`), arma(toda.has(k) ? xs : xs.slice(0, n)), xs.length > n && !toda.has(k) && h('button', {cls: 'acc', onclick: () => { toda.add(k); pinta(); }}, ic('mas'), `Ver ${xs.length === 1 ? 'el resultado' : `los ${xs.length}`}`)] : [];
    const ps = D.personas.map(p => [p, [['Nombre', `${p.n} ${p.ap || ''}`], ['Nacimiento', `${p.nf || ''} ${p.nl || ''}`.trim()], ['Fallecimiento', `${p.mf || ''} ${p.ml || ''}`.trim()], ['Notas', p.no], ['Biografía', p.bi]]]).filter(x => va(x[1]));
    const fs = D.fotos.filter(f => !f.w && va(tx(f))).sort(porFecha), hoja = new Map(); for (const b of D.libros) for (const [t, f] of b.h) if (!hoja.has(f)) hoja.set(f, [b, t]);
    const grilla = (xs, rot) => galeria(xs, rot), ls = D.libros.filter(b => va([['', b.n], ...tx(b)])), vs = D.videos.filter(v => va([['', v.n], ...tx(v)])), as = D.albumes.filter(a => va([['', a.n]]));
    const r = [sec('p', 'Personas', ps, 8, xs => xs.map(([p, c]) => { const d = donde(c, ws); return filaP(p, d.startsWith('Nombre') ? '' : d); })), sec('f', 'Fotos', fs.filter(f => libre(f) && f.r !== 1), 12, xs => grilla(xs)), sec('r', 'Recuerdos', fs.filter(f => libre(f) && f.r === 1), 12, xs => grilla(xs, f => f.d)),
      sec('h', 'Hojas de libros', fs.filter(f => f.o && hoja.has(f.i)), 12, xs => h('div', {cls: 'gal'}, xs.map(f => { const [b, t] = hoja.get(f.i); return h('button', {cls: 'ft', 'data-m': 'f' + f.i, onclick: () => abrirVisor(b.h.map(([t_, x]) => ({f: x, t: t_})), b.h.findIndex(x => x[1] === f.i), true)}, h('img', {src: img('p', f.i, 's', f.v), loading: 'lazy', alt: ''}), h('span', {}, `${b.n}, ${t}`)); }))),
      sec('l', 'Libros', ls, 8, gLibros), sec('v', 'Videos', vs, 8, gVideos), as.length ? [h('h2', {}, `Álbumes (${as.length})`), h('div', {cls: 'ch env'}, as.map(a => h('button', {'data-m': 'a' + a.i, onclick: () => ir('/album/' + a.i)}, a.n)))] : []].flat(9).filter(Boolean);
    g.replaceChildren(...(r.length ? r : [h('p', {cls: 'vac'}, 'No se encontró nada.')]));
  };
  main.replaceChildren(buscador('bq', 'Buscar en todo el árbol', () => { toda.clear(); pinta(); }), g); pinta();
}

// ---- mantener apretado: las opciones de lo que se toca (data-m = tipo + id). Safari no avisa del toque largo: se mide acá ----
const accP = (id, arbol) => { const p = P.get(id); return [['Abrir tarjeta', () => ir('/persona/' + id)], !arbol && ['Ver en el árbol', () => { est.irA = id; est.arbol = 0; ir('/arbol'); }], puede4() && ['Línea de tiempo', () => ir('/linea/' + id)], puede5() && ['Ver parentesco', () => ir('/parentesco/' + id)],
  puede() && ['Editar', () => edPersona(id)], puede() && ['Agregar pariente', () => pariente(p)], puedeF() && ['Subir fotos suyas', () => eligeFotos('photo', 0, [id])]].filter(Boolean); };
function accF(f, el) {
  const a = D.albumes.find(x => aca === '#/album/' + x.i && x.f.includes(f.i));
  return [['Abrir', () => el.click()], puedeF() && ['Etiquetar personas', () => { el.click(); V?.etiqueta(); }], puede() && ['Editar datos', () => edDatos('f', f.i)], puedeF() && ['Usar como foto de perfil', () => fotoPerfil(f)], puede4() && ['Recortar o girar', () => cortaFoto(f, 'p')],
    puede4() && !f.o && ['Agregar a un álbum', () => aAlbum(f)], puede4() && a && ['Quitar de este álbum', () => confirm(`¿Quitar esta foto del álbum «${a.n}»? La foto no se borra.`) && album('quitar', a.i, '', [f.i], `Quitada de «${a.n}».`)],
    puede5() && !f.rb && ['Agregar el dorso', () => ponDorso(f)], puede5() && [f.r === 1 ? 'Eliminar recuerdo' : 'Eliminar foto', () => borraFoto(f)]].filter(Boolean);
}
async function menuDe(el) {
  const t = el.dataset.m[0], i = +el.dataset.m.slice(1), de = (l, k, u) => { const x = l.find(y => y.i === i); return x && [x.n, [['Abrir', () => ir(u + i)], puede() && ['Editar datos', () => edDatos(k, i)]].filter(Boolean)]; };
  if (t === 'a' && puede4()) { const a = D.albumes.find(x => x.i === i); return a && edAlbum(a, aca !== '#/album/' + i); }
  const m = t === 'p' ? P.has(i) && [quien(i), accP(i)] : t === 'f' ? F.has(i) && [F.get(i).d || (F.get(i).r === 1 ? 'Recuerdo' : 'Foto'), accF(F.get(i), el)] : t === 'l' ? de(D.libros, 'l', '/libro/') : t === 'v' ? de(D.videos, 'v', '/video/') : de(D.albumes, '', '/album/').map((x, k) => k ? x.slice(0, 1) : x);
  if (!m) return; const k = await opciones(m[0], m[1].map(([x], n) => [n + 1, x])); if (k) await m[1][k - 1][1]();
}
{
  let es = null, come = false;
  const no = () => { if (es) { clearTimeout(es.t); es = null; } };
  const abre = el => { come = true; no(); navigator.vibrate?.(12); if (!quieto()) el.animate([{transform: 'scale(1)'}, {transform: 'scale(.95)'}, {transform: 'scale(1)'}], {duration: 220, easing: 'ease-out'}); menuDe(el); };
  addEventListener('pointerdown', e => { come = false; no(); const el = e.isPrimary && !e.button && e.target.closest?.('[data-m]'); if (el) es = {x: e.clientX, y: e.clientY, t: setTimeout(() => el.isConnected && abre(el), 450)}; }, true);
  addEventListener('pointermove', e => { if (es && Math.hypot(e.clientX - es.x, e.clientY - es.y) > 10) no(); }, true);
  for (const k of ['pointerup', 'pointercancel', 'scroll']) addEventListener(k, no, true);
  addEventListener('click', e => { if (come && e.detail) { e.preventDefault(); e.stopPropagation(); } come = false; }, true);  // el clic que llega al levantar el dedo
  addEventListener('contextmenu', e => { const el = e.target.closest?.('[data-m]'); if (!el) return; e.preventDefault(); if (e.pointerType === 'mouse' && !document.querySelector('body>.tapa')) { abre(el); come = false; } }, true);  // clic derecho
}

// ---- arranque ----
if (navigator.standalone) document.documentElement.classList.add('ios');
document.addEventListener('visibilitychange', () => { if (!document.hidden && D) traer(); });
requestAnimationFrame(() => carga(.25));
setInterval(() => { if (!document.hidden && D && !V) traer(); }, 20000);
traer(true);
