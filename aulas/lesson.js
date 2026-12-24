// Estrutura comum das aulas 5 em diante: monta a página (cena SVG, etapas, controles,
// leituras, gráficos, peças, teste rápido) a partir de uma descrição da aula.
import { fmt, createEngine, mountConfig } from './comum.js';
import { mountQuiz } from './quiz.js';
import { mountContexto } from './contexto.js';
import { kitCss, defs } from './desenho.js';
export { fmt };

export const mod = (a, m) => ((a % m) + m) % m;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const RAD = Math.PI / 180;

// ---- Transmissão: relações dos manuais de serviço da NS200 (pasta manuais/) ----
export const GEARS = [2.833, 2.067, 1.556, 1.238, 1.045, 0.917];   // manual de serviço (34/12, 31/15, 28/18, 26/21, 23/22, 22/24)
export const PRIMARY = 3.273;                                         // manual de serviço (72/22)
export const DRIVE_DEF = { front: 14, rear: 40, wheelR: 0.307 };      // 40/14 no manual FI ABS; pneu 130/70-17
const DK = 'aula-transmissao-v2';
export function loadDrive() {
  try { const s = JSON.parse(localStorage.getItem(DK) || 'null'); if (s && s.front > 0 && s.rear > 0 && s.wheelR > 0) return { ...DRIVE_DEF, ...s }; } catch (e) { /* sem armazenamento */ }
  return { ...DRIVE_DEF };
}
export function saveDrive(d) { try { localStorage.setItem(DK, JSON.stringify(d)); } catch (e) { /* ignora */ } }
export const totalRatio = (gear, d) => PRIMARY * GEARS[gear - 1] * (d.rear / d.front);
export const speedKmh = (rpm, gear, d) => rpm * 2 * Math.PI * d.wheelR * 3.6 / 60 / totalRatio(gear, d);

// ---- Fluxo de partículas ao longo de um caminho ----
export function along(path, t) {
  const L = []; let tot = 0;
  for (let i = 1; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); L.push(l); tot += l; }
  let d = mod(t, 1) * tot;
  for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const u = L[i] ? d / L[i] : 0; return [path[i][0] + (path[i + 1][0] - path[i][0]) * u, path[i][1] + (path[i + 1][1] - path[i][1]) * u]; } d -= L[i]; }
  return path[path.length - 1];
}
export const dotsMarkup = (id, n, col, r = 3) => Array.from({ length: n }, (_, i) => `<circle id="${id}${i}" r="${r}" fill="${col}" opacity="0"/>`).join('');
export function moveDots(id, n, path, ph, vis = true, col) {
  for (let i = 0; i < n; i++) {
    const el = document.getElementById(id + i); if (!el) continue;
    const p = along(path, i / n + ph);
    el.setAttribute('cx', p[0].toFixed(1)); el.setAttribute('cy', p[1].toFixed(1)); el.setAttribute('opacity', vis ? 0.9 : 0);
    if (col) el.setAttribute('fill', col);
  }
}

const CSS = `
  #sys { position: absolute; inset: 0; width: 100%; height: 100%; }
  #sys [data-part] { cursor: pointer; transition: opacity .15s; }
  #sys [data-part].sel { filter: drop-shadow(0 0 5px #fbbf24); }
  #sys .t1 { fill: var(--ink); font: 600 11.5px system-ui; }
  #sys .t2 { fill: var(--ink2); font: 600 11px ui-monospace, Menlo, monospace; }
  #sys .t3 { fill: var(--ink3); font: 10.5px system-ui; }
  /* peça fora de foco: o desenho fica fraco, mas o nome continua legível nos dois temas */
  #sys [data-part].fora > :not(text) { filter: opacity(.3); }
  #sys [data-part].fora > text { filter: opacity(.85); }
  #sys text { pointer-events: none; }
  .rngs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 14px; }
  .rngs label { display: flex; flex-direction: column; gap: 2px; font-size: 12px; color: var(--mut); }
  .rngs label b { color: var(--txt); font-variant-numeric: tabular-nums; }
  .rngs input[type=range], .rngs select { width: 100%; accent-color: var(--acc); }
  .rngs select { font: inherit; color: var(--txt); background: var(--btn); border: 1px solid var(--line); border-radius: 8px; padding: 5px 8px; }
  .tiles3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .stat { font-size: 12.5px; margin-top: 8px; color: var(--mut); }
  .stat b { color: var(--txt); }
  .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 650; }
  .pill.ok::before { content: '✓ '; } .pill.warn::before { content: '⚠ '; } .pill.bad::before { content: '✕ '; }
  .pill.ok { background: var(--ok-bg); color: var(--ok); } .pill.warn { background: var(--warn-bg); color: var(--acc2); } .pill.bad { background: var(--bad-bg); color: var(--bad); }
  .phase[hidden] { display: none; }
  .chart text { fill: var(--ink3); font: 9.5px system-ui; }
  .opts { display: flex; flex-direction: column; gap: 6px; margin: 8px 0; }
  .opts button { text-align: left; }
  .opts button.right { border-color: var(--ok); background: var(--ok-bg); }
  .opts button.wrong { border-color: var(--bad); background: var(--bad-bg); }
  #quizMsg { font-size: 13.5px; }
  .sm { width: 100%; font: inherit; color: var(--txt); background: var(--tile); border: 1px solid var(--line); border-radius: 8px; padding: 5px 8px; }
`;

