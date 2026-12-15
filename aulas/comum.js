// Código compartilhado das aulas: modelos de moto, geometria derivada e o cartão "Motor" (medidas editáveis).
// conf: manual = manual de serviço desta pasta · ficha = fichas técnicas públicas · conferir = ainda não conferido.
export const PRESETS = [
  { id: 'ns200', brand: 'Bajaj', name: 'Dominar NS200 / Pulsar NS200', bore: 72.0, stroke: 49.0, cr: 11.0, rod: 110, conf: 'manual' },
  { id: 'p150', brand: 'Bajaj', name: 'Pulsar 150', bore: 57.0, stroke: 58.6, cr: 9.8, conf: 'conferir' },
  { id: 'ns160', brand: 'Bajaj', name: 'Pulsar NS160', bore: 58.0, stroke: 60.7, cr: 9.8, conf: 'ficha' },
  { id: 'p220', brand: 'Bajaj', name: 'Pulsar 220F', bore: 67.0, stroke: 62.4, cr: 9.5, conf: 'conferir' },
  { id: 'd400', brand: 'Bajaj', name: 'Dominar 400', bore: 89.0, stroke: 60.4, cr: 12.0, conf: 'ficha' },
  { id: 'cg125', brand: 'Honda', name: 'CG 125', bore: 52.4, stroke: 57.8, cr: 9.0, conf: 'conferir' },
  { id: 'pop110', brand: 'Honda', name: 'Pop 110i / Biz 110i', bore: 50.0, stroke: 55.6, cr: 9.3, conf: 'conferir' },
  { id: 'cg160', brand: 'Honda', name: 'CG 160 Fan / Titan', bore: 57.3, stroke: 63.0, cr: 9.5, conf: 'ficha' },
  { id: 'cbr250', brand: 'Honda', name: 'CBR 250R', bore: 76.0, stroke: 55.0, cr: 10.7, conf: 'conferir' },
  { id: 'ybr125', brand: 'Yamaha', name: 'YBR 125 / Factor 125', bore: 54.0, stroke: 54.0, cr: 10.0, conf: 'ficha' },
  { id: 'mt15', brand: 'Yamaha', name: 'MT-15 / R15', bore: 58.0, stroke: 58.7, cr: 11.6, conf: 'conferir' },
  { id: 'fazer250', brand: 'Yamaha', name: 'Fazer 250 (YS 250)', bore: 74.0, stroke: 58.0, cr: 9.8, conf: 'ficha' }
];
PRESETS.forEach(p => { if (p.rod == null) p.rod = Math.round(p.stroke * 2); });
export const byId = id => PRESETS.find(p => p.id === id);

const CONF = {
  manual: ['manual', 'Medidas do manual de serviço'],
  ficha: ['ficha', 'Fichas técnicas públicas'],
  conferir: ['conferir', 'Conferir no manual'],
  custom: ['custom', 'Editado por você']
};
const NOTE = {
  manual: 'Diâmetro, curso e compressão vêm do manual de serviço da NS200 desta pasta.',
  ficha: 'Valores de fichas técnicas públicas, que podem variar por ano e mercado. Confira no manual da sua moto.',
  conferir: 'Valores de catálogo ainda não conferidos com o manual. Use com cuidado e edite se souber o valor correto.',
  custom: 'Medidas editadas por você.'
};
const KEY = 'aula-motor-cfg-v1';
const LIM = { bore: [30, 130], stroke: [30, 110], cr: [5, 16], rod: [40, 260] };

export const fmt = (n, d = 1) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const nf = n => { const r = Math.round(n * 10) / 10; return fmt(r, Number.isInteger(r) ? 0 : 1); };

/** Estado do motor e medidas derivadas (mm, cc). Chame recompute() depois de mudar E.cfg. */
export function createEngine() {
  const E = { cfg: { presetId: 'ns200', base: 'ns200', bore: 72, stroke: 49, rod: 110, cr: 11 } };
  const clamp = (v, [a, b]) => Math.min(b, Math.max(a, v));
  E.pinY = th => E.R * Math.cos(th) + Math.sqrt(E.ROD * E.ROD - (E.R * Math.sin(th)) ** 2);
  E.recompute = () => {
    const c = E.cfg;
    E.BORE = clamp(+c.bore || 72, LIM.bore); E.STROKE = clamp(+c.stroke || 49, LIM.stroke); E.CR = clamp(+c.cr || 11, LIM.cr);
    E.ROD = Math.min(260, Math.max(+c.rod || 2 * E.STROKE, E.STROKE * 1.3));
    E.R = E.STROKE / 2; E.K = E.BORE / 72; E.AREA = Math.PI * (E.BORE / 2) ** 2;
    E.VD = E.AREA * E.STROKE / 1000; E.VC = E.VD / (E.CR - 1);
    E.PIN_TDC = E.pinY(0); E.PIN_BDC = E.pinY(Math.PI);
    E.CROWN = 26 * E.K; E.HEAD_Y = E.PIN_TDC + E.CROWN + 5 * E.K;
    E.yT = E.PIN_TDC + E.CROWN; E.yB = E.PIN_BDC + E.CROWN;
    E.LH = E.HEAD_Y - (E.PIN_BDC - 8 * E.K); E.LY = E.HEAD_Y - E.LH / 2;
  };
  E.isNs = () => E.cfg.presetId === 'ns200';
  E.name = () => (E.cfg.presetId === 'custom' ? 'Motor personalizado' : byId(E.cfg.presetId).name);
  E.moto = () => (E.cfg.presetId === 'custom' ? 'O motor' : `O motor da ${byId(E.cfg.base).name.split(' / ')[0]}`);
  return E;
}

