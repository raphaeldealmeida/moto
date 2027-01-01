// Peças comuns das páginas 3D da F5: conversão de referencial, malhas, ficha da peça e procedimento.
import * as THREE from 'three';
import { experimentos, fato } from '../fatos';
import type { Forma, V3 } from '../pecas/freio-d';
import { EXTERNOS, grafo, liberados, peca, type Passo, type Procedimento } from '../pecas/grafo';
import { num } from './comum';

/** ISO 8855 (x frente, y esquerda, z cima) → Three.js (x direita, y cima, z para a câmera). */
export const v3 = (p: V3) => new THREE.Vector3(-p[1], p[2], -p[0]);
/** Eixo y da moto (lateral) na cena. Atenção: v3 troca os eixos, então não é o (0, 1, 0) do Three.js (esse é o vertical). */
export const EIXO_Y_CENA = v3([0, 1, 0]).normalize();
const qGiro = new THREE.Quaternion();
/** Gira um objeto em volta de um eixo paralelo ao y da moto que passa por `centro` (ISO), a partir da pose de repouso
 *  (posição p0 e orientação q0), e soma um deslocamento `off` (vista explodida). Ângulo positivo: convenção da página
 *  do trem de força (o de cima vai para a frente). */
export function girarEmYMoto(obj: THREE.Object3D, centro: V3, ang: number, p0: THREE.Vector3, q0: THREE.Quaternion, off?: THREE.Vector3) {
  const c = v3(centro);
  qGiro.setFromAxisAngle(EIXO_Y_CENA, ang);
  obj.quaternion.copy(qGiro).multiply(q0);
  obj.position.copy(p0).sub(c).applyQuaternion(qGiro).add(c);
  if (off) obj.position.add(off);
}

/** Para onde uma peça vai em #MOTO com a separação em 100 %: um pouco para fora do centro da moto e, principalmente, ao longo do eixo dela (g.explosao), na ordem da prancha. */
export const aoSepararNaMoto = (centroDaPeca: THREE.Vector3, centroDaMoto: THREE.Vector3, explosao: V3) => centroDaPeca.clone().sub(centroDaMoto).multiplyScalar(0.5).add(v3(explosao).multiplyScalar(2.5));

