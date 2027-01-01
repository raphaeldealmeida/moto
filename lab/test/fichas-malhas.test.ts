// P81: as fichas que mostram as malhas das páginas dos sistemas. GERAR=1 refaz o modelo simples de quem não tinha um e a lista malha → ficha.
// @ts-expect-error: os testes rodam em Node, sem @types/node instalado
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { catalogo, ficha } from '../src/catalogo';
import { SIMPLES } from '../src/pecas/simples-da-malha';
import { geometriaDe } from '../src/pecas/todas';
import { malha } from '../src/ui/tres';
import { sistemaDe } from '../src/ui/pecas-soltas';
import { lerGlb, montada, simplificar } from './apoio/malhas';

const comPartes = catalogo.filter((f) => f.modelo3d.detalhado?.partes), proprias = comPartes.filter((f) => f.modelo3d.origem?.includes('simples-da-malha'));
// @ts-expect-error: process é do Node
const GERAR = !!process.env.GERAR, raiz = new URL('../../', import.meta.url), tamanho = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o, true).getSize(new THREE.Vector3());

describe('fichas com as malhas das páginas (P81)', () => {
  it('ficha de arquivo sem material diz as partes: é delas que vem a cor; sem isso a peça sai preta', () => {
    const preta = catalogo.filter((f) => { const d = f.modelo3d.detalhado; if (!d || d.partes) return false; const b = readFileSync(new URL(`lab/public/${d.arquivo}`, raiz)) as Uint8Array, n = new DataView(b.buffer, b.byteOffset).getUint32(12, true); return !JSON.parse(new TextDecoder().decode(b.subarray(20, 20 + n))).materials?.length; });
    expect(preta.map((f) => f.id)).toEqual([]);
  });
  it('toda malha pedida existe no arquivo e monta; toda ficha tem modelo simples e leva à página do sistema', async () => {
    const novo: Record<string, unknown> = {};
    for (const f of comPartes) {
      const d = f.modelo3d.detalhado!, g = await montada(d.arquivo, d.partes!);
      expect(g.children.length, f.id).toBeGreaterThan(0);
      for (const p of d.porDentro!) expect(p.rota, f.id).toMatch(/^(F5|MOTO\/)/);
      if (proprias.includes(f)) novo[f.id] = simplificar(g);
      if (f.modelo3d.mesmaDe) { expect(ficha(f.modelo3d.mesmaDe)?.modelo3d.detalhado, f.id).toBeTruthy(); }
    }
    const texto = `{\n${Object.entries(novo).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`, arq = new URL('dados/simples-da-malha.json', raiz);
    if (GERAR) writeFileSync(arq, texto); else expect(readFileSync(arq, 'utf8') === texto, 'dados/simples-da-malha.json desatualizado: rode com GERAR=1').toBe(true);
  }, 120000);
  it.skipIf(GERAR)('o modelo simples tirado da malha tem o tamanho dela, com até 3 mm ou 12 % de diferença em cada direção (caixa virada ocupa um pouco mais)', async () => {
    expect(Object.keys(SIMPLES).sort()).toEqual(proprias.map((f) => f.id).sort());
    for (const f of proprias) {
      const a = new THREE.Group(); for (const x of geometriaDe(f.id)!.g.formas) a.add(malha(x, new THREE.MeshBasicMaterial()));
      const s = tamanho(a), d = tamanho(await montada(f.modelo3d.detalhado!.arquivo, f.modelo3d.detalhado!.partes!));
      const virada = geometriaDe(f.id)!.g.formas.some((x) => x.tipo === 'caixa' && Math.abs(x.ex[0] * x.ex[2]) > 0.01);
      for (const k of ['x', 'y', 'z'] as const) { const m = `${f.id} ${k}: ${s[k] * 1000} e ${d[k] * 1000}`; expect((d[k] - s[k]) * 1000, m).toBeLessThan(Math.max(3, 120 * d[k])); expect((s[k] - d[k]) * 1000, m).toBeLessThan(Math.max(3, (virada ? 420 : 120) * d[k])); }
    }
  }, 120000);
  it('cada malha dos arquivos tem ficha ou está anotada em docs/lotes/malhas-fichas-p81.md', async () => {
    const pasta = new URL('public/pecas/detalhado/', new URL('../', import.meta.url)), linhas: string[] = [], arquivos = (readdirSync(pasta) as string[]).filter((x) => /^(valv|cambio|freio|susp|arref|oleo|inj|elet|partida|roda|suporte|emb|tampa|tanque|capa|abs|direcao|moldura|aba|defletor)-.*\.glb$|^quadro\.glb$/.test(x)).sort();
    for (const a of arquivos) {
      const arq = `pecas/detalhado/${a}`, s = await sistemaDe(arq), donas = new Map<string, string[]>(), nomes = [...lerGlb(arq).keys(), ...Object.keys(s.geradas ?? {})];
      for (const f of comPartes) if (f.modelo3d.detalhado!.arquivo === arq) for (const p of f.modelo3d.detalhado!.partes!.flatMap((x) => s.conjuntos?.[x] ?? [x])) donas.set(p, [...(donas.get(p) ?? []), f.id]);
      const sem = [...new Set(nomes)].filter((n) => !donas.has(n)), geradaAlheia = (n: string) => !lerGlb(arq).has(n);
      linhas.push(`## ${a}\n`, '| Malha | Fichas |', '|---|---|', ...[...donas].map(([n, l]) => `| ${n} | ${l.join(', ')} |`), '', `Sem ficha: ${sem.filter((n) => !geradaAlheia(n)).join(', ') || 'nenhuma'}.`, '');
    }
    const doc = new URL('docs/lotes/malhas-fichas-p81.md', raiz), cab = '<!-- lista gerada por lab/test/fichas-malhas.test.ts (GERAR=1); o que está acima desta linha é escrito à mão -->\n\n', texto = linhas.join('\n');
    if (GERAR) { let antes = '# P81: malha → ficha, por arquivo\n\n'; try { antes = (readFileSync(doc, 'utf8') as string).split(cab)[0]; } catch { /* primeira vez */ } writeFileSync(doc, antes + cab + texto); } else expect((readFileSync(doc, 'utf8') as string).split(cab)[1] === texto, 'lista desatualizada: rode com GERAR=1').toBe(true);
  });
});
