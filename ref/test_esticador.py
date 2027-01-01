"""P131: o caracol do esticador tem um desenho só. Os números de ref/blender/esticador_corrente.py são os que a casca usa."""
import math
import re
import sys
import unittest
from pathlib import Path

BL = Path(__file__).resolve().parent / "blender"
sys.path.insert(0, str(BL))
import esticador_corrente as ec  # noqa: E402


class Esticador(unittest.TestCase):
    def test_a_casca_usa_os_mesmos_numeros(self):
        """Enquanto a casca não importar o módulo, os números escritos nela têm de ser os dele."""
        t = (BL / "casca_ug2_detalhe.py").read_text(); i = t.index("def esticador("); t = t[i:t.index("\ndef ", i + 5) if "\ndef " in t[i + 5:] else None]
        if "esticador_corrente" in t:
            return
        m = re.search(r"np\.interp\(g, \[([^\]]+)\], \[([^\]]+)\]\)", t); xs, ys = (tuple(float(x) for x in m[k].split(",")) for k in (1, 2))
        self.assertEqual((xs, ys), tuple(tuple(map(float, x)) for x in ec.ESPIRAL))
        garra = tuple((float(a), float(b)) for a, b in re.findall(r"p\((\d+), (\.\d+)\)", t)); self.assertEqual(garra, tuple((float(a), b) for a, b in ec.GARRA))
        self.assertIn(".00028 * math.cos(math.radians(g) * 60)", t); self.assertIn("np.arange(0, 268.1, 1.5)", t)
        self.assertIn("np.arange(8, 268, 6.5)", t); self.assertEqual([ec.grau(n) for n in range(10, 50)], [8 + 6.5 * k for k in range(40)])

    def test_contorno(self):
        v = ec.contorno(.3); self.assertEqual(len(v), 179 + len(ec.GARRA)); self.assertAlmostEqual(v[0][0], .0232 + .00028); self.assertAlmostEqual(v[60][1] - .3, .0310 + .00028)
        for a, b in zip(ec.ESPIRAL[1], ec.ESPIRAL[1][1:]):
            self.assertLess(a, b)

    def test_girar_empurra_o_eixo_para_tras(self):
        """Com a marca maior no pino, o eixo fica mais longe dele."""
        d = [ec.pino(ec.gira(ec.contorno(onda=ec.onda_funda), -ec.grau(n)), .0036) for n in (10, 20, 30, 40, 49)]
        for a, b in zip(d, d[1:]):
            self.assertLess(a, b)
        v = ec.gira(ec.contorno(onda=ec.onda_funda), -ec.grau(ec.MARCA)); self.assertAlmostEqual(ec.distancia((ec.pino(v, .0036), 0), v), .0037, 5)
        self.assertTrue(math.isclose(d[0], .0273, abs_tol=3e-4))


if __name__ == "__main__":
    unittest.main()
