"""Testes da referência Python. Uso: python3 -m unittest discover -s ref"""
import math
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from base import corpos_e001, fatos  # noqa: E402
from modelos.carga import carga  # noqa: E402

G = 9.80665


class TestCarga(unittest.TestCase):
    def test_conta_a_mao(self):
        # 100 kg, CG no meio de 1 m, h = 0,5 m, freando a 1 g: toda a carga vai para a frente.
        s = carga(G, 1.0, [{"massa": 100, "x": 0.5, "h": 0.5}], -G)
        self.assertAlmostEqual(s["FzDiant"], 100 * G, places=9)
        self.assertAlmostEqual(s["FzTras"], 0.0, places=9)
        self.assertAlmostEqual(s["axStoppie"], -G, places=12)

    def test_soma_igual_ao_peso(self):
        f = fatos()
        corpos = corpos_e001(f)
        m = sum(c["massa"] for c in corpos)
        for ax in (-8, -2, 0, 3):
            s = carga(G, 1.363, corpos, ax)
            self.assertTrue(math.isclose(s["FzDiant"] + s["FzTras"], m * G, rel_tol=1e-12))

    def test_entradas_invalidas(self):
        with self.assertRaises(ValueError):
            carga(G, 0.0, [{"massa": 1, "x": 0, "h": 1}], 0)
        with self.assertRaises(ValueError):
            carga(G, 1.0, [], 0)


if __name__ == "__main__":
    unittest.main()
