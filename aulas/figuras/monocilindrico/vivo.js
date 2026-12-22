const $ = (s) => document.querySelector(s);
const palco = $(".iso-stage"), figura = palco.querySelector("svg"), cena = figura.querySelector("[data-cena]");
const porNome = (attr) => {
  const mapa = {};
  for (const el of figura.querySelectorAll(`[data-${attr}]`)) (mapa[el.dataset[attr]] ||= []).push(el);
  return mapa;
};
const elL = porNome("l"), elT = porNome("t"), elG = porNome("g"), elF = porNome("f"), elE = porNome("e");
const elM = Object.fromEntries(Object.entries(porNome("m")).map(([n, [g]]) => [n, Object.fromEntries([...g.children].filter((f) => f.dataset.k).map((f) => [f.dataset.k, f]))]));
const camaraG = figura.querySelector("[data-camara]"), faisca = figura.querySelector("[data-faisca]");
const dado = Object.fromEntries([...document.querySelectorAll("[data-d]")].map((e) => [e.dataset.d, e]));
const cursor = $("[data-cursor]"), leitura = $("[data-readout]"), titulo = $("[data-titulo]"), texto = $("[data-texto]");
const bGirar = $("[data-girar]"), bSeparar = $("[data-separar]"), vel = $("[data-vel]"), ciclo = $("[data-ciclo]"), lento = $("[data-lento]");
const botoes = [...document.querySelectorAll("[data-ir]")];
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const CORES = {
  light: { fresco: [62, 99, 221], quente: [232, 89, 12], frio: [138, 122, 108] },
  dark: { fresco: [107, 155, 255], quente: [255, 138, 61], frio: [140, 122, 108] },
};
const num = (x, d = 0) => x.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d }).replace("-0", "0");
const FALAS = [
  [0, "Admissão", "O pistão desce e o volume cresce. A pressão cai um pouco abaixo da atmosfera, e o ar com gasolina entra pela válvula de admissão, que o comando mantém aberta."],
  [180, "Compressão começa", "O pistão já sobe, mas a admissão só fecha 30° depois do ponto morto inferior. O ar que vem embalado pelo duto ainda consegue entrar."],
  [210, "Compressão", "As duas válvulas estão fechadas. O pistão espreme a mistura até 1/11 do volume, e ela esquenta. Aqui o motor gasta energia: quem empurra o pistão é o embalo do virabrequim."],
  [335, "Centelha", "A vela dispara 25° antes de o pistão chegar ao topo. A queima leva tempo, então precisa começar cedo para a pressão máxima chegar logo depois do ponto morto superior."],
  [360, "Expansão", "A chama se espalha pela câmara e a pressão chega a 60 bar uns 12° depois do topo: cerca de 2,5 toneladas de força sobre o pistão. É o tempo que move o motor; os outros três consomem parte dessa energia."],
  [400, "Expansão", "O gás quente continua empurrando enquanto o volume cresce, e a pressão cai depressa. A biela transforma essa força em torque no virabrequim."],
  [505, "Escape abre", "Perto do fim da descida sobra pouca força para aproveitar. A válvula de escape abre 35° antes do ponto morto inferior, e a pressão restante já expulsa boa parte do gás."],
  [540, "Escape", "O pistão sobe e varre o gás queimado para fora. No topo, a válvula de escape fecha, a de admissão começa a abrir e o ciclo recomeça."],
];
let c = C0, alvo = null, girando = !quieto.matches, sep = 0, sepAlvo = 0, visivel = true, quadro = 0, antes = 0, tracoA = 0, tracoE = 0, falaAtual = "", arrastando = false;
// Segundos por ciclo de 720°, de 24 s (lento) a 2 s.
const periodo = () => 24 * Math.pow(2 / 24, vel.value / 100);
const ALTURAS = { 1: 62, 1.5: 98, 2: 134, 3: 196 };