/** Monta o cartão "Motor" em `host` e chama onChange({refit}) quando algo muda. Devolve { refresh }. */
export function mountConfig(E, host, onChange) {
  host.classList.add('card');
  host.innerHTML = `
    <h3>Motor · escolha ou edite as medidas</h3>
    <select id="selPreset" aria-label="Modelo de moto"></select>
    <div class="cfg-grid">
      <label>Diâmetro (mm)<input type="number" id="iBore" min="30" max="130" step="0.1" inputmode="decimal" /></label>
      <label>Curso (mm)<input type="number" id="iStroke" min="30" max="110" step="0.1" inputmode="decimal" /></label>
      <label>Biela, centro a centro (mm)<input type="number" id="iRod" min="40" max="260" step="0.1" inputmode="decimal" /></label>
      <label>Taxa de compressão (:1)<input type="number" id="iCr" min="5" max="16" step="0.1" inputmode="decimal" /></label>
    </div>
    <div class="tiles" style="margin-top:10px">
      <div class="tile"><small>Cilindrada</small><strong id="tVD"></strong></div>
      <div class="tile"><small>Câmara (PMS)</small><strong id="tVC"></strong></div>
      <div class="tile"><small>Curso ÷ diâm.</small><strong id="tRatio"></strong></div>
    </div>
    <div class="cfg-row"><span class="badge" id="badge"></span><button id="resetCfg" style="margin-left:auto">Restaurar modelo</button></div>
    <p class="src" id="srcNote" style="margin:8px 0 0"></p>`;
  const $ = id => host.querySelector('#' + id), cfg = E.cfg;
  const sel = $('selPreset'), inp = { bore: $('iBore'), stroke: $('iStroke'), rod: $('iRod'), cr: $('iCr') };
  for (const brand of ['Bajaj', 'Honda', 'Yamaha']) {
    const og = document.createElement('optgroup'); og.label = brand;
    PRESETS.filter(p => p.brand === brand).forEach(p => {
      const o = document.createElement('option'); o.value = p.id;
      o.textContent = `${p.name} · ${fmt(Math.PI / 4 * p.bore ** 2 * p.stroke / 1000, 0)} cc`; og.appendChild(o);
    });
    sel.appendChild(og);
  }
  const oc = document.createElement('option'); oc.value = 'custom'; oc.textContent = 'Personalizado'; sel.appendChild(oc);

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { /* sem armazenamento */ } };
  const fill = () => { for (const k in inp) inp[k].value = cfg[k]; };
  function refresh() {
    sel.value = cfg.presetId;
    const c = cfg.presetId === 'custom' ? 'custom' : byId(cfg.base).conf;
    $('badge').className = `badge ${CONF[c][0]}`; $('badge').textContent = CONF[c][1];
    $('srcNote').textContent = `${NOTE[c]} O comprimento da biela é estimado (2 × curso), pois fichas públicas raramente o informam.`;
    $('tVD').textContent = `${fmt(E.VD)} cc`; $('tVC').textContent = `${fmt(E.VC)} cc`; $('tRatio').textContent = fmt(E.STROKE / E.BORE, 2);
    $('resetCfg').disabled = cfg.presetId !== 'custom' && ['bore', 'stroke', 'rod', 'cr'].every(k => +cfg[k] === byId(cfg.base)[k]);
  }
  const change = refit => { E.recompute(); refresh(); save(); onChange({ refit }); };
  function loadPreset(id) {
    const p = byId(id); if (!p) return;
    Object.assign(cfg, { presetId: id, base: id, bore: p.bore, stroke: p.stroke, rod: p.rod, cr: p.cr });
    fill(); change(true);
  }
  sel.addEventListener('change', () => { if (sel.value === 'custom') { cfg.presetId = 'custom'; change(false); } else loadPreset(sel.value); });
  $('resetCfg').addEventListener('click', () => loadPreset(cfg.base));
  for (const k in inp) {
    inp[k].addEventListener('input', () => {
      const v = parseFloat(inp[k].value.replace(',', '.')), [lo, hi] = LIM[k];
      const ok = Number.isFinite(v) && v >= lo && v <= hi;
      inp[k].classList.toggle('bad', !ok);
      if (!ok) return;
      cfg[k] = v; cfg.presetId = 'custom'; change(false);
    });
    inp[k].addEventListener('change', () => {
      E.recompute(); fill(); inp.rod.value = E.ROD; cfg.rod = E.ROD;
      Object.values(inp).forEach(i => i.classList.remove('bad')); save();
    });
  }

  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && (saved.presetId === 'custom' || byId(saved.presetId)) && byId(saved.base)) Object.assign(cfg, saved);
  } catch (e) { /* ignora */ }
  E.recompute(); fill(); refresh();
  return { refresh };
}
