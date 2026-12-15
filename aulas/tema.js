// Tema das aulas: creme (padrão, estilo prancha técnica) ou escuro. Carregado no <head> como script comum,
// para aplicar o tema antes da primeira pintura e não piscar. A escolha fica salva no navegador.
(function () {
  var CHAVE = 'aulas-tema', raiz = document.documentElement, salvo = null;
  try { salvo = localStorage.getItem(CHAVE); } catch (e) { /* navegação privada */ }
  raiz.dataset.tema = salvo === 'escuro' ? 'escuro' : 'creme';

  function rotulo(b) {
    var escuro = raiz.dataset.tema === 'escuro';
    b.textContent = escuro ? '☀ Creme' : '☾ Escuro';
    b.setAttribute('aria-label', escuro ? 'Mudar para o tema creme' : 'Mudar para o modo escuro');
    b.setAttribute('aria-pressed', String(escuro));
  }
  function botao() {
    var h = document.querySelector('header');
    if (!h || h.querySelector('.tema')) return !!h;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tema'; rotulo(b);
    b.addEventListener('click', function () {
      var novo = raiz.dataset.tema === 'escuro' ? 'creme' : 'escuro';
      raiz.dataset.tema = novo; rotulo(b);
      try { localStorage.setItem(CHAVE, novo); } catch (e) { /* sem armazenamento */ }
      document.dispatchEvent(new CustomEvent('tema', { detail: novo }));
    });
    h.appendChild(b);
    return true;
  }
  // O cabeçalho de algumas aulas é criado por script (lesson.js): espera ele aparecer.
  if (!botao()) {
    var obs = new MutationObserver(function () { if (botao()) obs.disconnect(); });
    obs.observe(raiz, { childList: true, subtree: true });
    setTimeout(function () { obs.disconnect(); }, 10000);
  }
})();