export function malha(f: Forma, mat: THREE.Material): THREE.Mesh {
  let geo: THREE.BufferGeometry;
  const m = new THREE.Mesh();
  const alinhar = (de: THREE.Vector3, eixo: V3) => m.quaternion.setFromUnitVectors(de, v3(eixo).normalize());
  switch (f.tipo) {
    case 'cilindro':
      geo = new THREE.CylinderGeometry(f.raio, f.raio, f.comprimento, 28);
      alinhar(new THREE.Vector3(0, 1, 0), f.eixo); m.position.copy(v3(f.centro)); break;
    case 'toro':
      geo = new THREE.TorusGeometry(f.raio, f.secao, 14, 72);
      alinhar(new THREE.Vector3(0, 0, 1), f.eixo); m.position.copy(v3(f.centro)); break;
    case 'anel': {
      const s = new THREE.Shape();
      s.absarc(0, 0, f.raioExt, 0, Math.PI * 2, false);
      const furo = new THREE.Path(); furo.absarc(0, 0, f.raioInt, 0, Math.PI * 2, true); s.holes.push(furo);
      const n = f.furos ?? 0;
      const rMeio = (f.raioExt + f.raioInt) / 2;
      const rFuro = Math.min((f.raioExt - f.raioInt) * 0.22, (Math.PI * rMeio) / Math.max(n, 1) * 0.45);
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * Math.PI) / n;
        const p = new THREE.Path(); p.absarc(rMeio * Math.cos(a), rMeio * Math.sin(a), rFuro, 0, Math.PI * 2, true); s.holes.push(p);
      }
      geo = new THREE.ExtrudeGeometry(s, { depth: f.espessura, bevelEnabled: false, curveSegments: 48 });
      geo.translate(0, 0, -f.espessura / 2);
      alinhar(new THREE.Vector3(0, 0, 1), f.eixo); m.position.copy(v3(f.centro)); break;
    }
    case 'engrenagem': {
      // Perfil trapezoidal simples: cabeça a +1 módulo e pé a −1,25 módulo do raio primitivo.
      const n = f.dentes, mod = (2 * f.raio) / n;
      const re = f.raio + mod, rp = f.raio - 1.25 * mod;
      const s = new THREE.Shape();
      for (let k = 0; k < n; k++) {
        const a = (k * 2 * Math.PI) / n, d = (2 * Math.PI) / n;
        const pts: [number, number][] = [[rp, a - 0.5 * d], [re, a - 0.18 * d], [re, a + 0.18 * d], [rp, a + 0.5 * d]];
        pts.forEach(([rr, aa], q) => (k === 0 && q === 0 ? s.moveTo : s.lineTo).call(s, rr * Math.cos(aa), rr * Math.sin(aa)));
      }
      s.closePath();
      if (f.furo) { const fu = new THREE.Path(); fu.absarc(0, 0, f.furo, 0, Math.PI * 2, true); s.holes.push(fu); }
      geo = new THREE.ExtrudeGeometry(s, { depth: f.largura, bevelEnabled: false, curveSegments: 24 });
      geo.translate(0, 0, -f.largura / 2);
      alinhar(new THREE.Vector3(0, 0, 1), f.eixo); m.position.copy(v3(f.centro)); break;
    }
    case 'caixa': {
      geo = new THREE.BoxGeometry(...f.dims);
      const ex = v3(f.ex).normalize(), ey = v3([0, 1, 0]), ez = new THREE.Vector3().crossVectors(ex, ey);
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ex, ey, ez));
      m.position.copy(v3(f.centro)); break;
    }
    case 'prisma': {
      // Forma extrudada em (X, Y, Z local) = (x ISO, z ISO, y ISO − y0); depois cada vértice vai para o Three.js por v3 (reflexão: troca o sentido das faces).
      const s = new THREE.Shape(f.contorno.map(([x, z]) => new THREE.Vector2(x, z)));
      for (const fu of f.furos ?? []) s.holes.push(new THREE.Path(fu.map(([x, z]) => new THREE.Vector2(x, z))));
      geo = new THREE.ExtrudeGeometry(s, { depth: f.y1 - f.y0, bevelEnabled: false });
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const p = v3([pos.getX(i), f.y0 + pos.getZ(i), pos.getY(i)]);
        pos.setXYZ(i, p.x, p.y, p.z);
      }
      for (let i = 0; i + 2 < pos.count; i += 3) {   // triângulos: troca dois vértices
        const ax = pos.getX(i + 1), ay = pos.getY(i + 1), az = pos.getZ(i + 1);
        pos.setXYZ(i + 1, pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2)); pos.setXYZ(i + 2, ax, ay, az);
      }
      geo.computeVertexNormals();
      m.position.copy(v3(f.centro)); break;
    }
    case 'tubo': {
      const curva = new THREE.CatmullRomCurve3(f.pontos.map(v3), f.fechado === true, 'centripetal');
      geo = new THREE.TubeGeometry(curva, Math.max(120, f.pontos.length * 2), f.raio, 10, f.fechado === true);
      m.userData.curva = curva; break;
    }
  }
  m.geometry = geo;
  m.material = mat;
  return m;
}


const TIPO: Record<string, string> = { forca: 'força', fluido: 'fluido', sinal: 'sinal', torque: 'torque', fixacao: 'fixação' };

