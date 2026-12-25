#!/usr/bin/env node
// P58, etapa 6: a página única da elétrica (#F5-ELET/nova) tem tudo o que as três de hoje têm? Abre as quatro, lê o que está na tela
// e compara perguntas, opções, respostas, "saiba mais", marcos, "e se", controles, imagens, medidas, links e os números do balanço.
// Uso, com o servidor local ligado (`npm run dev`): GPU=1 node tests/eletrica-unica.mjs [http://localhost:5173]
import { abrirChrome, dorme } from '../ref/navegador/cdp.mjs';
const base = process.argv[2] ?? 'http://localhost:5173'; let falhas = 0, certos = 0; const erros = new Set();
const falta = (que, quer, tem) => { const T = new Set(tem), f = [...new Set(quer)].filter((x) => !T.has(x)); if (!quer.length) f.push('(a página de origem não deu nenhum item: o teste não leu nada)'); if (f.length) { falhas++; console.log(`FALHA ${que}: faltam ${f.length}`); f.slice(0, 12).forEach((x) => console.log('      ', String(x).slice(0, 220))); } else { certos++; console.log(`ok    ${que}: ${new Set(quer).size} itens`); } };
const AJUDA = `const L=(x)=>x.replace(/\\s+/g,' ').trim(),Q=(s)=>[...document.querySelectorAll(s)];`;
const geral = `(()=>{${AJUDA} return {imagens:Q('.visual img, .grade img, details img').map(i=>i.getAttribute('src').split('/').slice(-2).join('/')),links:Q('#conteudo a[href], main a[href]').map(a=>a.getAttribute('href').split('/').slice(-2).join('/')).filter(x=>!/F5|^nova\\//.test(x)),
  medidas:Q('details tr').map(t=>L(t.textContent)).concat(Q('details li').map(t=>L(t.textContent))),opcoes:Object.fromEntries(Q('select').map(s=>[L(s.closest('label')?.textContent??'').slice(0,24),[...s.options].map(o=>L(o.textContent))])),perguntas:Q('ol li').map(x=>L(x.textContent)).filter(x=>x.endsWith('?')),controles:Q('label').map(l=>L(l.textContent)),texto:L(document.querySelector('#conteudo, main').textContent)}})()`;
const espera = `(async()=>{for(let i=0;i<100;i++){if(document.querySelector('.passeio-nav'))return true;await new Promise(r=>setTimeout(r,100))}return false})()`;
/** Cada passo: a pergunta, as opções, a resposta de cada opção, o "saiba mais", os marcos e o "e se". */
async function passeio(c, de, n) {
  const o = [];
  for (let i = 0; i < n; i++) {
    // A página da partida não tem os números: ali o passo se refaz indo e voltando.
    const um = async (outraVez) => { await c.rodar(`(()=>{const n=document.querySelectorAll('.passeio-numeros button')[${de + i}];if(n)return n.click();const b=(t)=>[...document.querySelectorAll('.passeio-nav button')].find(x=>x.textContent===t).click();if(${!!outraVez}){${i ? `b('Anterior');b('Próximo')` : `b('Próximo');b('Anterior')`}}else if(${i > 0})b('Próximo')})()`); await dorme(60); };
    await um(false); const p = await c.rodar(`(()=>{${AJUDA}const m=document.querySelector('.alt-mais');return {pergunta:L(document.querySelector('.passeio h3, .passeio b, .passeio strong').textContent),opcoes:Q('button[data-r]').map(b=>L(b.textContent)),mais:m&&!m.hidden?L(m.querySelector('p').textContent):'',botoes:Q('.visual button').filter(b=>!b.closest('.passeio,.passeio-nav,.passeio-numeros,.alt-cab,.alt-miolo')&&b.offsetParent&&!/^(Pausar|Tocar|Tela cheia|Controles)$|cheia/.test(L(b.textContent))).map(b=>L(b.textContent))}})()`);
    p.respostas = []; for (let j = 0; j < p.opcoes.length; j++) { await um(true); await c.rodar(`(()=>{const b=document.querySelectorAll('button[data-r]')[${j}];window.__r=b.parentElement;b.click()})()`); await dorme(40); p.respostas.push(await c.rodar(`(()=>{${AJUDA}return L(window.__r.textContent)})()`)); }
    o.push(p);
  }
  return o;
}
/** Os números do balanço em 0, 1.400, 4.000 e 10.000 rpm, com e sem farol e ventoinha, lidos na tela. */
const numeros = (nova) => `(async()=>{${AJUDA}const lab=(t)=>Q('label').find(l=>l.textContent.includes(t)).querySelector('input'),muda=(i,f)=>{f(i);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))},o={};
  for(const r of [0,1400,4000,10000])for(const f of [true,false])for(const v of [true,false]){muda(lab('Rotação do motor'),i=>i.value=r);muda(lab('Farol e luzes'),i=>i.checked=f);muda(lab('Ventoinha do'),i=>i.checked=v);await new Promise(x=>setTimeout(x,350));
  o[r+' farol '+f+' ventoinha '+v]=Q('${nova ? '.el-modo dl.leituras' : 'dl.leituras'}')[0].innerText.replace(/\\s+/g,' ').trim()}return o})()`;

