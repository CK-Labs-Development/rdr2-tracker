/* RDR2 — Diário de Extras · lógica do app (sem dependências, funciona em file:// e GitHub Pages) */
(function () {
  'use strict';
  var D = window.RDR2_DATA;
  var KEY = 'rdr2tracker.v1';
  var CH_SHORT = ['Cap. 1', 'Cap. 2', 'Cap. 3', 'Cap. 4', 'Cap. 5', 'Cap. 6', 'Ep. I', 'Ep. II'];
  var q = ''; // busca do compêndio (não persistida)

  /* ---------- estado ---------- */
  function seed() {
    var s = { chapter: 3, view: 'painel', items: {}, challenges: {} };
    var initial = { bandido: 4, explorador: 8, apostador: 2, herborista: 7, equitacao: 7, atirador: 9, perito: 4, cacador: 10, sobrevivencialista: 0 };
    D.challenges.forEach(function (c) { s.challenges[c.id] = initial[c.id] || 0; });
    D.items.forEach(function (it) {
      var e = {};
      if (it.done) e.d = 1;
      if (it.st) e.s = it.st;
      if (Object.keys(e).length) s.items[it.id] = e;
    });
    return s;
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && typeof s === 'object' && s.items && s.challenges) return s;
      }
    } catch (e) { }
    return seed();
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function st(id) { if (!S.items[id]) S.items[id] = {}; return S.items[id]; }

  /* ---------- helpers ---------- */
  function dec(b) {
    try {
      var bin = atob(b), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder('utf-8').decode(bytes);
    } catch (e) { return '? ? ?'; }
  }
  function nameOf(it) { return it.name || (it.enc ? dec(it.enc.n) : '? ? ?'); }
  function giverOf(it) { return it.giver || (it.enc && it.enc.g ? dec(it.enc.g) : ''); }
  function isOpenCat(cat) { return D.openCats.indexOf(cat) >= 0; }
  function isSealed(it) { return it.avail > S.chapter && !st(it.id).rev && !isOpenCat(it.cat); }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function prog(it) {
    var e = st(it.id);
    if (it.count) return Math.min(e.c || 0, it.count) / it.count;
    if (it.cat === 'pedidos') return (e.s || 0) / 2;
    return e.d ? 1 : 0;
  }
  function catItems(cat) { return D.items.filter(function (it) { return it.cat === cat; }); }
  function catPct(cat) {
    var its = catItems(cat);
    if (!its.length) return 0;
    var sum = 0; its.forEach(function (it) { sum += prog(it); });
    return Math.round(100 * sum / its.length);
  }
  function chalSum() { var s = 0; D.challenges.forEach(function (c) { s += (S.challenges[c.id] || 0); }); return s; }
  function overallPct() {
    var sum = chalSum(), total = D.challenges.length * 10;
    D.items.forEach(function (it) { sum += prog(it); total += 1; });
    return Math.round(100 * sum / total);
  }
  function windowText(it) {
    if (isSealed(it)) return CH_SHORT[it.avail - 1] + '+';
    if (!it.until) return '';
    if (it.avail === it.until) return 'somente ' + CH_SHORT[it.until - 1];
    return CH_SHORT[it.avail - 1] + '–' + CH_SHORT[it.until - 1];
  }
  function windowBadge(it) {
    var t = windowText(it);
    if (!t) return '';
    var closing = !isSealed(it) && it.until && it.until <= S.chapter && prog(it) < 1;
    return '<span class="window' + (closing ? ' closing' : '') + '">' + esc(t) + '</span>';
  }
  function verChip(it) { return it.ver ? '<span class="chip-ver" title="Dado gerado por IA — confira no jogo">conferir</span>' : ''; }

  /* ---------- render ---------- */
  var VIEWS = [{ id: 'painel', label: 'Painel' }, { id: 'desafios', label: 'Desafios' }].concat(D.cats.map(function (c) { return { id: c.id, label: c.label }; }));

  function render() {
    renderNav();
    var main = document.getElementById('main');
    if (S.view === 'painel') main.innerHTML = renderPainel();
    else if (S.view === 'desafios') main.innerHTML = renderDesafios();
    else main.innerHTML = renderCat(S.view);
    document.getElementById('overall-pct').textContent = overallPct() + '%';
    if (S.view === 'compendio') {
      var inp = document.getElementById('comp-search');
      if (inp) { inp.value = q; applySearch(); }
    }
  }
  function renderNav() {
    var nav = document.getElementById('nav');
    nav.innerHTML = VIEWS.map(function (v) {
      var pct = v.id === 'painel' ? '' : (v.id === 'desafios' ? Math.round(100 * chalSum() / (D.challenges.length * 10)) : catPct(v.id)) + '%';
      return '<button class="nav-item' + (S.view === v.id ? ' active' : '') + '" data-view="' + v.id + '">' + esc(v.label) +
        ' <span class="pct">' + pct + '</span></button>';
    }).join('');
  }

  function renderPainel() {
    var cards = '<div class="cards">';
    cards += cardHtml('desafios', 'Desafios', chalSum() + '<small>/' + (D.challenges.length * 10) + '</small>', 'níveis', Math.round(100 * chalSum() / (D.challenges.length * 10)));
    D.cats.forEach(function (c) {
      var its = catItems(c.id), done = 0;
      its.forEach(function (it) { done += prog(it); });
      cards += cardHtml(c.id, c.label, Math.round(done) + '<small>/' + its.length + '</small>', 'itens', catPct(c.id));
    });
    cards += '</div>';

    var urgent = [], holding = [];
    D.items.forEach(function (it) {
      if (isSealed(it) || it.avail > S.chapter) return;
      var p = prog(it);
      if (it.cat === 'pedidos' && st(it.id).s === 1) holding.push(it);
      if (p >= 1 || !it.until) return;
      if (it.until <= S.chapter + 1) urgent.push(it);
    });
    var radar = '<div class="radar"><h3>Perdíveis no radar</h3><p>Janelas que fecham em breve — sem dizer o motivo, que é spoiler.</p><ul>';
    if (!urgent.length && !holding.length) radar += '<li class="empty">Nada urgente no capítulo atual.</li>';
    urgent.forEach(function (it) {
      radar += '<li>' + windowBadge(it) + ' ' + esc(nameOf(it)) + verChip(it) +
        '<button class="go" data-view="' + it.cat + '">ver</button></li>';
    });
    holding.forEach(function (it) {
      radar += '<li><span class="window">em mãos</span> Entregar: ' + esc(nameOf(it)) +
        '<button class="go" data-view="' + it.cat + '">ver</button></li>';
    });
    radar += '</ul></div>';
    return '<section><h2>Painel <small>Visão geral do progresso por categoria — clique num card para abrir</small></h2>' + cards + radar + '</section>';
  }
  function cardHtml(view, title, nums, unit, pct) {
    return '<button class="card" data-view="' + view + '"><h3>' + esc(title) + '</h3>' +
      '<div class="nums"><b>' + nums + '</b><span>' + unit + '</span></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div></button>';
  }

  function renderDesafios() {
    var h = '<section><h2>Desafios <small>' + D.challenges.length + ' desafios &times; 10 níveis &middot; use &minus;/&plus; para registrar</small></h2><div class="challenges">';
    D.challenges.forEach(function (c) {
      var r = S.challenges[c.id] || 0, pips = '';
      for (var p = 1; p <= 10; p++) pips += '<span class="pip' + (p <= r ? (r === 10 ? ' on max' : ' on') : '') + '"></span>';
      var task = r >= 10 ? 'Desafio completo.' : '<b>Nível ' + (r + 1) + ':</b> ' + esc(c.goals[r]);
      h += '<div class="ch"><div class="ch-head"><h3>' + esc(c.name) + '</h3><span class="ch-rank">' + r + '<span>/10</span></span></div>' +
        '<div class="task">' + task + (c.verify ? ' <span class="chip-ver" title="Objetivos gerados por IA — confira o texto exato no jogo">conferir</span>' : '') + '</div>' +
        '<div class="stepper"><button data-chal="' + c.id + '" data-delta="-1" aria-label="diminuir nível">&minus;</button>' +
        '<div class="pips">' + pips + '</div>' +
        '<button data-chal="' + c.id + '" data-delta="1" aria-label="aumentar nível">&plus;</button></div></div>';
    });
    return h + '</div></section>';
  }

  function renderCat(cat) {
    var meta = D.cats.filter(function (c) { return c.id === cat; })[0];
    var its = catItems(cat);
    var h = '<section><h2>' + esc(meta.label) + ' <small>' + subtitleFor(cat) + '</small></h2>';
    if (cat === 'compendio') h += '<input class="search" id="comp-search" type="search" placeholder="Buscar no compêndio (ex.: alce, sálvia, lancaster...)">';
    if (isOpenCat(cat)) h += '<p class="note">Categoria aberta por sua escolha — nada fica lacrado aqui.</p>';

    var groups = [];
    its.forEach(function (it) { if (groups.indexOf(it.group) < 0) groups.push(it.group); });
    groups.forEach(function (g) {
      var gi = its.filter(function (it) { return it.group === g; });
      var done = 0; gi.forEach(function (it) { done += prog(it); });
      h += '<div class="group"><div class="group-h">' + esc(g) +
        ' <span class="gcount">' + Math.round(done) + '/' + gi.length + '</span><span class="line"></span></div>';
      gi.forEach(function (it) { h += rowHtml(it); });
      h += '</div>';
    });
    return h + '</section>';
  }
  function subtitleFor(cat) {
    return {
      estranhos: 'Agrupadas por capítulo de surgimento — futuras ficam lacradas',
      pedidos: 'Pedidos dos companheiros — clique no estado para alternar pendente / em mãos / entregue',
      colecionaveis: 'Caças ao tesouro, coleções do mapa e cartas de cigarro',
      lendarios: 'Animais lendários, peixes lendários e pedidos de caça',
      acampamento: 'Bolsas do Pearson e melhorias do livro-razão',
      compendio: 'Listas completas — use a busca',
      estabulo: 'Cavalos especiais e raros — marque os que possui',
    }[cat] || '';
  }
  function rowHtml(it) {
    var e = st(it.id);
    if (isSealed(it)) {
      return '<div class="row sealed" data-id="' + it.id + '"><span class="stamp">Lacrado</span>' +
        '<span class="name">? ? ?</span>' + windowBadge(it) +
        '<button class="break-seal" data-reveal="' + it.id + '">Quebrar lacre</button></div>';
    }
    var giver = giverOf(it);
    var giverHtml = giver ? '<span class="giver">' + esc(giver) + '</span>' : '';
    if (it.count) {
      var c = Math.min(e.c || 0, it.count);
      return '<div class="row' + (c >= it.count ? ' done' : '') + '"><span class="name" style="flex:1;min-width:200px">' + esc(nameOf(it)) + '</span>' +
        giverHtml + verChip(it) + windowBadge(it) +
        '<span class="count-ctl"><button data-count="' + it.id + '" data-delta="-1" aria-label="diminuir">&minus;</button>' +
        '<span class="cnum">' + c + '/' + it.count + '</span>' +
        '<button data-count="' + it.id + '" data-delta="1" aria-label="aumentar">&plus;</button></span></div>';
    }
    if (it.cat === 'pedidos') {
      var s = e.s || 0, lbl = ['pendente', 'em mãos', 'entregue'][s];
      return '<div class="row' + (s === 2 ? ' done' : '') + '"><span class="name" style="flex:1;min-width:200px">' + esc(nameOf(it)) + '</span>' +
        giverHtml + verChip(it) + windowBadge(it) +
        '<button class="tri st' + s + '" data-tri="' + it.id + '">' + lbl + '</button></div>';
    }
    return '<div class="row' + (e.d ? ' done' : '') + '"><label><input type="checkbox" data-check="' + it.id + '"' + (e.d ? ' checked' : '') + '>' +
      '<span class="name">' + esc(nameOf(it)) + '</span></label>' + giverHtml + verChip(it) + windowBadge(it) + '</div>';
  }

  /* ---------- busca do compêndio ---------- */
  function norm(t) { return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function applySearch() {
    var nq = norm(q);
    document.querySelectorAll('#main .group').forEach(function (g) {
      var any = false;
      g.querySelectorAll('.row').forEach(function (r) {
        var hit = !nq || norm(r.textContent).indexOf(nq) >= 0;
        r.style.display = hit ? '' : 'none';
        if (hit) any = true;
      });
      g.style.display = any ? '' : 'none';
    });
  }

  /* ---------- exportar / importar / zerar ---------- */
  function doExport() {
    var blob = new Blob([JSON.stringify({ app: 'rdr2-tracker', v: 1, state: S }, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'rdr2-tracker-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function doImport(file) {
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var obj = JSON.parse(fr.result);
        var stt = obj && obj.state ? obj.state : obj;
        if (!stt || typeof stt !== 'object' || !stt.items || !stt.challenges) throw new Error('formato');
        S = stt; save(); render();
        alert('Progresso importado com sucesso.');
      } catch (e) { alert('Arquivo inválido — use um JSON exportado por este app.'); }
    };
    fr.readAsText(file);
  }

  /* ---------- eventos (delegados) ---------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-view],[data-chal],[data-count],[data-tri],[data-reveal]');
    if (!t) return;
    if (t.dataset.view) { S.view = t.dataset.view; save(); render(); window.scrollTo(0, 0); return; }
    if (t.dataset.chal) {
      var r = (S.challenges[t.dataset.chal] || 0) + (+t.dataset.delta);
      S.challenges[t.dataset.chal] = Math.max(0, Math.min(10, r));
      save(); render(); return;
    }
    if (t.dataset.count) {
      var it = D.items.filter(function (x) { return x.id === t.dataset.count; })[0];
      var e = st(it.id);
      e.c = Math.max(0, Math.min(it.count, (e.c || 0) + (+t.dataset.delta)));
      save(); render(); return;
    }
    if (t.dataset.tri) {
      var e2 = st(t.dataset.tri);
      e2.s = ((e2.s || 0) + 1) % 3;
      save(); render(); return;
    }
    if (t.dataset.reveal) {
      if (confirm('Quebrar o lacre revela o conteúdo deste item (possível spoiler). Continuar?')) {
        st(t.dataset.reveal).rev = 1; save(); render();
      }
      return;
    }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.dataset && t.dataset.check) { st(t.dataset.check).d = t.checked ? 1 : 0; save(); render(); return; }
    if (t.id === 'chsel') { S.chapter = +t.value; save(); render(); return; }
    if (t.id === 'file-import' && t.files && t.files[0]) { doImport(t.files[0]); t.value = ''; return; }
  });
  document.addEventListener('input', function (ev) {
    if (ev.target.id === 'comp-search') { q = ev.target.value; applySearch(); }
  });
  document.getElementById('btn-export').addEventListener('click', doExport);
  document.getElementById('btn-import').addEventListener('click', function () { document.getElementById('file-import').click(); });
  document.getElementById('btn-reset').addEventListener('click', function () {
    if (confirm('Zerar TODO o progresso deste navegador? (faça um backup antes, se quiser)')) { S = seed(); save(); render(); }
  });

  /* ---------- seletor de capítulo ---------- */
  var sel = document.getElementById('chsel');
  sel.innerHTML = D.chapters.map(function (c, i) { return '<option value="' + (i + 1) + '">' + esc(c) + '</option>'; }).join('');
  sel.value = S.chapter;

  if (!localStorage.getItem(KEY)) save(); // primeira visita: grava o seed
  render();
})();
