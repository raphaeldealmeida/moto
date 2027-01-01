#!/usr/bin/env node
// Imagens de referência no visualizador: em cada tipo de página, abre pelo clique, avança, volta, mostra a grade e fecha, sem sair da página.
// Uso: depois de montar o site (.github/montar-site.sh), node tests/galeria.mjs <pasta> [--fotos <pasta>]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { abrirChrome, dorme } from '../ref/navegador/cdp.mjs';
const D = path.resolve(process.argv[2] ?? '_site'), iF = process.argv.indexOf('--fotos'), FOTOS = iF > 0 ? path.resolve(process.argv[iF + 1]) : null; if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };
const sv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const a = path.join(D, p.replace('/moto/', '')); if (!fs.existsSync(a) || !fs.statSync(a).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(a)] ?? 'application/octet-stream' }); fs.createReadStream(a).pipe(r); });
await new Promise((r) => sv.listen(0, '127.0.0.1', r)); const B = `http://127.0.0.1:${sv.address().port}/moto/`;
let falhas = 0, n = 0; const ok = (b, t) => { n++; if (!b) { falhas++; console.log('✗', t); } };
const ROTAS = ['CAT/roda.t', 'CAT/ug2/prancha-30', 'F5', 'F5-FREIOT', 'F5-DIRECAO', 'F5-QUADRO', 'F5-SUSPT', 'F5-TREM', 'F5-TREM/cambio', 'F5-TREM/valvulas', 'F5-ARREF', 'F5-OLEO', 'F5-INJ', 'F5-ELET', 'F5-OLEO/legada', 'F5/legada'];

