// A borboleta de lado, num tubo cortado ao meio: fechada, o disco fica em pé e tapa o tubo; aberta, deita. É um modelo só para a lente, com o mesmo ângulo
// da peça da cena. Metros; o ar entra pela esquerda. Não mede nada: o tubo e o disco têm proporção de desenho.
import * as THREE from 'three';
import { COR } from './pecas';

export function lenteDaBorboleta(da: THREE.Scene) {
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, 0.05, 2);
  camera.position.set(-0.035, 0.04, 0.31); camera.lookAt(0, -0.003, 0); camera.updateMatrixWorld();
  const sol = new THREE.DirectionalLight(0xfff4e6, 2.2); sol.position.set(-0.3, 0.6, 0.45); cena.add(sol);
  const mat = (color: THREE.ColorRepresentation, metalness = 0.35, roughness = 0.55) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const R = 0.042, L = 0.13, fora = mat('#aab1bb'), dentro = mat('#c9ced6'), corte = mat('#6a717d', 0.1, 0.8);
  const metade = (r: number, m: THREE.Material, lado: THREE.Side) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 48, 1, true, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), m); m.side = lado; cena.add(x); };
  metade(R, dentro, THREE.DoubleSide); metade(R + 0.009, fora, THREE.DoubleSide);
  for (const y of [1, -1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(L, 0.009, 0.004), corte); p.position.set(0, y * (R + 0.0045), 0); cena.add(p); }
  const gira = new THREE.Group(); cena.add(gira);
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.001, R - 0.001, 0.007, 48).rotateZ(Math.PI / 2), mat('#38404e', 0.3, 0.5)); gira.add(disco);
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2 * R + 0.02, 24).rotateX(Math.PI / 2), mat('#d5dae2', 0.8, 0.3)); cena.add(eixo);
  // Onde o disco fica fechado, para comparar.
  for (let i = -5; i <= 5; i += 2) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.0016, R / 7, 0.0016), new THREE.MeshBasicMaterial({ color: 0x8a909b })); t.position.set(0, (i * R) / 5.5, 0.03); cena.add(t); }
  const ar = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0024, 0.008, 3, 8).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: COR.ar }), 36); ar.frustumCulled = false; cena.add(ar);
  const M = new THREE.Matrix4(); let anda = 0, antes = 0;
  return {
    cena, camera,
    por(graus: number, relogio: number) {
      cena.environment = da.environment; cena.environmentIntensity = da.environmentIntensity;
      const a = (graus * Math.PI) / 180, vao = 1 - Math.cos(a); gira.rotation.z = -a;
      anda += Math.min(0.1, Math.max(0, relogio - antes)) * (0.08 + 0.55 * vao); antes = relogio;
      for (let i = 0; i < 36; i++) {
        const fila = i % 6, alto = [0.9, 0.66, 0.38, -0.38, -0.66, -0.9][fila] * R, u = (((Math.floor(i / 6) / 6 + fila * 0.037 + anda * 3) % 1) + 1) % 1, x = (u - 0.5) * L * 1.15;
        // Passa quem cabe no vão acima ou abaixo do disco; o resto para antes dele. Fechada, quase nada passa.
        const passa = Math.abs(alto) > R * Math.cos(a) + 0.002 || (vao < 0.02 && fila % 5 === 0 && i < 8);
        const ve = passa || x < -R * Math.sin(a) * (alto > 0 ? -1 : 1) - 0.012;
        M.makeTranslation(x, alto, 0.012); if (!ve) M.makeScale(0, 0, 0); ar.setMatrixAt(i, M);
      }
      ar.instanceMatrix.needsUpdate = true;
    },
  };
}
