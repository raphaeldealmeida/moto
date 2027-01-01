// P91, lote 2: "Peças por dentro" da moto inteira com as malhas das páginas dos sistemas. GERAR=1 refaz os arquivos aliviados (public/pecas/moto/).
// @ts-expect-error: os testes rodam em Node, sem @types/node instalado
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { catalogo, ficha } from '../src/catalogo';
import { valor } from '../src/parametros';
import { PECAS_EMBREAGEM } from '../src/pecas/embreagem';
import { FICA_O_TUBO, fontesDeDentro, nomeDoArquivo, pecasDeDentro, regiaoDe, REGIOES_DENTRO, SEGUE_SIMPLES } from '../src/pecas/por-dentro';
import { CURSO_PARADA, estadoSusp } from '../src/pecas/susp-viva';
import { sistemaDe } from '../src/ui/pecas-soltas';
import { pecaDeDentro, porArquivo } from '../src/ui/por-dentro';
import { aoSepararNaMoto, malha, v3 } from '../src/ui/tres';
import { glbAliviado } from './apoio/aliviar';
import { montada } from './apoio/malhas';

// @ts-expect-error: process é do Node
const GERAR = !!process.env.GERAR, pasta = new URL('../public/pecas/moto/', import.meta.url), PECAS = pecasDeDentro(), FONTES = fontesDeDentro();
const caixaDe = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o, true), simples = (id: string) => { const g = new THREE.Group(); for (const f of PECAS.find((p) => p.id === id)!.formas) g.add(malha(f, new THREE.MeshBasicMaterial())); return g; };
const novas = new Map<string, THREE.BufferGeometry>();

/** Onde a malha fica a mais de 20 mm da forma simples (centro a centro), e por que a página do sistema é que vale. Peça nova nesta lista pede que se olhe qual das duas está certa. */
const LONGE: Record<string, string> = {
  'quadro.balanca': 'mesmo pivô e mesmo eixo; a forma simples são só os dois braços, e a malha inclui o suporte do amortecedor, que sobe uns 100 mm, e as orelhas',
  'freio.d.manete': 'a forma simples é uma barra reta; a malha segue o cilindro mestre da página, com a curva da manete',
  'freio.d.cilindro_mestre': 'mesmo ponto de apoio (referencias().mestre); a malha inclui a braçadeira, e o reservatório da simples é mais alto',
  'freio.d.travas': 'a forma simples tem as duas travas; a página desenha uma',
  'freio.t.pedal': 'lugar suposto nas duas; a página põe o pedal 28 mm mais para fora, livre do cilindro mestre',
  'freio.t.pinca': 'mesma âncora (disco e eixo); a malha inclui o suporte, que vai até o eixo e para a frente',
  'freio.t.reservatorio': 'a caixa da forma simples inclui a mangueira, que continua na moto',
  'abs.sensor_d': 'a caixa da forma simples inclui o cabo, que continua na moto', 'abs.sensor_t': 'a caixa da forma simples inclui o cabo, que continua na moto',
  'arref.ventoinha': 'mesmo radiador; a página deixa a ventoinha para a direita do meio, como na prancha 15',
  'arref.termostato': 'a página do arrefecimento o põe na frente do cabeçote, e não no alto dele', 'arref.tampa_termostato': 'vai com o termostato',
  'arref.mangueira_termostato_radiador': 'vai do termostato da página ao bico de cima do radiador', 'arref.mangueira_radiador_t': 'vai do bico de baixo do radiador ao tubo em T da página',
  'arref.tubo_t': 'termina na bomba da página', 'arref.mangueira_derivacao': 'sai do termostato da página', 'arref.bomba': 'a malha inclui a tampa com o bico de entrada; o rotor é o mesmo ponto (refArref.bomba)',
  'arref.reservatorio': 'a malha é mais alta, com o gargalo', 'arref.mangueira_reservatorio': 'vai até o pé do reservatório da página',
  'oleo.valvula_alivio': 'a página a põe atrás da bomba, no corpo dela',
  'eletrica.estator': 'a malha inclui a saída dos fios e o sensor; o núcleo é o mesmo lugar', 'eletrica.tampa_magneto': 'a malha vai até a junta com o motor; a face de fora coincide', 
  'injecao.caixa_filtro_ar': 'a malha inclui o tubo do dreno, que desce até o câmbio; a forma simples só tem a caixa e o duto',
  'injecao.tmap': 'lugar no corpo de borboleta pela foto da página da injeção', 'injecao.coletor': 'a página leva a luva do corpo ao cabeçote; a simples estava abaixo do eixo do corpo',
  'injecao.bomba': 'módulo na sede do tanque (P98); a malha inclui o conector, para trás', 'injecao.tela_bomba': 'vai com o módulo (P98)', 'injecao.boia': 'o sensor está na abertura do tanque (P98); a malha inclui o braço, na horizontal',
  ...Object.fromEntries(['p05.2', 'p05.3', 'p05.4', 'p05.5', 'p05.6', 'p05.7'].map((id) => [id, 'eixo do comando 223 mm acima do virabrequim, onde a corrente e os balancins das páginas o pedem; a forma simples estava 24 mm mais alta'])),
  ...Object.fromEntries(['p28.7', 'p28.8', 'p28.9', 'p28.13', 'p36.15', 'p36.20', 'p36.21'].map((id) => [id, 'a forma simples é a da ficha, com a balança solta e a roda 40 mm mais baixa; a malha fica onde a balança está com a moto parada'])),
  'p01.1': 'pé da tampa a 223 mm do virabrequim, na junta do cabeçote da página; a forma simples estava mais alta',
  'p09.1': 'o tambor das páginas do câmbio fica onde os garfos o alcançam; o da forma simples era suposto', 'p09.7': 'abraça a engrenagem que ele desliza', 'p09.8': 'abraçam as engrenagens que deslizam',
  'p10.10': 'eixo de troca onde a garra alcança o tambor da página; o da forma simples era suposto, atrás do câmbio', 'p10.1': 'vai com o eixo de troca, pelo tirante', 'p11.17': 'encosta na estrela do tambor da página',
};

