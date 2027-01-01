// P91, lote 2: que malhas detalhadas cada peça de "Peças por dentro" (#MOTO) mostra. Sai das fichas (`modelo3d.detalhado`), e não de uma lista à mão.
// Uma malha que está em duas fichas que aparecem juntas (o rolamento, sozinho e na roda) fica só com a de menos malhas, a mais específica. Puro (sem Three.js).
import { ficha } from '../catalogo';
import { apareceNaMoto, CONTEXTO_NA_MOTO, todasGeometrias } from './todas';
import type { Geometria } from './freio-d';

export interface Fonte { arquivo: string; partes: string[] }
/** Arquivos aliviados (test/moto-por-dentro.test.ts com GERAR=1), cada um de uma região da moto, na ordem em que são pedidos. */
export const REGIOES_DENTRO: [string, RegExp][] = [
  ['motor', /^(valv|oleo|tampa-embreagem)/], ['cambio', /^(cambio|emb|p36|trem)/], ['rodas', /^(roda|susp|freio)/], ['frente', /^(arref|abs|direcao|quadro)/], ['tanque', /^(inj|tanque)/], ['eletrica', /^(elet|partida)/],
];
export const nomeDoArquivo = (arquivo: string) => arquivo.replace(/^.*\//, '').replace(/\.glb$/, '');
export const regiaoDe = (arquivo: string) => REGIOES_DENTRO.find(([, re]) => re.test(nomeDoArquivo(arquivo)))![0];

/** Peças que aparecem em #MOTO (sem as de contexto e as que só existem na ficha). */
export const pecasDeDentro = (): Geometria[] => todasGeometrias().filter(apareceNaMoto).map(({ g }) => (g.id in CONTEXTO_NA_MOTO ? { ...g, contexto: undefined, explosao: CONTEXTO_NA_MOTO[g.id] } : g));

const D = 'pecas/detalhado/';
/** Malhas que existem nas páginas e a ficha da peça não liga: a dos discos está na ficha do jogo (u17.6), e estas três são arquivos de uma malha só. */
const MAIS: Record<string, Fonte> = {
  'embreagem.discos': { arquivo: `${D}emb-pecas.glb`, partes: ['alma', 'faixa', 'alma_estreita', 'faixa_estreita'] },
  'u17.5': { arquivo: `${D}embreagem-plato.glb`, partes: ['plato'] }, 'u17.9': { arquivo: `${D}embreagem-cubo.glb`, partes: ['cubo'] }, 'p36.6': { arquivo: `${D}p36.6-borracha.glb`, partes: ['borracha_JL131232'] },
};
/** A rosca da coluna e a da porca (P132) ficam na página da direção: aqui a mesa de cima as cobre. */
MAIS['direcao.coluna'] = { arquivo: `${D}direcao-conjunto.glb`, partes: ['coluna'] }; MAIS['p27.11'] = { arquivo: `${D}direcao-conjunto.glb`, partes: ['porca'] };
/** Coroa da página do trem de força, que a faz em código (ui/embreagem/pecas.ts), com os vales onde os roletes da corrente assentam. O pinhão é o da página do câmbio, que desde a P82 tem o passo da 520. */
export const DO_TREM = 'trem-rodas';
MAIS['trans.coroa'] = { arquivo: DO_TREM, partes: ['coroa'] };
/** O que a malha não traz e a página do sistema desenha com a forma simples: o cabo do sensor e a mangueira do reservatório. */
export const FICA_O_TUBO = new Set(['abs.sensor_d', 'abs.sensor_t', 'freio.t.reservatorio']);
/** Peças com malha que continuam na forma simples, com o motivo. O teste acusa qualquer outra. */
export const SEGUE_SIMPLES: Record<string, string> = {};

let feito: Map<string, Fonte> | undefined;
/** Peça → arquivo e malhas, sem nenhuma malha em duas peças. */
export function fontesDeDentro(): Map<string, Fonte> {
  if (feito) return feito; const r = new Map<string, Fonte>(), dona = new Map<string, string>();
  for (const { id } of pecasDeDentro()) { const d = ficha(id)?.modelo3d.detalhado, f = MAIS[id] ?? (d?.partes && { arquivo: d.arquivo, partes: d.partes }); if (f && !(id in SEGUE_SIMPLES)) r.set(id, { arquivo: f.arquivo, partes: [...f.partes] }); }
  const quantas = new Map([...r].map(([id, f]) => [id, f.partes.length]));
  for (const [id, f] of r) for (const p of f.partes) { const k = `${f.arquivo} ${p}`, o = dona.get(k); if (!o || quantas.get(id)! < quantas.get(o)!) dona.set(k, id); }
  for (const [id, f] of r) f.partes = f.partes.filter((p) => dona.get(`${f.arquivo} ${p}`) === id);
  return feito = r;
}
