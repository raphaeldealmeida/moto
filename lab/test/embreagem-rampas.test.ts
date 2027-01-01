// P118: as rampas da embreagem assistida e deslizante. Prende o sentido delas ao giro do cubo com a moto andando para a frente, nas malhas que a página mostra; confere em que rampa o platô encosta em cada situação, e que nada se atravessa.
// Ângulo, folga e afastamento são supostos: aqui só se confere o sentido e o encaixe, e nenhum valor é comparado com a moto.
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { capacidade } from '../src/modelos/embreagem';
import { entradaEmbreagem } from '../src/parametros';
import { AMPLIA, aperto, CEDE, deslocar, giroDoPlato, LADO, RAMPA, rampas } from '../src/pecas/embreagem';
import { CICLO_RAMPA, empurraoEm, explicaRampa, leituras, legenda, Movimento, quemEmpurra, situacao } from '../src/ui/embreagem/conta';
import { PASSOS } from '../src/ui/embreagem/definicao';
import { re } from '../src/ui/embreagem/pecas';
import { giroNaEmbreagem, naEmbreagem } from '../src/ui/embreagem/separar';
import { girarEmYMoto } from '../src/ui/tres';
import { girada, SOLIDAS } from './embreagem-apoio';
import { penetra, solido, type P, type Solido } from './glb';

const GR = Math.PI / 180, malha = (n: string) => SOLIDAS.find((x) => x.nome === n)!.t, VOLTA = 360;
/** Ângulo polar (graus), da frente da moto para o alto: com ele crescendo, o que está em cima vai para trás. */
const polar = (y: number, z: number) => (Math.atan2(y, -z) / GR + VOLTA) % VOLTA;
/** Por onde a peça passa na altura `s` (mm), entre dois raios: os ângulos em que a superfície corta esse plano. */
function corte(t: Float64Array, s: number, r0 = 26, r1 = 33): number[] {
  const out: number[] = []; for (let i = 0; i < t.length; i += 9) {
    const p: [number, number][] = []; for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, A = i + a * 3, B = i + b * 3, da = t[A] - s, db = t[B] - s; if (da < 0 !== db < 0) { const u = da / (da - db); p.push([t[A + 1] + (t[B + 1] - t[A + 1]) * u, t[A + 2] + (t[B + 2] - t[A + 2]) * u]); } }
    if (p.length === 2) for (let k = 0; k <= 20; k++) { const y = p[0][0] + ((p[1][0] - p[0][0]) * k) / 20, z = p[0][1] + ((p[1][1] - p[0][1]) * k) / 20, R = Math.hypot(y, z); if (R > r0 && R < r1) out.push(polar(y, z)); }
  } return out;
}
/** As bordas da torre do platô que está no alto (60 a 120 graus), e as dos braços do cubo dos dois lados dela: [a de trás, a da frente do giro]. */
const torre = (t: Float64Array, s: number) => { const l = corte(t, s).filter((a) => a > 40 && a < 140); return [Math.min(...l), Math.max(...l)]; };
const vao = (t: Float64Array, s: number, meio: number) => { const l = corte(t, s); return [Math.max(...l.filter((a) => a < meio && a > meio - 60)), Math.min(...l.filter((a) => a > meio && a < meio + 60))]; };
/** Folga (graus) entre a torre e os dois braços, com o platô afastado `afast` (mm) e girado `g` (rad) contra o cubo. */
const folgas = (afast: number, g: number, s = 31) => { const [a, b] = torre(malha('plato'), s + afast).map((x) => x + g / GR), [c, d] = vao(malha('cubo'), s, (a + b) / 2); return { atras: a - c, aFrente: d - b }; };
/** Quanto os dois lados inclinam, em graus por milímetro para fora. Positivo: quem avança no giro sobe pela rampa, para fora. */
const inclinacao = (t: Float64Array, bordas: (t: Float64Array, s: number) => number[]) => [0, 1].map((k) => (bordas(t, 33)[k] - bordas(t, 27)[k]) / 6);