describe('peças por dentro com as malhas das páginas (P91)', () => {
  beforeAll(async () => {
    const malhasDa = async (r: string) => { const l: { arquivo: string; malha: string; vezes: number }[] = []; for (const f of FONTES.values()) if (regiaoDe(f.arquivo) === r) { const s = await sistemaDe(f.arquivo); for (const n of f.partes.flatMap((x) => s.conjuntos?.[x] ?? [x])) if (!s.geradas?.[n]) l.push({ arquivo: f.arquivo, malha: n, vezes: s.copias?.(n)?.length ?? 1 }); } return l; };
    if (GERAR) mkdirSync(pasta, { recursive: true });
    for (const [r] of REGIOES_DENTRO) {
      const { glb } = await glbAliviado(await malhasDa(r)), arq = new URL(`${r}.glb`, pasta); if (GERAR) writeFileSync(arq, glb);
      const b = readFileSync(arq) as Uint8Array; expect(b.length === glb.length && glb.every((x, i) => x === b[i]), `public/pecas/moto/${r}.glb desatualizado: rode com GERAR=1`).toBe(true);
      const malhas = porArquivo((await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer, '')).scene);
      for (const g of PECAS) { const f = FONTES.get(g.id); if (f && regiaoDe(f.arquivo) === r) novas.set(g.id, (await pecaDeDentro(g, malhas.get(nomeDoArquivo(f.arquivo)) ?? new Map())).geo); }
    }
  }, 300000);

  it('toda peça que tem malha aparece com ela, ou está na lista de exceções com o motivo', () => {
    const gemeas = (id: string) => catalogo.filter((f) => f.modelo3d.detalhado && (f.modelo3d.mesmaDe === id || f.id === ficha(id)?.modelo3d.mesmaDe)).map((f) => f.id);
    for (const { id } of PECAS) { if (id in SEGUE_SIMPLES) { expect(SEGUE_SIMPLES[id].length, id).toBeGreaterThan(10); continue; } if (ficha(id)?.modelo3d.detalhado || gemeas(id).length) expect(novas.has(id), `${id} tem malha (${gemeas(id).join(', ') || 'na ficha'}) e aparece na forma simples`).toBe(true); }
    for (const id of Object.keys(SEGUE_SIMPLES)) expect(PECAS.some((p) => p.id === id), id).toBe(true);
    expect([PECAS.length, novas.size]).toEqual([227, 158]);   // mudou a conta: confira se a peça nova tem malha
  });
  it('nenhuma malha está em duas peças, nenhuma peça ficou vazia e nenhuma ocupa o lugar exato de outra', () => {
    const todas = [...FONTES.values()].flatMap((f) => f.partes.map((p) => `${f.arquivo} ${p}`)); expect(new Set(todas).size).toBe(todas.length);
    for (const [id, f] of FONTES) expect(f.partes.length, id).toBeGreaterThan(0);
    const cs = [...novas].map(([id, g]) => { g.computeBoundingBox(); return [id, g.boundingBox!] as const; });
    for (const [i, [a, A]] of cs.entries()) for (const [b, B] of cs.slice(i + 1)) expect(Math.max(A.min.distanceTo(B.min), A.max.distanceTo(B.max)) * 1000, `${a} e ${b}`).toBeGreaterThan(1);
  });
  it('aliviada, a peça tem a caixa da malha da página, no lugar em que a página a desenha: cada face a menos de 0,5 mm', async () => {
    for (const [id, f] of FONTES) {
      const a = caixaDe(await montada(f.arquivo, f.partes, true)), b = novas.get(id)!; if (FICA_O_TUBO.has(id)) for (const o of simples(id).children) { const k = PECAS.find((p) => p.id === id)!.formas[o.parent!.children.indexOf(o)]; if (k.tipo === 'tubo') a.union(caixaDe(o)); }
      b.computeBoundingBox(); for (const m of ['min', 'max'] as const) for (const k of ['x', 'y', 'z'] as const) expect(Math.abs(a[m][k] - b.boundingBox![m][k]) * 1000, `${id} ${m}.${k}`).toBeLessThan(0.5);
    }
  }, 120000);
  it('onde a malha e a forma simples discordam do lugar, o motivo está escrito', () => {
    const longe = [...novas].filter(([id, g]) => { g.computeBoundingBox(); return !FICA_O_TUBO.has(id) && g.boundingBox!.getCenter(new THREE.Vector3()).distanceTo(caixaDe(simples(id)).getCenter(new THREE.Vector3())) > 0.02; }).map(([id]) => id);
    expect(longe.filter((id) => !LONGE[id])).toEqual([]);
  });
  it('separadas, as malhas saem na mesma ordem: a tampa por fora da embreagem, e o alternador na ordem da prancha', () => {
    const centro = v3([valor('moto.entre_eixos') / 2, 0, 0.5]), lado = (id: string, f: number) => { const g = PECAS.find((p) => p.id === id)!, c = caixaDe(simples(id)), d = aoSepararNaMoto(c.getCenter(new THREE.Vector3()), centro, g.explosao), m = novas.get(id)?.boundingBox ?? c; return [m.min.x + d.x * f, m.max.x + d.x * f]; };
    for (const f of [0.5, 1]) for (const id of [...PECAS_EMBREAGEM, 'trans.primaria_motora', 'oleo.bomba', 'oleo.engrenagem_bomba', 'p07.8', 'cambio.eixo_entrada', 'cambio.eixo_saida']) expect(lado(id, f)[1], `${id} a ${f}`).toBeLessThan(lado('u15.1', f)[0]);
    const fila = ['p23.9', 'eletrica.rotor', 'eletrica.estator', 'eletrica.tampa_magneto']; for (const [i, id] of fila.entries()) if (i) expect(lado(id, 1)[1], `${id} por fora de ${fila[i - 1]}`).toBeLessThan(lado(fila[i - 1], 1)[1]);
  });
  it('a balança e o amortecedor ficam na posição da moto parada, encaixados na roda, e separam na ordem da prancha (P107)', () => {
    const c = (id: string) => novas.get(id)!.boundingBox!.getCenter(new THREE.Vector3()).multiplyScalar(1000), e = estadoSusp(CURSO_PARADA);
    for (const id of ['p36.15', 'p36.20', 'p36.21', 'roda.t.eixo', 'p36.3']) { expect(Math.abs(c(id).y - c('roda.t').y), id).toBeLessThan(1.5); expect(Math.abs(c(id).z - c('roda.t').z), id).toBeLessThan(1.5); }   // no eixo da roda
    const mola = novas.get('p28.1')!.boundingBox!; expect(mola.min.y * 1000).toBeGreaterThan(e.D[2] - 45); expect(mola.max.y * 1000).toBeLessThan(e.U[2] + 20); expect(Math.abs(mola.max.y * 1000 - e.U[2] - 17)).toBeLessThan(3);   // o olhal de cima está no quadro: a haste entrou no corpo
    const centro = v3([valor('moto.entre_eixos') / 2, 0, 0.5]), vai = (id: string) => { const g = PECAS.find((p) => p.id === id)!; return aoSepararNaMoto(caixaDe(simples(id)).getCenter(new THREE.Vector3()), centro, g.explosao); }, em = (id: string) => { const b = novas.get(id)!.boundingBox!.clone(); return b.translate(vai(id)); };
    for (const id of ['p28.5', 'p28.4', 'p28.14', 'p28.17', 'p28.18', 'p28.19']) expect(Math.abs(vai(id).z - vai('quadro.balanca').z), `${id} sai em fila por baixo do pivô`).toBeLessThan(0.002);
    const desce = ['p28.5', 'p28.4', 'p28.17', 'p28.18'].map((id) => vai(id).y); expect([...desce].sort((a, b) => b - a)).toEqual(desce); expect(vai('quadro.balanca').y).toBeGreaterThan(desce[0]);
    expect(em('p28.1').min.y).toBeGreaterThan(em('p28.2').min.y); expect(em('p36.15').min.x).toBeLessThan(0); expect(em('p36.20').min.x).toBeGreaterThan(0);   // o espaçador esquerdo sai para a esquerda, os direitos para a direita
    expect(em('p36.15').max.x).toBeLessThan(caixaDe(simples('p36.7')).translate(vai('p36.7')).min.x); expect(em('p36.21').max.x).toBeLessThan(em('p36.20').max.x);
  });
  it('a luz bate em cada face na direção dela: peça plana não parece amassada (P119)', () => {
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), cos = Math.cos((45 * Math.PI) / 180), ruins: string[] = [];
    for (const [id, g] of novas) { if (FICA_O_TUBO.has(id)) continue; const p = g.getAttribute('position'), q = g.getAttribute('normal'), ix = g.index!; let area = 0, mau = 0;
      for (let i = 0; i < ix.count; i += 3) { a.fromBufferAttribute(p, ix.getX(i)); b.fromBufferAttribute(p, ix.getX(i + 1)).sub(a); c.fromBufferAttribute(p, ix.getX(i + 2)).sub(a); n.crossVectors(b, c); const s = n.length(); if (!s) continue; n.divideScalar(s); area += s; if ([0, 1, 2].some((k) => n.dot(a.fromBufferAttribute(q, ix.getX(i + k)).normalize()) < cos)) mau += s; }
      if (mau / area > 0.02) ruins.push(`${id} ${((100 * mau) / area).toFixed(0)} %`); }
    expect(ruins).toEqual([]);
  });
  it('o peso: até 6 MB e 640 mil triângulos no total', () => {
    expect(REGIOES_DENTRO.reduce((s, [r]) => s + (readFileSync(new URL(`${r}.glb`, pasta)) as Uint8Array).length, 0)).toBeLessThan(6e6);   // 5 até a P119: o sombreado refeito separa os pontos nas quinas
    expect([...novas.values()].reduce((s, g) => s + g.index!.count / 3, 0)).toBeLessThan(640000);   // 600 na P91; balança e amortecedor (P107) e platô novo (P110) trouxeram mais
  });
});
