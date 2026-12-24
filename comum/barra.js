// Barra de navegação comum a todos os módulos do site. Script comum (não módulo), chamado no começo do <body>:
//   <script src="../comum/barra.js" data-modulo="aulas"></script>
// Os endereços são calculados a partir do endereço deste arquivo, então servem no Pages (/moto/) e no servidor local (/).
// As cores vêm das variáveis de cada página (laboratório, aulas ou figura), com reserva escura para o simulador.
(function () {
  var MODULOS = [
    ['inicio', 'Início', 'inicio/'],
    ['aulas', 'Aulas', 'aulas/'],
    ['pecas', 'Peças', 'pecas/'],
    ['manutencao', 'Manutenção', 'manutencao/'],
    ['lab', 'Laboratório', 'lab/'],
    // P35.2: passa a apontar para simuladores/, e o início para a raiz.
    ['simuladores', 'Simuladores', ''],
  ];
  var eu = document.currentScript, raiz = new URL('../', eu.src).pathname, atual = eu.dataset.modulo;
  var estilo = document.createElement('style');
  estilo.textContent =
    ':root{--barra:42px}' +
    '#barra-site{box-sizing:border-box;flex:none;height:var(--barra);display:flex;align-items:stretch;gap:2px;padding:0 10px;overflow:hidden;' +
    'font:500 14px/1 system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--papel,var(--panel,var(--anatomy-card,#0f172a)));' +
    'color:var(--tinta,var(--txt,var(--anatomy-strong,#e2e8f0)));border-bottom:1px solid var(--linha,var(--line,var(--anatomy-faint,#334155)))}' +
    '#barra-site a{display:flex;align-items:center;justify-content:center;padding:0 12px;margin:0;color:inherit;font:inherit;text-decoration:none;white-space:nowrap;border:solid transparent;border-width:3px 0}' +
    '#barra-site a:hover{text-decoration:underline;text-underline-offset:4px}' +
    '#barra-site a:focus-visible{outline:2px solid currentColor;outline-offset:-4px}' +
    '#barra-site a[aria-current]{color:var(--diant,var(--acc,var(--anatomy-strong,#38bdf8)));border-bottom-color:currentColor}' +
    '@media (max-width:600px){:root{--barra:86px}#barra-site{display:grid;grid-template-columns:repeat(3,1fr);gap:0;padding:0 4px}#barra-site a{padding:0 4px;border-width:2px 0}}' +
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
  eu.after(nav);
})();
