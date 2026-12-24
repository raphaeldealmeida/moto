// Barra de navegação comum a todos os módulos do site. Script comum (não módulo), chamado no começo do <body>:
//   <script src="../comum/barra.js" data-modulo="aulas"></script>
// Os endereços são calculados a partir do endereço deste arquivo, então servem no Pages (/moto/) e no servidor local (/).
// As cores vêm das variáveis de cada página (laboratório, aulas ou figura), com reserva escura para o simulador.
(function () {
  var MODULOS = [
    ['inicio', 'Início', ''],
    ['aulas', 'Aulas', 'aulas/'],
    ['pecas', 'Peças', 'pecas/'],
    ['manutencao', 'Manutenção', 'manutencao/'],
    ['lab', 'Laboratório', 'lab/'],
    ['simuladores', 'Simuladores', 'simuladores/'],
  ];
  var eu = document.currentScript, raiz = new URL('../', eu.src).pathname, atual = eu.dataset.modulo;
  // Tema claro (creme) ou escuro, um só para o site todo. Sem escolha salva, vale o do aparelho. A chave é a que as aulas já usavam.
  var CHAVE = 'aulas-tema', html = document.documentElement, sistema = matchMedia('(prefers-color-scheme: dark)');
  function salvo() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function aplicar() {
    var s = salvo(), novo = (s ? s === 'escuro' : sistema.matches) ? 'escuro' : 'creme', mudou = html.dataset.tema && html.dataset.tema !== novo;
    html.dataset.tema = novo;
    if (mudou) document.dispatchEvent(new CustomEvent('tema', { detail: novo }));
  }
  aplicar();
  var estilo = document.createElement('style');
  estilo.textContent =
    ':root{--barra:42px}' +
    '#barra-site{box-sizing:border-box;flex:none;height:var(--barra);display:flex;align-items:stretch;gap:2px;padding:0 10px;overflow:hidden;' +
    'font:500 14px/1 system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--papel,var(--panel,var(--anatomy-card,#0f172a)));' +
    'color:var(--tinta,var(--txt,var(--anatomy-strong,#e2e8f0)));border-bottom:1px solid var(--linha,var(--line,var(--anatomy-faint,#334155)))}' +
    '#barra-site a{display:flex;align-items:center;justify-content:center;padding:0 12px;margin:0;color:inherit;font:inherit;text-decoration:none;white-space:nowrap;border:solid transparent;border-width:3px 0}' +
    '#barra-site a:hover{text-decoration:underline;text-underline-offset:4px}' +
    '#barra-site a:focus-visible{outline:2px solid currentColor;outline-offset:-4px}' +
    '#barra-site button{all:unset;box-sizing:border-box;margin-left:auto;display:flex;align-items:center;justify-content:center;gap:7px;min-width:44px;padding:0 10px;cursor:pointer;white-space:nowrap}' +
    '#barra-site button:hover span{text-decoration:underline;text-underline-offset:4px}' +
    '#barra-site button:focus-visible{outline:2px solid currentColor;outline-offset:-4px}' +
    '#barra-site button svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;transition:transform .4s}' +
    '#barra-site button .raios{transition:opacity .3s,transform .4s;transform-origin:12px 12px}' +
    '#barra-site button .mordida{transition:transform .4s;fill:#000;stroke:none}' +
    'html[data-tema="creme"] #barra-site .raios{opacity:0;transform:scale(.4)}' +
    '#barra-site .astro{transform-origin:12px 12px;transition:transform .4s}html[data-tema="creme"] #barra-site .astro{transform:scale(1.5)}' +
    'html[data-tema="escuro"] #barra-site .mordida{transform:translate(14px,-10px)}' +
    '@media (prefers-reduced-motion:reduce){#barra-site button *{transition:none!important}}' +
    '#barra-site a[aria-current]{color:var(--diant,var(--acc,var(--anatomy-strong,#38bdf8)));border-bottom-color:currentColor}' +
    '@media (max-width:600px){:root{--barra:86px}#barra-site{display:grid;grid-template-columns:repeat(3,1fr) 46px;gap:0;padding:0 2px 0 4px}#barra-site button{grid-column:4;grid-row:1/3;padding:0}#barra-site button span{display:none}#barra-site a{padding:0 4px;border-width:2px 0}}' +
    '@media print{#barra-site{display:none}}';
  document.head.appendChild(estilo);
  var nav = document.createElement('nav');
  nav.id = 'barra-site';
  nav.setAttribute('aria-label', 'Partes do site');
  MODULOS.forEach(function (m) {
    var a = document.createElement('a');
    a.href = raiz + m[2]; a.textContent = m[1];
    if (m[0] === atual) a.setAttribute('aria-current', 'true');
    nav.appendChild(a);
  });
  // O botão mostra para onde vai: lua no claro, sol no escuro.
  var b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><mask id="barra-lua"><rect width="24" height="24" fill="#fff"/><circle class="mordida" cx="15.5" cy="9" r="5"/></mask>' +
    '<circle class="astro" cx="12" cy="12" r="6" fill="currentColor" stroke="none" mask="url(#barra-lua)"/>' +
    '<path class="raios" d="M12 1.5v2.5M12 20v2.5M1.5 12h2.5M20 12h2.5M4.6 4.6l1.7 1.7M17.7 17.7l1.7 1.7M4.6 19.4l1.7-1.7M17.7 6.3l1.7-1.7"/></svg><span></span>';
  function rotulo() {
    var escuro = html.dataset.tema === 'escuro';
    b.lastChild.textContent = escuro ? 'Claro' : 'Escuro';
    b.setAttribute('aria-label', escuro ? 'Mudar para o tema claro' : 'Mudar para o tema escuro');
    b.title = b.getAttribute('aria-label');
  }
  b.addEventListener('click', function () {
    var novo = html.dataset.tema === 'escuro' ? 'creme' : 'escuro';
    try { localStorage.setItem(CHAVE, novo); } catch (e) { /* sem armazenamento: vale só nesta página */ }
    html.dataset.tema = novo;
    document.dispatchEvent(new CustomEvent('tema', { detail: novo }));
  });
  document.addEventListener('tema', rotulo);
  sistema.addEventListener('change', aplicar);
  addEventListener('storage', function (e) { if (e.key === CHAVE) aplicar(); });
  addEventListener('pageshow', function (e) { if (e.persisted) aplicar(); });
  rotulo();
  nav.appendChild(b);
  eu.after(nav);
})();
