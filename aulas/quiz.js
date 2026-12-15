// Teste rápido com várias perguntas: alternativas embaralhadas, explicação a cada resposta,
// pontuação final e melhor resultado salvo no navegador (usado também pelo índice das aulas).
const KEY = 'aula-quiz-v1';

export function quizProgress() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
}
function saveBest(id, score, total) {
  try {
    const all = quizProgress(), old = all[id];
    if (!old || score >= old.best || old.total !== total) all[id] = { best: Math.max(score, old && old.total === total ? old.best : 0), total };
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch (e) { /* sem armazenamento */ }
}
const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const val = v => typeof v === 'function' ? v() : v;

// questions: [{ q, opts: [[texto, correta(0|1)], ...], why }]; q e opts podem ser funções (valem na hora de mostrar)
export function mountQuiz(host, { id, questions }) {
  const n = questions.length;
  let i = 0, score = 0, answered = false;
  const render = () => {
    host.innerHTML = '';
    const best = quizProgress()[id];
    if (i >= n) {
      saveBest(id, score, n);
      const b = quizProgress()[id];
      const d = document.createElement('div');
      d.innerHTML = `<p style="font-size:16px;margin:6px 0"><b>Você acertou ${score} de ${n}.</b></p><p class="src">Melhor resultado: ${b ? b.best : score} de ${n}.</p>`;
      const again = document.createElement('button'); again.textContent = '↻ Refazer o teste';
      again.addEventListener('click', () => { i = 0; score = 0; render(); });
      d.appendChild(again); host.appendChild(d); return;
    }
    const q = questions[i];
    const head = document.createElement('div'); head.className = 'src'; head.style.marginBottom = '4px';
    head.textContent = `Pergunta ${i + 1} de ${n}${best && best.total === n ? ` · melhor: ${best.best}/${n}` : ''}`;
    const qq = document.createElement('div'); qq.textContent = val(q.q);
    const box = document.createElement('div'); box.className = 'opts';
    const msg = document.createElement('div'); msg.setAttribute('aria-live', 'polite'); msg.style.fontSize = '13.5px';
    const next = document.createElement('button'); next.hidden = true; next.textContent = i + 1 < n ? 'Próxima pergunta →' : 'Ver resultado';
    next.addEventListener('click', () => { i++; render(); });
    answered = false;
    shuffle(val(q.opts)).forEach(([t, ok]) => {
      const b = document.createElement('button'); b.textContent = t;
      b.addEventListener('click', () => {
        if (answered) return; answered = true;
        b.classList.add(ok ? 'right' : 'wrong');
        if (ok) score++; else [...box.children].forEach(x => { if (x._ok) x.classList.add('right'); });
        msg.textContent = (ok ? 'Certo! ' : 'Não é bem isso. ') + (val(q.why) || '');
        next.hidden = false; next.focus();
      });
      b._ok = !!ok; box.appendChild(b);
    });
    host.append(head, qq, box, msg, next);
  };
  render();
}