/** Ficha da peça, toda tirada do grafo e da base de fatos. */
export function mostrarFicha(alvo: HTMLElement, id: string, agora: string | null, selecionar: (id: string) => void, presentes?: Set<string>) {
  const p = peca(id);
  const sis = grafo.sistemas.find((s) => s.id === p.sistema)!;
  const con = grafo.conexoes.filter((c) => c.de === p.id || c.para === p.id);
  const nomeDe = (x: string) => EXTERNOS[x] ?? peca(x).nome;
  alvo.innerHTML = `<h3>${p.nome}</h3><p>${p.funcao}</p>`
    + (agora ? `<p class="agora"><strong>Agora:</strong> ${agora}</p>` : '')
    + `<p class="meta">Sistema: ${sis.nome}${sis.experimentos.length ? ` · experimentos: ${sis.experimentos.map((x) => `<a href="#${x}">${experimentos.find((e) => e.id === x)?.titulo ?? x} (${x})</a>`).join('; ')}` : ''} · nível ${p.nivel}${p.codigo ? ` · peça ${p.codigo}` : ''}</p>`
    + (p.fatos.length ? `<table><tbody>${p.fatos.map((fid) => { const f = fato(fid); return `<tr><td>${f.nome}</td><td>${num(f.valor, Number.isInteger(f.valor) ? 0 : f.unidade === 'm' ? 4 : 2)} ${f.unidade === '1' ? '' : f.unidade}</td><td><span class="selo ${f.status}">${f.status}</span></td></tr>`; }).join('')}</tbody></table>` : '')
    + `<ul class="conexoes">${con.map((c) => {
      const outro = c.de === p.id ? c.para : c.de; const seta = c.de === p.id ? '→' : '←';
      const pagina = outro in EXTERNOS ? null : grafo.sistemas.find((s) => s.id === peca(outro).sistema)!.pagina;
      const link = outro in EXTERNOS ? nomeDe(outro) : `<a href="#${pagina}" data-peca="${outro}" data-pagina="${pagina}">${nomeDe(outro)}</a>`;
      return `<li><span class="tipo ${c.tipo}">${TIPO[c.tipo]}</span> ${seta} ${link}: ${c.descricao}</li>`;
    }).join('')}</ul>`;
  const aqui = (location.hash.slice(1) || '').toUpperCase();
  alvo.querySelectorAll<HTMLAnchorElement>('a[data-peca]').forEach((a) => {
    if (a.dataset.pagina !== aqui && !presentes?.has(a.dataset.peca!)) return; // peça de outra página: o link leva até ela
    a.addEventListener('click', (e) => { e.preventDefault(); selecionar(a.dataset.peca!); });
  });
}

/** Lista de procedimentos (só os desta página) com precedência: o grafo diz o que libera o quê. */
export function procedimentos(alvo: HTMLElement, pecasDaPagina: Set<string>, mover: (passo: Passo, desfazer: boolean) => void, selecionar: (id: string) => void) {
  const lista = grafo.procedimentos.filter((pr) => pr.passos.every((p) => p.pecas.every((x) => pecasDaPagina.has(x))));
  const est = { atual: '', feitos: new Set<string>() };
  const reiniciar = () => {
    const pr = lista.find((x) => x.id === est.atual);
    if (pr) for (const p of pr.passos) if (est.feitos.has(p.id)) mover(p, true);
    est.feitos.clear();
  };
  function desenhar() {
    const pr: Procedimento | undefined = lista.find((x) => x.id === est.atual);
    const escolha = `<label><span>Procedimento do manual</span><select>${['<option value="">nenhum (moto montada)</option>', ...lista.map((x) => `<option value="${x.id}" ${x.id === est.atual ? 'selected' : ''}>${x.nome}</option>`)].join('')}</select></label>`;
    if (!pr) { alvo.innerHTML = escolha; ligar(); return; }
    const livres = new Set(liberados(pr, est.feitos));
    alvo.innerHTML = escolha + `<ol>${pr.passos.map((p) => {
      const feito = est.feitos.has(p.id);
      const antes = pr.precedencia.filter(([, b]) => b === p.id).map(([a]) => pr.passos.findIndex((x) => x.id === a) + 1).join(', ');
      return `<li class="${feito ? 'feito' : livres.has(p.id) ? 'livre' : 'preso'}">${p.texto} ${feito ? '✓' : livres.has(p.id) ? `<button type="button" data-passo="${p.id}">fazer</button>` : `<small>(antes: ${antes})</small>`}</li>`;
    }).join('')}</ol>`
      + (est.feitos.size === pr.passos.length ? `<p><strong>Depois:</strong></p><ul>${pr.montagem.map((m) => `<li>${m}</li>`).join('')}</ul>` : '')
      + `<p><button type="button" data-recomecar>recomeçar</button></p><p class="fonte">Fonte: ${pr.fonte}</p>`;
    ligar();
    alvo.querySelectorAll<HTMLButtonElement>('button[data-passo]').forEach((b) => b.addEventListener('click', () => {
      const passo = pr.passos.find((x) => x.id === b.dataset.passo)!;
      est.feitos.add(passo.id);
      mover(passo, false);
      selecionar(passo.pecas[0]);
      desenhar();
    }));
    alvo.querySelector('button[data-recomecar]')?.addEventListener('click', () => { reiniciar(); desenhar(); });
  }
  function ligar() {
    alvo.querySelector('select')!.addEventListener('change', (e) => { reiniciar(); est.atual = (e.target as HTMLSelectElement).value; desenhar(); });
  }
  desenhar();
}
