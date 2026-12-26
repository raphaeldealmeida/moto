// O que a página da suspensão desenha além das peças: linhas tracejadas, barras de medida, leques, a bancada, a estrada com a lomba e a moto sem a traseira dela.
import * as THREE from 'three';
import { material } from '../estudio';
import { v3 } from '../tres';

const CIMA = new THREE.Vector3(0, 1, 0), aux = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
/** Linha tracejada que se enxerga em qualquer tela: cada traço é um cilindro fino. `passo`: traço mais vão (m). */
export function tracejado(p: THREE.Vector3[], raio: number, cor: number, passo: number): THREE.InstancedMesh {
  const acum = [0]; for (let i = 1; i < p.length; i++) acum.push(acum[i - 1] + p[i].distanceTo(p[i - 1])); const L = acum.at(-1)!, n = Math.max(1, Math.round(L / passo));
  const em = (s: number) => { let i = 1; while (i < p.length - 1 && acum[i] < s) i++; return p[i - 1].clone().lerp(p[i], (s - acum[i - 1]) / (acum[i] - acum[i - 1])); };
  const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(raio, raio, 1, 8), new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true, opacity: 0.9 }), n); m.renderOrder = 10; m.frustumCulled = false;
  for (let i = 0; i < n; i++) { const a = em((L * i) / n), b = em((L * (i + 0.58)) / n), d = b.clone().sub(a), c = d.length(); m.setMatrixAt(i, M.compose(a.add(b).multiplyScalar(0.5), Q.setFromUnitVectors(CIMA, d.normalize()), S.set(1, c, 1))); }
  return m;
}
/** Barra de medida, com um risco em cada ponta; com `bico`, uma seta de força. */
export function seta2(mat: THREE.MeshBasicMaterial, raio: number, bico = false) {
  const g = new THREE.Group(), haste = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, 1, 16), mat), ponta = new THREE.Mesh(bico ? new THREE.ConeGeometry(raio * 2.5, 1, 20) : new THREE.CylinderGeometry(raio * 2.6, raio * 2.6, 0.0022, 20), mat), pe = new THREE.Mesh(new THREE.CylinderGeometry(raio * 2.6, raio * 2.6, 0.0022, 20), mat);
  for (const x of [haste, ponta, pe]) { x.renderOrder = 13; x.frustumCulled = false; g.add(x); } pe.visible = !bico; const a = new THREE.Vector3(), b = new THREE.Vector3();
  return { g, mat, meio: () => a.clone().add(b).multiplyScalar(0.5), por(de: THREE.Vector3, ate: THREE.Vector3) {
    a.copy(de); b.copy(ate); const L = Math.max(1e-5, de.distanceTo(ate)), p = bico ? Math.min(raio * 6, L * 0.55) : 0; g.position.copy(de); if (L > 1e-4) g.quaternion.setFromUnitVectors(CIMA, aux.copy(ate).sub(de).normalize());
    haste.scale.y = L - p; haste.position.y = (L - p) / 2; if (bico) { ponta.scale.y = p; ponta.position.y = L - p / 2; } else ponta.position.y = L;
  } };
}
/** O ângulo varrido por um ponto da balança: o leque cheio, o arco e as duas bordas. */
export function leque(fundo: THREE.MeshBasicMaterial, borda: THREE.MeshBasicMaterial) {
  const N = 20, g = new THREE.Group(), geo = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array((N + 2) * 3), 3), ix: number[] = []; for (let i = 0; i < N; i++) ix.push(0, i + 1, i + 2); geo.setAttribute('position', pos); geo.setIndex(ix); fundo.side = THREE.DoubleSide;
  const cheio = new THREE.Mesh(geo, fundo); cheio.renderOrder = 9; cheio.frustumCulled = false; g.add(cheio); const arco = Array.from({ length: N }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 1, 10), borda); return m; }), raios = [0, 1].map(() => new THREE.Mesh(new THREE.CylinderGeometry(0.0017, 0.0017, 1, 8), borda)); for (const m of [...arco, ...raios]) { m.renderOrder = 11; m.frustumCulled = false; g.add(m); }
  const liga = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => { const L = Math.max(1e-6, a.distanceTo(b)); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.y = L; if (L > 1e-5) m.quaternion.setFromUnitVectors(CIMA, aux.copy(b).sub(a).normalize()); };
  return { g, por(em: (al: number) => THREE.Vector3, centro: THREE.Vector3, de: number, ate: number) {
    const p = Array.from({ length: N + 1 }, (_, i) => em(de + ((ate - de) * i) / N)); pos.setXYZ(0, centro.x, centro.y, centro.z); p.forEach((x, i) => pos.setXYZ(i + 1, x.x, x.y, x.z)); pos.needsUpdate = true;
    arco.forEach((m, i) => liga(m, p[i], p[i + 1])); liga(raios[0], centro, p[0]); liga(raios[1], centro, p[N]);
  } };
}

