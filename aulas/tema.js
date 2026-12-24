// Aplica o tema no <head>, antes da primeira pintura, para a aula não piscar. O botão e a troca ficam na barra
// comum do site (../comum/barra.js), que usa a mesma chave: a escolha vale para todos os módulos.
(function () {
  var salvo = null;
  try { salvo = localStorage.getItem('aulas-tema'); } catch (e) { /* navegação privada */ }
  var escuro = salvo ? salvo === 'escuro' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.tema = escuro ? 'escuro' : 'creme';
})();