const prontos = new Map<string, Solido>();
function colisoes(u: number, afast: number, lado: number, giro = 0): string[] {
  const l = SOLIDAS.map((s) => { const k = (LADO[s.id] === 'cambio' ? giro : 0) + giroNaEmbreagem(s.id, u, afast, lado), ch = `${s.nome}|${k.toFixed(5)}`; if (!prontos.has(ch)) prontos.set(ch, solido(girada(s.t, k), 0.06, 3)); return { ...s, S: prontos.get(ch)!, d: [naEmbreagem(s.id, s.k, u) + 1000 * deslocar(s.id, s.k, afast, 0, re.nF), 0, 0] as P }; });
  const out: string[] = []; for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) { const A = l[a], B = l[b]; if (A.id === B.id || (afast && [A.id, B.id].includes('u17.10'))) continue; if ((B.id === 'u17.10' ? 0 : penetra(A.S, A.d, B.S, B.d)) + (A.id === 'u17.10' ? 0 : penetra(B.S, B.d, A.S, A.d)) > 4) out.push(`${A.nome} × ${B.nome}`); } return out;
}
const situ = (torque: number, manete = 0) => { const m = new Movimento(); m.torque = torque; m.manete = manete; return m.embreagem(); };

describe('rampas da embreagem assistida e deslizante (P118)', () => {
  it('com a moto para a frente, o cubo gira com o alto para trás, e os dois lados das rampas sobem para fora nesse sentido; espelhadas, o teste acusa', () => {
    // O giro, pela conta da página e por girarEmYMoto (ângulo positivo: o de cima vai para a frente).
    const m = new Movimento(); m.prende(); const a0 = m.aEntrada, roda0 = m.aRoda; for (let i = 0; i < 30; i++) m.passo(1 / 60); const da = m.aEntrada - a0; expect(m.aRoda - roda0).toBeGreaterThan(0);      // a roda, para a frente
    const o = new THREE.Object3D(); girarEmYMoto(o, [0, 0, 0], Math.sign(da) * 0.1, new THREE.Vector3(0, 1, 0), new THREE.Quaternion()); expect(o.position.z).toBeGreaterThan(0);                              // Z da cena aponta para trás
    const antes = polar(1, 0), depois = polar(o.position.y, o.position.z), sentido = Math.sign(depois - antes); expect(sentido).toBe(1);
    // As rampas, nas malhas: quem adianta no giro é levado para fora, que é o lado que aperta os discos.
    const certas = (p: Float64Array, c: Float64Array) => [...inclinacao(p, torre), ...inclinacao(c, (t, s) => vao(t, s, torre(p, s).reduce((x, y) => x + y) / 2))].every((x) => x * sentido > 0.2), espelha = (t: Float64Array) => t.map((v, i) => (i % 3 === 2 ? -v : v));
    expect(certas(malha('plato'), malha('cubo'))).toBe(true); expect(certas(espelha(malha('plato')), espelha(malha('cubo')))).toBe(false); expect(certas(malha('plato'), espelha(malha('cubo')))).toBe(false);
    expect(deslocar('u17.5', 0, 1e-3, 0, re.nF)).toBeLessThan(0);           // afastar é ir para o motor; apertar, para fora
    expect(inclinacao(malha('plato'), torre)[1]).toBeCloseTo(1e-3 / RAMPA.avanco / GR, 1);
  });
  it('acelerando, o platô encosta na rampa da frente do giro; reduzindo, na de trás; com a manete puxada ou no embalo, em nenhuma', () => {
    const de = (torque: number, manete = 0) => { const e = situ(torque, manete), af = e.folga * AMPLIA; return folgas(af * 1000, giroDoPlato(af, e.rp.lado)); };
    const a = de(1), r = de(-1), p = de(0, 1), n = de(0);
    expect(a.aFrente).toBeGreaterThan(0); expect(a.aFrente).toBeLessThan(0.5); expect(a.atras).toBeGreaterThan(3); expect(r.atras).toBeGreaterThan(0); expect(r.atras).toBeLessThan(0.5); expect(r.aFrente).toBeGreaterThan(3);
    for (const x of [p, n]) { expect(x.atras).toBeGreaterThan(1); expect(x.aFrente).toBeGreaterThan(1); }
  });
  it('só a redução forte alivia, e menos do que a manete; a conta da E013 não muda', () => {
    expect(rampas(1, 1)).toMatchObject({ lado: 1, ajuda: 1, alivio: 0, afast: 0 }); expect(rampas(-CEDE, 1)).toMatchObject({ lado: -1, alivio: 0 }); expect(rampas(-1, 1).alivio).toBe(1); expect(rampas(-1, 0)).toMatchObject({ alivio: 0, afast: 0 }); expect(Math.abs(rampas(-1, 0).lado)).toBe(0);
    for (const t of [-1, -0.4, 0, 1]) for (const k of [0, 0.3, 1]) { const e = situ(t, k); expect(e.cap).toBe(capacidade(entradaEmbreagem(), entradaEmbreagem().x0) * aperto(k)); expect(e.ap).toBe(aperto(k)); }
    expect(situ(1).folga).toBe(0); expect(situ(-1).folga).toBeGreaterThan(0); expect(situ(-1).folga).toBeLessThan(situ(0, 1).folga); expect(situ(-1).daRoda).toBe(true); expect(situ(-0.4).daRoda).toBe(false);
  });
  it('reduzindo de uma vez o câmbio passa do motor sem salto, e prende de novo; a tela não dá número', () => {
    const m = new Movimento(); m.prende(); let antes = m.aEntrada; for (let i = 0; i < 300; i++) { m.torque = -Math.sin((Math.PI * i) / 300); m.passo(1 / 60); expect(Math.abs(m.aEntrada - antes)).toBeLessThan(0.04); antes = m.aEntrada; if (i === 150) { expect(m.wCubo).toBeGreaterThan(m.embreagem().wCesta * 1.1); expect(situacao(m)).toMatch(/^Escorregando/); expect(legenda(m)).toMatch(/rampa de reduzir/); expect(leituras(m).map((x) => x[1]).join()).not.toMatch(/\d\s*(N|km)/); } }
    m.torque = 0; m.passo(1 / 60); expect(m.embreagem().junto).toBe(true);
    for (let t = 0; t < CICLO_RAMPA; t += 0.1) { expect(empurraoEm('assiste', t)).toBeGreaterThanOrEqual(0); expect(empurraoEm('desliza', t)).toBeCloseTo(-empurraoEm('assiste', t), 12); } expect(empurraoEm('assiste', 5)).toBe(1); expect(Math.abs(empurraoEm('molas', 5))).toBe(0);
    const diz = (torque: number, manete = 0) => { const x = new Movimento(); x.torque = torque; x.manete = manete; return [quemEmpurra(x), explicaRampa(x)]; };
    expect(diz(1)[0]).toMatch(/Acelerando.*motor empurra a roda/); expect(diz(1)[1]).toMatch(/apertam mais/); expect(diz(-1)[0]).toMatch(/Reduzindo.*roda empurra o motor/); expect(diz(-1)[1]).toMatch(/escorregam/); expect(diz(-0.3)[1]).toMatch(/molas ainda seguram/); expect(diz(0, 1)[0]).toMatch(/haste/); expect(diz(1, 1)[1]).toMatch(/quem solta os discos é a haste/);
    for (const t of [-1, -0.3, 0, 0.5, 1]) for (const k of [0, 1]) expect(diz(t, k).join()).not.toMatch(/\d/);
    for (const h of ['assiste', 'desliza'] as const) expect(PASSOS.find((p) => p.historia === h)).toMatchObject({ corte: 'rampas', ver: 'embreagem', de: 0, ate: 0 });
  });
  it('nada se atravessa acelerando, reduzindo e com a manete puxada, nem ao começar a separar; e o teste acusa quando atravessa', () => {
    for (const [t, k] of [[0.05, 0], [0.5, 0], [1, 0], [-0.3, 0], [-0.6, 0], [-0.8, 0], [-1, 0], [0, 0.5], [1, 0.3], [-1, 0.3], [-1, 1], [0, 1]]) { const e = situ(t, k); expect(colisoes(0, e.folga * AMPLIA, e.rp.lado), `torque ${t}, manete ${k}`).toEqual([]); }
    for (const lado of [1, -1]) for (const u of [0.02, 0.05, 0.08, 0.2, 0.55]) expect(colisoes(u, 0, lado), `separar ${u}, lado ${lado}`).toEqual([]);
    for (const lado of [3, -3]) expect(colisoes(0, 0, lado).join()).toMatch(/plato.*cubo|cubo.*plato/);
    expect(colisoes(0, 0.0045, 0).join(), 'afastado, e girado como manda a rampa').toBe('');
  }, 200000);
});