async function sessao(nome, rotas, [w, h], tema) {
  const c = await abrirChrome(`galeria-${nome}`); await c.tamanho(w, h); const js = (x) => c.rodar(`(async()=>{const espera=async(f,ms=15000)=>{const t=Date.now();while(Date.now()-t<ms){const v=f();if(v)return v;await new Promise(r=>setTimeout(r,60))}return null};${x}})()`);
  const tecla = async (key, vk) => { for (const type of ['keyDown', 'keyUp']) await c.cdp('Input.dispatchKeyEvent', { type, key, code: key.length === 1 ? `Key${key.toUpperCase()}` : key, windowsVirtualKeyCode: vk ?? key.toUpperCase().charCodeAt(0) }); await dorme(120); };
  const foto = async (f) => FOTOS && fs.writeFileSync(`${FOTOS}/${nome}-${f}.png`, Buffer.from((await c.cdp('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
  const est = () => js(`const d=document.querySelector('dialog.galeria');if(!d)return {hash:location.hash,foco:document.activeElement?.classList.contains('abre-galeria')};const i=d.querySelector('.gal-quadro img'),r=i.getBoundingClientRect();await espera(()=>i.complete,5000);
    return {hash:location.hash,conta:d.querySelector('.gal-conta').textContent,nome:d.querySelector('h2').textContent,desc:d.querySelector('.gal-texto p').textContent,src:i.src,ok:i.naturalWidth>0,alt:r.height,larg:d.scrollWidth,grade:!d.querySelector('.gal-grade').hidden,zoom:!!d.querySelector('.perto')}`);
  await c.cdp('Page.navigate', { url: `${B}pecas/` }); await dorme(500); await js(`localStorage.setItem('aulas-tema','${tema}')`);
  for (const rota of rotas) {
    c.erros.clear(); await c.cdp('Page.navigate', { url: 'about:blank' }); await c.cdp('Page.navigate', { url: `${B}pecas/#${rota}` });
    const total = await js(`const a=await espera(()=>document.querySelector('a.abre-galeria'));if(!a)return 0;await new Promise(r=>setTimeout(r,300));const q=a.closest('.figs, .fotos-catalogo');for(let d=a.closest('details');d;d=d.parentElement.closest('details'))d.open=true;a.scrollIntoView({block:'center'});const n=q?q.querySelectorAll('img').length:0;a.click();return n||-1`);
    ok(total !== 0, `${nome} ${rota}: nenhuma imagem abre`); if (!total) continue;
    const a = await est(); const N = total > 0 ? total : +a.conta?.split(' de ')[1]; ok(a.conta?.endsWith(` de ${N}`) && a.ok && a.nome && !/sha256/.test(a.desc) && a.larg <= w, `${nome} ${rota}: abriu ${JSON.stringify(a)}`); ok(a.alt >= h * 0.4, `${nome} ${rota}: imagem com ${Math.round(a.alt)} px de ${h}`); await foto(rota.replace(/\W/g, '_'));
    if (N > 1) {
      await tecla('ArrowRight', 39); const d = await est(); ok(d.src !== a.src && d.ok, `${nome} ${rota}: seta não avança`); await tecla('ArrowLeft', 37); ok((await est()).src === a.src, `${nome} ${rota}: seta não volta`);
      await js(`document.querySelector('.gal-depois').click()`); ok((await est()).src === d.src, `${nome} ${rota}: botão não avança`);
      await tecla('End', 35); ok((await est()).conta === `${N} de ${N}`, `${nome} ${rota}: End`); await tecla('ArrowRight', 39); ok((await est()).conta === `1 de ${N}`, `${nome} ${rota}: depois da última vem a primeira`);
      await tecla('g'); const g = await js(`const b=[...document.querySelectorAll('.gal-grade button')];return [b.length,b.every(x=>{const s=x.querySelector('span').getBoundingClientRect(),c=x.getBoundingClientRect();return x.textContent.length>3&&s.height>10&&s.bottom<=c.bottom+1&&c.width>120}),document.querySelector('.gal-grade').scrollWidth<=innerWidth]`); ok(g[0] === N && g[1] && g[2] && (await est()).grade, `${nome} ${rota}: grade ${g}`); if (rota.startsWith('CAT')) { await dorme(500); await foto(`${rota.replace(/\W/g, '_')}-grade`); }
      await js(`document.querySelectorAll('.gal-grade button')[1].click()`); const s = await est(); ok(s.conta === `2 de ${N}` && !s.grade, `${nome} ${rota}: escolher na grade`);
    }
    await tecla('z'); ok((await est()).zoom, `${nome} ${rota}: ampliar`); if (w < 700) ok(await js(`return [...document.querySelectorAll('.gal-seta')].every(x=>!x.offsetWidth)`), `${nome} ${rota}: setas por cima da imagem ampliada`); if (rota.startsWith('CAT')) await foto(`${rota.replace(/\W/g, '_')}-perto`); await tecla('Escape', 27); ok(!(await est()).zoom && (await est()).conta, `${nome} ${rota}: Esc sai do ampliado`);
    await tecla('Escape', 27); await dorme(150); const f = await est(); ok(!f.conta && f.hash === `#${rota}` && f.foco, `${nome} ${rota}: fechar ${JSON.stringify(f)}`); ok(!c.erros.size, `${nome} ${rota}: ${[...c.erros][0]}`);
  }
  // Voltar do navegador fecha e fica na página; clique com Ctrl não abre aqui; o link de uma prancha leva até ela.
  if (nome === 'roda') {
    await c.cdp('Page.navigate', { url: `${B}pecas/#CAT/ug2/prancha-30` }); await js(`(await espera(()=>document.querySelector('.figura-prancha a.abre-galeria'))).click();await espera(()=>document.querySelector('.gal-quadro img').naturalWidth)`);
    const caixa = () => js(`const q=document.querySelector('.gal-quadro'),i=q.querySelector('img'),r=i.getBoundingClientRect(),z=q.classList.contains('perto'),k=z?r.width:Math.min(q.clientWidth,q.clientHeight*i.naturalWidth/i.naturalHeight),a=k*i.naturalHeight/i.naturalWidth;return {z,w:k,x:z?r.x:r.x+(r.width-k)/2,y:z?r.y:r.y+(r.height-a)/2,a}`);
    const roda = async (x, y, d, vezes = 1) => { for (let k = 0; k < vezes; k++) await c.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: d }); await dorme(250); };
    const a = await caixa(), X = a.x + a.w * 0.3, Y = a.y + a.a * 0.6, onde = (b) => [(X - b.x) / b.w, (Y - b.y) / b.a]; await roda(X, Y, -100); const b = await caixa(); await roda(X, Y, -100, 4); const d = await caixa();
    ok(b.z && b.w > a.w * 1.1 && d.w > b.w * 1.5, `rodinha para a frente aproxima: ${a.w} → ${b.w} → ${d.w}`); await foto('perto'); await roda(X, Y, -100, 2); const g = await caixa(); ok(g.w > d.w * 1.3 && onde(d).every((v, k) => Math.abs(v - onde(g)[k]) < 0.004), `com a imagem maior que a janela, o ponto do cursor fica parado: ${onde(d)} → ${onde(g)}`); await roda(X, Y, 100, 2);
    await roda(X, Y, 100, 2); const e = await caixa(); ok(e.z && e.w < d.w * 0.8, 'rodinha para trás afasta aos poucos'); await roda(X, Y, 100, 9); ok(!(await caixa()).z, 'e volta à imagem inteira'); await roda(X, Y, -100, 60); const m = await caixa(); ok(m.w <= a.w * 20, `tem limite: ${m.w / a.w}`);
    await js(`document.querySelector('.gal-depois').click()`); ok(!(await est()).zoom, 'a próxima imagem começa inteira'); await tecla('+', 187); ok((await est()).zoom, 'tecla + aproxima'); await tecla('-', 189); ok(!(await est()).zoom, 'tecla - afasta'); ok(!c.erros.size, `roda: ${[...c.erros][0]}`);
  }
  if (nome.startsWith('extra')) {
    await c.cdp('Page.navigate', { url: `${B}pecas/#CAT/roda.t` }); await js(`(await espera(()=>document.querySelector('a.abre-galeria'))).click();history.back()`); await dorme(400); const v = await est(); ok(!v.conta && v.hash === '#CAT/roda.t', `voltar: ${JSON.stringify(v)}`);
    ok(await js(`const a=document.querySelector('a.abre-galeria');let parou=null;addEventListener('click',e=>{parou=e.defaultPrevented;e.preventDefault()},{once:true});a.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,ctrlKey:true}));return parou===false&&!document.querySelector('dialog')&&a.target==='_blank'&&/\\.(jpg|webp|png)$/.test(a.href)`), 'Ctrl+clique fica com o navegador');
    const pos = await js(`const a=document.querySelector('a.abre-galeria');a.scrollIntoView({block:'center'});const q=a.querySelector('img').getBoundingClientRect();a.click();return [q.x,scrollY]`); const [x, y] = [w * 0.7, h * 0.4], um = await est();
    await c.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let k = 1; k <= 6; k++) await c.cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - k * 25, y }] }); await c.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await dorme(300);
    const dois = await est(); ok(dois.conta?.startsWith('2 '), `arrastar com o dedo: ${um.conta} → ${dois.conta}`); ok(!dois.zoom, 'arrastar não amplia'); await js(`document.querySelector('.gal-b-fecha').click()`); await dorme(300); ok(Math.abs(await js('return scrollY') - pos[1]) < 2, 'a rolagem da página fica onde estava');
    await c.cdp('Page.navigate', { url: `${B}pecas/#CAT/ug2/prancha-30` }); await js(`(await espera(()=>document.querySelector('.figura-prancha a.abre-galeria'))).click();document.querySelector('.gal-depois').click();document.querySelector('.gal-texto a').click()`); await dorme(500); const p = await est(); ok(!p.conta && p.hash === '#CAT/ug2/prancha-31', `link da prancha: ${JSON.stringify(p)}`);
    ok(await js(`document.querySelector('.figura-prancha a.abre-galeria').click();document.querySelector('.gal-b-cheia').click();return !!(await espera(()=>document.fullscreenElement?.classList.contains('gal-tela'),3000))`), 'tela cheia'); await js(`document.querySelector('.gal-b-fecha').click()`); await dorme(500); ok(await js('return !document.fullscreenElement&&!document.querySelector("dialog")'), 'fechar sai da tela cheia');
    ok(!c.erros.size, `extra: ${[...c.erros][0]}`);
  }
  await c.fechar?.();
}
const meio = Math.ceil(ROTAS.length / 2);
await Promise.all([sessao('pc-1', ROTAS.slice(0, meio), [1366, 820], 'creme'), sessao('pc-2', ROTAS.slice(meio), [1366, 820], 'escuro'), sessao('cel', ['CAT/roda.t', 'CAT/ug2/prancha-30', 'F5-SUSPT'], [375, 760], 'escuro'), sessao('extra', [], [375, 760], 'creme'), sessao('roda', [], [1366, 820], 'creme')]);
console.log(`${n} conferências, ${falhas} com problema`); sv.close(); process.exit(falhas ? 1 : 0);