function desenha() {
  const cc = mod(c, 720);
  const s = solidosDe(cc, P), l = linhasDe(cc, P), d = deslocsDe(cc);
  const t = tintaDe(cc, CORES[document.body.dataset.theme] || CORES.light);
  for (const n in elM) { const e = elM[n], p = s[n]; for (const chave of ["fill", "atras", "top", "crease", "outline"]) e[chave].setAttribute("d", p[chave]); for (let i = 0; i < 4; i++) e[i].setAttribute("d", p.shades[i]); }
  for (const n in elL) for (const e of elL[n]) e.setAttribute("d", l[n]);
  for (const n in elT) for (const e of elT[n]) e.setAttribute("transform", translateAlong(P, d[n]));
  for (const n in elG) for (const e of elG[n]) e.style.fill = t[n];
  elF.fluxoAdm[0].style.opacity = Math.min(1, t.fluxoAdm * 1.6); elF.fluxoAdm[0].style.strokeDashoffset = tracoA;
  elF.fluxoEsc[0].style.opacity = Math.min(1, t.fluxoEsc * 1.6); elF.fluxoEsc[0].style.strokeDashoffset = tracoE;
  faisca.setAttribute("opacity", t.faisca.toFixed(3));
  const e = sep * sep * (3 - 2 * sep);
  for (const n in elE) for (const g of elE[n]) g.setAttribute("transform", translateAlong(P, [0, 0, ALTURAS[n] * e]));
  camaraG.style.opacity = Math.max(0, 1 - e * 4);
  const esc = 1 - 0.3 * e;
  cena.setAttribute("transform", `translate(${(320 * (1 - esc)).toFixed(2)} ${(682 * (1 - esc)).toFixed(2)}) scale(${esc.toFixed(4)})`);
  const p = pressao(cc);
  dado.giro.textContent = `${num(cc % 360)}° (volta ${cc < 360 ? 1 : 2})`; dado.came.textContent = `${num(cc / 2)}°`;
  dado.p.textContent = `${num(p, p < 10 ? 2 : 1)} bar`; dado.v.textContent = `${num(volume(cc), 1)} cm³`;
  dado.la.textContent = `${num(levante(cc, "adm"), 1)} mm`; dado.le.textContent = `${num(levante(cc, "esc"), 1)} mm`;
  dado.s.textContent = `${num(curso(cc), 1)} mm`; dado.t.textContent = `${num(torqueGas(cc))} N·m`;
  leitura.textContent = `${num(cc)}° de 720° · ${num(p, 1)} bar`;
  cursor.setAttribute("x1", cc); cursor.setAttribute("x2", cc);
  const f = FALAS.findLast((x) => cc >= x[0]);
  if (falaAtual !== f) { falaAtual = f; titulo.textContent = f[1]; texto.textContent = f[2]; }
  botoes.forEach((b, i) => b.setAttribute("aria-current", String(Math.floor(cc / 180) === i)));
  palco.setAttribute("aria-valuenow", Math.round(cc)); palco.setAttribute("aria-valuetext", `${f[1]}, ${Math.round(cc)} graus, ${num(p, 1)} bar`);
}
function passo(agora) {
  quadro = 0;
  const dt = antes ? Math.min((agora - antes) / 1000, 0.05) : 1 / 60;
  antes = agora;
  const c1 = c;
  if (alvo !== null) {
    c += (alvo - c) * (quieto.matches ? 1 : 1 - Math.exp(-dt / 0.16));
    if (Math.abs(alvo - c) < 0.05) { c = alvo; if (!arrastando) alvo = null; }
  } else if (girando) c += (720 / periodo()) * dt;
  sep = quieto.matches ? sepAlvo : sep + Math.sign(sepAlvo - sep) * Math.min(Math.abs(sepAlvo - sep), dt / 0.9);
  const g = gas(c), giro = Math.min(40, Math.abs(c - c1));
  tracoA += g.fluxoAdm * giro * 0.55; tracoE -= g.fluxoEsc * giro * 0.55;
  desenha();
  if (visivel && (girando || alvo !== null || sep !== sepAlvo)) quadro = requestAnimationFrame(passo); else antes = 0;
}
const anda = () => { if (!quadro && visivel) quadro = requestAnimationFrame(passo); };
function gira(sim) { girando = sim; if (sim) alvo = null; bGirar.textContent = sim ? "Pausar" : "Girar"; anda(); }
function vai(novo) { if (girando) gira(false); alvo = novo; anda(); }
const base = () => (alvo === null ? c : alvo);
const vaiPara = (g) => vai(base() + mod(g - base(), 720)); // sempre para a frente, como o motor gira
bGirar.onclick = () => gira(!girando);
bSeparar.onclick = () => { sepAlvo = sepAlvo ? 0 : 1; bSeparar.textContent = sepAlvo ? "Juntar as peças" : "Separar as peças"; bSeparar.setAttribute("aria-pressed", String(!!sepAlvo)); anda(); };
botoes.forEach((b) => (b.onclick = () => vaiPara(+b.dataset.ir + 8)));
const mostraLento = () => { lento.textContent = `Câmera lenta: cada ciclo leva ${num(periodo(), 1)} s aqui. A 8.000 rpm ele dura 15 milésimos de segundo, cerca de ${num(Math.round(periodo() * 1000 / cicloMs() / 10) * 10)} vezes mais rápido.`; };
vel.oninput = mostraLento;
// Arrastar no motor gira o virabrequim; arrastar no gráfico escolhe o ponto do ciclo.
function arrasta(el, inicio, move) {
  el.addEventListener("pointerdown", (ev) => { if (ev.button) return; arrastando = true; el.setPointerCapture(ev.pointerId); inicio(ev); });
  el.addEventListener("pointermove", (ev) => { if (arrastando && el.hasPointerCapture(ev.pointerId)) move(ev); });
  for (const fim of ["pointerup", "pointercancel"]) el.addEventListener(fim, () => { arrastando = false; anda(); });
}
let x0 = 0, cIni = 0;
arrasta(palco, (ev) => { x0 = ev.clientX; cIni = c; }, (ev) => { if (Math.abs(ev.clientX - x0) > 3) vai(cIni + (ev.clientX - x0) * 1.2); });
const noGrafico = (ev) => { const r = ciclo.getBoundingClientRect(); const g = Math.min(719.9, Math.max(0, ((ev.clientX - r.left) / r.width) * 720)); vai(Math.floor(c / 720) * 720 + g); };
arrasta(ciclo, noGrafico, noGrafico);
palco.addEventListener("keydown", (ev) => {
  const p = ev.shiftKey ? 45 : 5, t = ev.key;
  if (t === "ArrowRight" || t === "ArrowUp") vai(base() + p);
  else if (t === "ArrowLeft" || t === "ArrowDown") vai(base() - p);
  else if (t === " ") gira(!girando);
  else if ("1234".includes(t)) vaiPara((+t - 1) * 180 + 8);
  else return;
  ev.preventDefault();
});
new IntersectionObserver((es) => { visivel = es.at(-1).isIntersecting; if (visivel) anda(); }, { rootMargin: "80px" }).observe(palco);
document.addEventListener("tema", (ev) => { document.body.dataset.theme = ev.detail === "escuro" ? "dark" : "light"; desenha(); });
if (quieto.matches) gira(false);
mostraLento();
desenha();
anda();