/** Quanto aparece um conjunto de materiais. */
const some = (g: THREE.Object3D, op: number) => { g.visible = op > 0.02; g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; } }); };
const caixa = (x: number, y: number, z: number, me: THREE.Material, em: [number, number, number]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(y, z, x), me); m.position.copy(v3(em)); m.castShadow = m.receiveShadow = true; return m; };
/** Bancada: um prato embaixo de cada roda. O da frente não se mexe; o de trás sobe e desce com a roda. `frente`: do eixo de trás ao da frente (m). */
export function bancada(cena: THREE.Scene, frente: number) {
  const aco = material('#7e8794', 'aco').mat, tampo = material('#4d545f', 'escuro').mat, g = new THREE.Group(), tras = new THREE.Group(), CHAO = -0.16; for (const m of [aco, tampo]) m.side = THREE.FrontSide;
  const prato = (x: number) => [caixa(0.34, 0.24, 0.012, tampo, [x, 0, -0.006]), caixa(0.3, 0.2, 0.012, aco, [x, 0, -0.018])], coluna = (x: number, r: number, y0: number, y1: number) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, 32), aco); m.position.copy(v3([x, 0, (y0 + y1) / 2])); m.castShadow = true; return m; };
  g.add(...prato(frente), coluna(frente, 0.03, CHAO, -0.024), caixa(0.26, 0.22, 0.014, tampo, [frente, 0, CHAO + 0.007]), coluna(0, 0.042, CHAO, -0.075), caixa(0.26, 0.22, 0.014, tampo, [0, 0, CHAO + 0.007])); tras.add(...prato(0), coluna(0, 0.027, -0.12, -0.024)); g.add(tras); cena.add(g); g.visible = false;
  return { por(altura: number, op: number) { tras.position.y = altura; some(g, op); } };
}
/** Estrada que passa embaixo da moto, com a lomba. */
export function pista(cena: THREE.Scene, l: { altura: number; comprimento: number }) {
  const g = new THREE.Group(), chao = material('#6a6f78', 'fundido').mat, faixa = material('#d9d4c4', 'plastico').mat, LARG = 0.36, X0 = -1.1, X1 = 2.3, ENTRE = 0.34; chao.side = faixa.side = THREE.FrontSide;
  g.add(caixa(X1 - X0, LARG, 0.03, chao, [(X0 + X1) / 2, 0, -0.0152])); const marcas = Array.from({ length: Math.ceil((X1 - X0) / ENTRE) }, () => { const m = caixa(0.13, 0.024, 0.0012, faixa, [0, -0.145, 0]); g.add(m); return m; });
  const s = new THREE.Shape(), n = 40; s.moveTo(0, 0); for (let i = 1; i <= n; i++) s.lineTo((l.comprimento * i) / n, (l.altura / 1000) * Math.sin((Math.PI * i) / n) ** 2);
  const amarelo = material('#d9a441', 'fundido').mat; amarelo.side = THREE.FrontSide; const lomba = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: LARG, bevelEnabled: false }).translate(0, 0, -LARG / 2), amarelo); lomba.rotation.y = Math.PI / 2; lomba.castShadow = lomba.receiveShadow = true; g.add(lomba); cena.add(g); g.visible = false;
  /** `x`: onde a lomba começa, à frente do eixo de trás (m). Ela só surge depois da roda da frente, que não a sobe. */
  return { por(x: number, op: number) {
    some(g, op); if (!g.visible) return; lomba.position.copy(v3([x, 0, 0])); lomba.visible = x > -1.7 && x < 0.99; const nasce = Math.max(0, Math.min(1, (1 - x) / 0.12)); lomba.scale.y = Math.max(0.01, nasce);
    marcas.forEach((m, i) => { const X = X0 + 0.07 + ((((x + i * ENTRE) % (marcas.length * ENTRE)) + marcas.length * ENTRE) % (marcas.length * ENTRE)); m.position.copy(v3([X, -0.145, 0.0002])); m.visible = X < X1 - 0.07; });
  } };
}

/** Tira da moto translúcida os pedaços soltos que cabem inteiros numa região (m, no referencial dela: frente, cima, direita): ali entram as peças da página. */
export function tiraDaMoto(moto: THREE.Object3D, dentro: (min: number[], max: number[]) => boolean) {
  moto.updateMatrixWorld(true); const inv = moto.matrixWorld.clone().invert(), feitas = new Set<THREE.BufferGeometry>(), v = new THREE.Vector3();
  moto.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || feitas.has(o.geometry)) return; const g = o.geometry as THREE.BufferGeometry, ix = g.index; if (!ix) return; feitas.add(g);
    const pos = g.getAttribute('position'), n = pos.count, pai = new Int32Array(n).map((_, i) => i), raiz = (i: number) => { while (pai[i] !== i) { pai[i] = pai[pai[i]]; i = pai[i]; } return i; };
    // O mesmo ponto aparece repetido onde a normal muda: junta pela posição, para o pedaço ser um só.
    const quem = new Map<string, number>(); for (let i = 0; i < n; i++) { const k = `${pos.getX(i).toFixed(5)},${pos.getY(i).toFixed(5)},${pos.getZ(i).toFixed(5)}`, j = quem.get(k); if (j === undefined) quem.set(k, i); else pai[raiz(i)] = raiz(j); }
    for (let i = 0; i < ix.count; i += 3) { const a = raiz(ix.getX(i)); pai[raiz(ix.getX(i + 1))] = a; pai[raiz(ix.getX(i + 2))] = raiz(a); }
    const L = inv.clone().multiply(o.matrixWorld), caixas = new Map<number, [number[], number[]]>();
    for (let i = 0; i < n; i++) { const r = raiz(i); v.fromBufferAttribute(pos, i).applyMatrix4(L); let c = caixas.get(r); if (!c) caixas.set(r, (c = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]])); [v.x, v.y, v.z].forEach((x, k) => { c![0][k] = Math.min(c![0][k], x); c![1][k] = Math.max(c![1][k], x); }); }
    const fora = new Set([...caixas].filter(([, [a, b]]) => dentro(a, b)).map(([r]) => r)), fica: number[] = []; for (let i = 0; i < ix.count; i += 3) if (!fora.has(raiz(ix.getX(i)))) fica.push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)); g.setIndex(fica);
  });
}
