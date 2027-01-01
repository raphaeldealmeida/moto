// P106 · Em "Peças por dentro" (#MOTO), só se tocam os pares da lista de apoio/pares-por-dentro.ts, cada um com o porquê. A tela é montada como ela é: malhas aliviadas e formas simples.
// Só verificação: confere o desenho contra ele mesmo; não diz que o lugar de uma peça é o da moto. GERAR=1 refaz a tabela de docs/lotes/pares-p106.md.
// @ts-expect-error: os testes rodam em Node, sem @types/node instalado
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { ficha } from '../src/catalogo';
import { corposDeDentro, cruzam, fundura, LASCAS, pares, RECUO, type Corpo, type Par } from './apoio/atravessa';
import { solido } from './glb';
import { PODEM_SE_TOCAR, type Classe } from './apoio/pares-por-dentro';

declare const process: { env: Record<string, string | undefined> };
const LAUDO = new URL('../../docs/lotes/pares-p106.md', import.meta.url), TITULO: Record<Classe, string> = { encaixe: 'Encaixe de montagem', folga: 'Folga de desenho', erro: 'Erro que espera outra pendência' };
const LISTA = PODEM_SE_TOCAR.flatMap((g) => g.pares.map(([a, b, mm]) => ({ chave: `${a} × ${b}`, mm, ...g }))), nome = (id: string) => ficha(id)?.nome ?? id;
let m: Map<string, Corpo[]>, achados: Par[];
beforeAll(async () => { m = await corposDeDentro(); achados = pares(m); }, 120000);

function laudo(): string {
  const n = (c: Classe) => LISTA.filter((x) => x.classe === c).length;
  return `# Pares que se tocam em "Peças por dentro" (P106)

Gerado por \`GERAR=1 npx vitest run test/atravessam.test.ts\`, de \`lab/test/apoio/pares-por-dentro.ts\`. Só verificação: confere o desenho contra ele mesmo.

Medida: a tela de #MOTO montada com as malhas dela. Conta o par em que mais de ${LASCAS} pontos da casca de uma peça, recuados ${RECUO.toLocaleString('pt-BR')} mm, caem dentro da outra. São ${LISTA.length} pares: ${n('encaixe')} encaixes, ${n('folga')} folgas e ${n('erro')} erros que esperam outra pendência. Cada par conta uma vez (os "254" da P91 contavam os dois sentidos: eram 142 pares).

${(['erro', 'folga', 'encaixe'] as const).map((c) => `## ${TITULO[c]} (${n(c)})\n\n${PODEM_SE_TOCAR.filter((g) => g.classe === c).map((g) => `**${g.motivo[0].toUpperCase()}${g.motivo.slice(1)}.**${g.espera ? ` Espera: ${g.espera}.` : ''}\n\n${g.pares.map(([a, b, mm]) => `- ${nome(a)} (\`${a}\`) × ${nome(b)} (\`${b}\`): ${mm.toLocaleString('pt-BR')} mm`).join('\n')}`).join('\n\n')}`).join('\n\n')}
`;
}

describe('peças que se atravessam na moto inteira (P106)', () => {
  it('cada par está na lista uma vez, com classe e motivo; erro diz que pendência espera', () => {
    expect(new Set(LISTA.map((x) => x.chave)).size).toBe(LISTA.length);
    for (const g of PODEM_SE_TOCAR) { expect(g.motivo.length).toBeGreaterThan(20); expect(!!g.espera, g.motivo).toBe(g.classe === 'erro'); for (const [a, b] of g.pares) expect(a < b, `${a} × ${b}`).toBe(true); }
  });
  it('nenhum par novo sem estar na lista, e nenhum da lista que já não se toque', () => {
    expect(achados.map((p) => `${p.a} × ${p.b}`).sort()).toEqual(LISTA.map((x) => x.chave).sort());
  });
  it('nenhum par entra mais fundo do que quando foi classificado', () => {
    const f = new Map(LISTA.map((x) => [x.chave, x.mm])), pior = achados.map((p) => ({ k: `${p.a} × ${p.b}`, d: fundura(p, m) })).filter((x) => x.d > (f.get(x.k) ?? 0) + 1).map((x) => `${x.k}: ${x.d.toFixed(1)} mm`); expect(pior).toEqual([]);
  }, 120000);
  it('os quatro casos da P91: nada de óleo no tambor, escape no termostato e nas mangueiras, vela no comando, bobina no corpo de borboleta', () => {
    const cruza = (a: RegExp, b: RegExp) => achados.filter((p) => (a.test(p.a) && b.test(p.b)) || (a.test(p.b) && b.test(p.a))).map((p) => `${p.a} × ${p.b}`);
    expect(cruza(/^oleo\.(tela|tampa_tela|galeria_|bico)/, /^p09\./)).toEqual([]); expect(cruza(/^p22\./, /^arref\./)).toEqual([]);
    expect(cruza(/^p24\.[12]$/, /./)).toEqual([]); expect(cruza(/^p24\.[78]$/, /./)).toEqual([]);
  });
  it('a conferência acusa uma peça posta dentro de outra', () => {
    const A = m.get('p24.2')!, B = m.get('p05.1')!; expect(cruzam('a', A, 'b', B)).toBeNull();
    const meio = (l: Corpo[]) => [0, 1, 2].map((k) => (Math.min(...l.map((c) => c.s.min[k])) + Math.max(...l.map((c) => c.s.max[k]))) / 2), ca = meio(A), cb = meio(B);
    const levada = A.map((c) => ({ nome: c.nome, s: solido(c.s.t.map((v, i) => v + cb[i % 3] - ca[i % 3]), RECUO, 2.5) })); expect(cruzam('a', levada, 'b', B)).not.toBeNull();   // a vela levada ao meio do comando
  });
  it('a tabela de docs/lotes/pares-p106.md é a desta lista', () => { if (process.env.GERAR) writeFileSync(LAUDO, laudo()); expect(existsSync(LAUDO) && readFileSync(LAUDO, 'utf8') === laudo(), 'tabela desatualizada: rode com GERAR=1').toBe(true); });
});
