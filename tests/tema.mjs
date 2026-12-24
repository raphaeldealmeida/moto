#!/usr/bin/env node
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
// Tema claro/escuro em todos os módulos e movimento dos desenhos do início (mouse, teclado, toque, menos movimento).
// Uso: depois de montar o site (.github/montar-site.sh), node tests/tema.mjs <pasta> [--fotos <pasta>]
import os from 'node:os';
const D=path.resolve(process.argv[2]??'_site'),iF=process.argv.indexOf('--fotos'),FOTOS=iF>0?path.resolve(process.argv[iF+1]):null;if(FOTOS)fs.mkdirSync(FOTOS,{recursive:true});let falhas=0;
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'};
const sv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const a=path.join(D,p.replace('/moto/',''));if(!fs.existsSync(a)||!fs.statSync(a).isFile()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':M[path.extname(a)]??'application/octet-stream'});fs.createReadStream(a).pipe(r)});
await new Promise(r=>sv.listen(0,'127.0.0.1',r)); const B=`http://127.0.0.1:${sv.address().port}/moto/`;
const porta=20000+process.pid%12000,perfil=fs.mkdtempSync(path.join(os.tmpdir(),'tema-')),ch=spawn(process.env.CHROME??'google-chrome',['--headless=new','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',`--remote-debugging-port=${porta}`,`--user-data-dir=${perfil}`,'about:blank'],{stdio:'ignore'});
const d=ms=>new Promise(r=>setTimeout(r,ms)); let t; for(let i=0;i<50&&!t;i++){try{t=(await(await fetch(`http://127.0.0.1:${porta}/json/list`)).json()).find(x=>x.type==='page')}catch{}await d(150)}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r));let n=0;const P=new Map(),erros=[];
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){P.get(m.id)?.(m);P.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')erros.push(m.params.exceptionDetails.exception?.description)});
const c=(method,params={})=>new Promise(r=>{const id=++n;P.set(id,r);ws.send(JSON.stringify({id,method,params}))});
const js=async x=>{const r=await c('Runtime.evaluate',{expression:`(async()=>{${x}})()`,awaitPromise:true,returnByValue:true});if(r.result.exceptionDetails)throw new Error(r.result.exceptionDetails.exception?.description);return r.result.result.value};
const ir=async(u,w=1200)=>{await c('Page.navigate',{url:'about:blank'});await c('Page.navigate',{url:B+u});await d(w)};
const foto=async f=>FOTOS&&fs.writeFileSync(`${FOTOS}/${f}.png`,Buffer.from((await c('Page.captureScreenshot',{format:'png'})).result.data,'base64'));
const ok=(b,x)=>{if(!b)falhas++;console.log(b?'✓':'✗',x)}, media=(e,mov='no-preference')=>c('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:e},{name:'prefers-reduced-motion',value:mov}]});
const tam=(w,h,m)=>c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:m});
const tema=()=>js('return document.documentElement.dataset.tema'), clicar=()=>js(`document.querySelector('#barra-site button').click()`);
const em=(ms)=>js(`document.getAnimations().forEach(a=>{a.pause();a.currentTime=${ms}})`);
await c('Page.enable');await c('Runtime.enable');await tam(1200,860,false);
await media('dark');await ir('');ok(await tema()==='escuro','sem escolha, segue o aparelho escuro');await media('light');await d(200);ok(await tema()==='creme','muda junto com o aparelho');
for(const ms of [700,2700,4500])  {await em(ms);await foto('claro'+ms)}
await clicar();await d(500);ok(await tema()==='escuro','botão escurece');for(const ms of [700,2700]){await em(ms);await foto('esc'+ms)}
const T=[['aulas/',1200],['aulas/motor-monocilindrico.html',1500],['pecas/',4000],['pecas/#CAT/lista',2500],['manutencao/',1500],['lab/',1500],['lab/#E003',2500],['simuladores/',800],['simuladores/cameras/',3000]];
const F=x=>x.replace(/[^a-z0-9]/gi,'_');
for(const k of ['escuro','creme']){await ir('');if(await tema()!==k)await clicar();
 for(const [u,w] of T){await ir(u,w);const r=await js(`const L=c=>{const m=c.match(/[\\d.]+/g).map(Number);return .3*m[0]+.6*m[1]+.1*m[2]};const g=getComputedStyle(document.body);let f=g.backgroundColor;if(/, 0\\)/.test(f))f=getComputedStyle(document.documentElement).backgroundColor;return [document.documentElement.dataset.tema,L(f),L(g.color),document.querySelectorAll('#barra-site button').length,document.querySelectorAll('.tema').length]`);
 ok(r[0]===k&&(k==='escuro'?r[1]<70&&r[2]>150:r[1]>200&&r[2]<90)&&r[3]===1&&r[4]===0,`${k} ${u} ${r}`);await foto(`${k}_${F(u)}`)}
}
await js(`document.getElementById('tab3d').click()`);await d(4000);await foto('creme_3d');
await tam(375,800,true);await ir('');await em(2700);await foto('cel');await ir('simuladores/cameras/',2500);await foto('cel_sim');
ok(await js(`const b=document.querySelector('#barra-site button').getBoundingClientRect();return b.width>=44&&b.height>=44&&b.right<=375&&document.documentElement.scrollWidth<=375`),'botão ≥44 px e sem rolagem lateral no celular');
const andando=()=>js(`return [...document.querySelectorAll('.icone')].map(s=>s.getAnimations({subtree:true}).filter(a=>a.playState==='running').length>0?1:0).join('')`);
await tam(1200,860,false);await ir('');console.log('hover/pointer:',await js(`return ['hover: hover','hover: none','pointer: fine','pointer: coarse','pointer: none'].filter(q=>matchMedia('('+q+')').matches).join()`));ok(await andando()==='00000','mouse longe: tudo parado');await foto('repouso');
const p=await js(`const r=document.querySelectorAll('.modulos a')[1].getBoundingClientRect();return [r.x+60,r.y+60]`);
await c('Input.dispatchMouseEvent',{type:'mouseMoved',x:p[0],y:p[1]});await d(2600);ok(await andando()==='01000','mouse no cartão: só ele anda');await foto('mouse');
await c('Input.dispatchMouseEvent',{type:'mouseMoved',x:5,y:500});await d(200);ok(await andando()==='00000','mouse saiu: para');
for(let i=0;i<8;i++){for(const type of ['keyDown','keyUp'])await c('Input.dispatchKeyEvent',{type,key:'Tab',code:'Tab',windowsVirtualKeyCode:9});}
await d(200);ok(await andando()==='10000','teclado: o cartão com foco anda '+await andando());
ok(!await js(`return !!document.getElementById('pausar')`),'sem botão de pausar');
await media('light','reduce');await ir('');ok(await js(`return document.querySelectorAll('.icone')[0].getAnimations({subtree:true}).length===0`),'menos movimento: nada se mexe');
await c('Emulation.setTouchEmulationEnabled',{enabled:true});await tam(375,800,true);await media('light');await ir('');
console.log('toque:',await js(`return matchMedia('(hover: none) and (pointer: coarse)').matches`),await andando());
ok(await andando()==='11111','celular: todos andam');
ok(!erros.length,'sem erros '+erros.slice(0,3).join('|'));ws.close();ch.kill();sv.close();process.exit(falhas?1:0);