export function mountLesson(o) {
  const $ = id => document.getElementById(id);
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  document.title = `Aula ${o.num} — ${o.title}`;
  const links = ['<a href="index.html">Todas as aulas</a>']
    .concat(o.prev ? [`<a href="${o.prev}">‹ Aula ${o.num - 1}</a>`] : [], o.next ? [`<a href="${o.next}">Aula ${o.num + 1} ›</a>`] : []).join('');
  const inputs = o.inputs || [], selects = o.selects || [], toggles = o.toggles || [], buttons = o.buttons || [];
  const wrap = document.createElement('div'); wrap.className = 'aula';
  wrap.innerHTML = `
  <header>${links}<h1>Aula ${o.num} · ${o.title}</h1><span class="sub" id="subtitle"></span></header>
  <main>
    <section id="left">
      <div id="stage"><svg id="sys" viewBox="${o.viewBox || '0 0 760 510'}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${o.aria || o.title}"></svg>
        <div class="phase" id="phase" hidden></div><div class="hint">Toque numa peça para ver o que ela faz</div></div>
      <div id="controls">
        <button id="play" aria-label="Pausar ou continuar a animação">❚❚ Pausar</button>
        <span class="seg" role="group" aria-label="Velocidade da animação"><button data-speed="0.25">0,25×</button><button data-speed="0.5" class="on">0,5×</button><button data-speed="1">1×</button></span>
        ${(o.presets || []).length ? `<span class="seg" role="group" aria-label="Atalhos">${o.presets.map((p, i) => `<button data-preset="${i}">${p.label}</button>`).join('')}</span>` : ''}
        ${buttons.map((b, i) => `<button data-btn="${i}">${b.label}</button>`).join('')}
        ${toggles.map(t => `<label class="chk"><input type="checkbox" id="tg_${t.id}" ${t.val ? 'checked' : ''}/> ${t.label}</label>`).join('')}
      </div>
    </section>
    <aside id="side">
      <div id="steps" role="tablist" aria-label="Etapas da aula"></div>
      <div class="card"><h2 id="stepTitle"></h2><div id="stepText"></div><div class="nav"><button id="prev">← Anterior</button><button id="next">Próxima →</button></div></div>
      ${inputs.length || selects.length ? `<div class="card"><h3>${o.inputsTitle || 'Condições · mexa e veja o que acontece'}</h3><div class="rngs">
        ${inputs.map(i => `<label>${i.label} <b id="v_${i.id}"></b><input type="range" id="in_${i.id}" min="${i.min}" max="${i.max}" step="${i.step || 1}" value="${i.val}" /></label>`).join('')}
        ${selects.map(s => `<label>${s.label}<select id="se_${s.id}">${s.options.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`).join('')}
      </div></div>` : ''}
      <div class="card"><h3>${o.tilesTitle || 'Agora'}</h3><div class="tiles3" id="tiles"></div><div class="stat" id="stat"></div></div>
      ${(o.charts || []).map(c => `<div class="card"><h3>${c.title}</h3><svg class="chart" id="ch_${c.id}" viewBox="${c.vb || '0 0 320 132'}" width="100%" role="img" aria-label="${c.title}"></svg>${c.cap ? `<div class="src">${c.cap}</div>` : ''}</div>`).join('')}
      <div class="card"><h3>Peça selecionada</h3><div id="partInfo"><em>Toque numa peça do esquema.</em></div></div>
      <div class="card" id="quiz" hidden><h3>Teste rápido</h3><div id="quizBody"></div></div>
      ${o.notes ? `<div class="card"><h3>O que é do manual e o que é estimativa</h3><div class="src" style="font-size:12.5px">${o.notes}</div></div>` : ''}
      ${o.calib ? `<div class="card"><h3>${o.calib.title}</h3><div class="cfg-grid">${o.calib.fields.map(f => `<label>${f.label}<input type="number" id="ca_${f.id}" min="${f.min}" max="${f.max}" step="${f.step}" inputmode="decimal" value="${f.val}" /></label>`).join('')}</div></div>` : ''}
      <div id="cfgCard"></div>
    </aside>
  </main>`;
  document.body.insertBefore(wrap, document.getElementById('barra-site')?.nextSibling ?? document.body.firstChild);

  const svg = $('sys');
  const S = { t: 0, step: 0, sel: null, playing: true, speed: 0.5, M: {}, E: null };
  inputs.forEach(i => { S[i.id] = i.val; });
  selects.forEach(s => { S[s.id] = s.options[0][0]; });
  toggles.forEach(t => { S[t.id] = !!t.val; });
  if (o.calib) o.calib.fields.forEach(f => { S[f.id] = f.val; });
  Object.assign(S, o.state || {});
  let E = null;
  if (o.engine) { E = createEngine(); S.E = E; }

  // kit: true → cena no estilo de desenho técnico (desenho.js): materiais, hachuras e cores que seguem o tema
  if (o.kit) { kitCss(); svg.classList.add('kit'); }
  svg.innerHTML = (o.kit ? defs('k') : '') + o.scene(S);
  if (o.init) o.init(S, svg, $);

  const parts = () => svg.querySelectorAll('[data-part]');
  function highlights() {
    const focus = o.focus ? o.focus[S.step] : null;
    parts().forEach(el => {
      const id = el.dataset.part;
      const dim = S.sel ? S.sel !== id : (focus && focus.length ? !focus.includes(id) : false);
      el.classList.toggle('fora', !!dim); el.classList.toggle('sel', S.sel === id);
      // acessível pelo teclado: Tab chega na peça; Enter ou espaço seleciona
      if (!el.hasAttribute('tabindex')) { el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); }
      const nome = o.parts[id] && o.parts[id].name; if (nome) el.setAttribute('aria-label', nome);
      el.setAttribute('aria-pressed', S.sel === id ? 'true' : 'false');
    });
  }
  function partInfo() {
    const p = S.sel && o.parts[S.sel];
    $('partInfo').innerHTML = p ? `<b>${p.name}</b><br>${typeof p.desc === 'function' ? p.desc(S, S.M) : p.desc}` : '<em>Toque numa peça do esquema.</em>';
  }
  svg.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest && e.target.closest('[data-part]'); if (!el) return;
    e.preventDefault(); el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  svg.addEventListener('click', e => {
    const el = e.target.closest('[data-part]'); if (!el) { return; }
    S.sel = S.sel === el.dataset.part ? null : el.dataset.part; partInfo(); highlights();
  });

  function stepText() { const s = o.steps[S.step]; $('stepTitle').textContent = `${S.step + 1}. ${s.title}`; $('stepText').innerHTML = s.text(S, S.M); }
  function paint(textToo = true) {
    S.M = o.model(S);
    inputs.forEach(i => { $('v_' + i.id).textContent = i.show ? i.show(S[i.id], S) : `${S[i.id]}${i.unit ? ' ' + i.unit : ''}`; });
    const tl = o.tiles(S, S.M);
    $('tiles').innerHTML = tl.map(([k, v]) => `<div class="tile"><small>${k}</small><strong style="font-size:15px">${v}</strong></div>`).join('');
    $('stat').innerHTML = o.status ? o.status(S, S.M) : '';
    (o.charts || []).forEach(c => { $('ch_' + c.id).innerHTML = c.draw(S, S.M); });
    if (o.subtitle) $('subtitle').textContent = o.subtitle(S);
    if (textToo) { stepText(); partInfo(); }
    if (o.after) o.after(S, S.M, svg, $);
  }

  // etapas
  const stepsEl = $('steps');
  o.steps.forEach((s, i) => { const b = document.createElement('button'); b.textContent = i + 1; b.title = s.title; b.setAttribute('role', 'tab'); b.addEventListener('click', () => setStep(i)); stepsEl.appendChild(b); });
  function setStep(i) {
    S.step = clamp(i, 0, o.steps.length - 1);
    [...stepsEl.children].forEach((b, k) => { b.classList.toggle('on', k === S.step); b.setAttribute('aria-selected', k === S.step); });
    $('prev').disabled = S.step === 0; $('next').disabled = S.step === o.steps.length - 1;
    $('quiz').hidden = !(o.quiz && S.step === o.steps.length - 1);
    if (o.onStep) o.onStep(S, svg, $);
    S.M = S.M && Object.keys(S.M).length ? S.M : o.model(S);
    stepText(); highlights();
  }
  $('prev').addEventListener('click', () => setStep(S.step - 1)); $('next').addEventListener('click', () => setStep(S.step + 1));

  mountContexto(o.num, $('side'));
  // teste rápido (várias perguntas, alternativas embaralhadas, pontuação salva)
  if (o.quiz) mountQuiz($('quizBody'), { id: `aula${o.num}`, questions: o.quiz.questions });

  // entradas
  inputs.forEach(i => $('in_' + i.id).addEventListener('input', e => { S[i.id] = +e.target.value; paint(); }));
  selects.forEach(s => $('se_' + s.id).addEventListener('change', e => { S[s.id] = e.target.value; if (s.onChange) s.onChange(S, $); paint(); }));
  toggles.forEach(t => $('tg_' + t.id).addEventListener('change', e => { S[t.id] = e.target.checked; paint(); }));
  const setInput = (id, v) => { S[id] = v; const el = $('in_' + id); if (el) el.value = v; };
  (o.presets || []).length && document.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
    const p = o.presets[+b.dataset.preset];
    for (const k in p.set) { if (k in S && toggles.some(t => t.id === k)) { S[k] = p.set[k]; $('tg_' + k).checked = !!p.set[k]; } else if (selects.some(s => s.id === k)) { S[k] = p.set[k]; $('se_' + k).value = p.set[k]; } else setInput(k, p.set[k]); }
    paint();
  }));
  buttons.forEach((b, i) => document.querySelector(`[data-btn="${i}"]`).addEventListener('click', () => { b.run(S, { setInput, paint, $ }); paint(); }));
  if (o.calib) o.calib.fields.forEach(f => $('ca_' + f.id).addEventListener('input', e => {
    const v = parseFloat(String(e.target.value).replace(',', '.')); const ok = Number.isFinite(v) && v >= f.min && v <= f.max;
    e.target.classList.toggle('bad', !ok); if (!ok) return; S[f.id] = v; if (o.calib.onChange) o.calib.onChange(S); paint();
  }));

  // reprodução
  const playBtn = $('play');
  const setPlaying = p => { S.playing = p; playBtn.textContent = p ? '❚❚ Pausar' : '▶ Continuar'; };
  playBtn.addEventListener('click', () => setPlaying(!S.playing));
  document.querySelectorAll('[data-speed]').forEach(b => b.addEventListener('click', () => { S.speed = +b.dataset.speed; document.querySelectorAll('[data-speed]').forEach(x => x.classList.toggle('on', x === b)); }));
  document.addEventListener('keydown', e => {
    if (e.target !== document.body) return;
    if (e.key === 'ArrowRight') setStep(S.step + 1); else if (e.key === 'ArrowLeft') setStep(S.step - 1); else if (e.key === ' ') { e.preventDefault(); setPlaying(!S.playing); }
  });
  let last = performance.now(), acc = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const dts = S.playing ? dt * S.speed : 0;
    S.t += dts;
    if (o.frame && o.frame(S, S.M, dts, svg, $, dt)) { acc += dt; if (acc > 0.15) { acc = 0; paint(false); stepTextLive(); } }
    requestAnimationFrame(frame);
  }
  let lastTxt = '';
  function stepTextLive() { if (!o.liveText) return; const h = o.steps[S.step].text(S, S.M); if (h !== lastTxt) { lastTxt = h; $('stepText').innerHTML = h; } }

  if (o.engine) mountConfig(E, $('cfgCard'), () => { paint(); });
  else $('cfgCard').remove();
  setStep(0); paint(); highlights();
  requestAnimationFrame(frame);
  return { S, paint, setInput, $ };
}

// ---- Curva de torque estimada, ancorada em dois pontos do manual: 18,6 N·m a 8.000 rpm e 24 CV a 9.750 rpm ----
export function torqueNm(rpm, scale = 1, rpmScale = 1) {
  const r = rpm / rpmScale;
  if (r <= 0 || r > 10500) return 0;
  // abaixo de 8.000 rpm: parábola; acima: expoente 2,366, escolhido para que a potência tenha o pico exatamente em 9.750 rpm, com 24 cv
  const d = (r - 8000) / 1000, queda = d >= 0 ? 0.018755 * Math.pow(d, 2.366) : 0.016 * d * d;
  return 18.6 * scale * Math.max(0.4, 1 - queda);
}
export const powerKw = (rpm, t) => t * rpm * 2 * Math.PI / 60 / 1000;