const uma = async (nome, rota, f) => { const c = await abrirChrome(nome); await c.tamanho(1280, 900); await c.abrir(`${base}/moto/pecas/#${rota}`); await dorme(800); try { return await f(c); } finally { for (const e of c.erros) erros.add(`${rota}: ${e}`); await c.fechar(); } };
const uma1 = (nome, rota, de, n) => uma(nome, rota, async (c) => { await c.rodar(espera); return { g: await c.rodar(geral), p: await passeio(c, de, n) }; });
const [E, P, A, N, M, D] = await Promise.all([
  uma('e', 'F5-ELET', async (c) => ({ g: await c.rodar(geral), n: await c.rodar(numeros(false)) })), uma1('p', 'F5-ELET/partida', 0, 6), uma1('a', 'F5-ELET/dentro', 0, 6), uma1('n', 'F5-ELET/nova', 0, 12),
  uma('m', 'F5-ELET/nova/mexer', async (c) => ({ g: await c.rodar(geral), n: await c.rodar(numeros(true)) })), uma('d', 'F5-ELET/nova/desmontar', async (c) => c.rodar(geral)),
]);
const velho = [...P.p, ...A.p]; velho.forEach((v, i) => { const n = N.p[i]; falta(`passo ${i + 1}, pergunta, opções e respostas`, [v.pergunta, ...v.opcoes, ...v.respostas], [n.pergunta, ...n.opcoes, ...n.respostas]); if (v.mais) falta(`passo ${i + 1}, "saiba mais"`, [v.mais], [n.mais]); falta(`passo ${i + 1}, marcos e "e se"`, v.botoes, n.botoes); });
const g = [E.g, P.g, A.g], junta = (k, L) => L.flatMap((x) => x[k]);
falta('imagens de referência', junta('imagens', g), N.g.imagens); falta('perguntas do caderno', junta('perguntas', g), N.g.perguntas); falta('medidas e de onde vêm', junta('medidas', [P.g, A.g]), N.g.medidas);
falta('links para fichas, aula e experimentos', junta('links', g), junta('links', [N.g, M.g, D])); // O que mudou de nome na página nova (nome antigo → nome novo). Só entra aqui o que faz a mesma coisa.
const NOVO = { 'Vista: lado esquerdo': 'Lado esquerdo', 'Vista: lado direito': 'Lado direito', 'Vista: magneto de perto': 'Magneto, de perto', 'Vista: sob o banco (bateria, regulador, relé)': 'Sob o banco: bateria, regulador e relé', 'Vista: farol e painel': 'Farol e painel',
  'Mostrar tudo': 'Tudo, no lugar', 'O caminho na moto': 'Tudo, no lugar', 'Isolar: o caminho da carga': 'O caminho da carga', 'Isolar: a partida': 'A partida', 'Isolar: bateria e consumidores': 'Bateria e consumidores' };
const novo = (x) => NOVO[x] ?? x;
/** Controle antigo → começo do rótulo do controle novo que faz o mesmo. */
const CONTROLES = [['Rotação do motor', 'Rotação do motor'], ['Farol e luzes', 'Farol e luzes'], ['Farol de LED', 'Farol de LED'], ['Farol ligado', 'Farol e luzes'], ['Ventoinha', 'Ventoinha'], ['Motor girando', 'Motor girando'], ['Nomes', 'Nomes'], ['Câmera lenta', 'Câmera lenta'], ['De onde olhar', 'De onde olhar'], ['O que ver', 'O que ver'],
  ['Vista explodida', 'Quanto separar'], ['Tudo separado', 'Quanto separar'], ['Embreagem em corte', 'Embreagem de partida em corte'], ['Linha do tempo', 'Linha do tempo'], ['Procedimento', 'Procedimento']], dePara = (x) => CONTROLES.find(([a]) => x.startsWith(a))?.[1] ?? `sem par: ${x}`;
falta('opções das listas', g.flatMap((x) => Object.values(x.opcoes).flat()).map(novo), [N.g, M.g, D].flatMap((x) => Object.values(x.opcoes).flat()));
{ const tem = junta('controles', [N.g, M.g, D]), novos = junta('controles', g).map(dePara); falta('controles', novos, novos.filter((x) => tem.some((t) => t.startsWith(x)))); } falta('números do balanço, em 16 situações', Object.entries(E.n).map(([k, v]) => `${k}: ${v}`), Object.entries(M.n).map(([k, v]) => `${k}: ${v}`));
falta('console sem erros', ['nenhum'], erros.size ? [...erros].map((e) => (console.log('      ', e), e)) : ['nenhum']);
console.log(`\n${certos} conferências certas, ${falhas} com falta`); process.exit(falhas ? 1 : 0);
