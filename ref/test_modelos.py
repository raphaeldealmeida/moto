"""Testes da referência Python das E002 a E008 contra valores publicados e propriedades físicas."""
import math
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import parametros as P  # noqa: E402
from modelos.freio import cadeia_freio, limites_frenagem  # noqa: E402
from modelos.aceleracao import velocidade_maxima  # noqa: E402
from modelos.roda import frenagem_roda  # noqa: E402
from modelos.whipple import BENCHMARK, autovalores, faixa_estavel, matrizes  # noqa: E402


class TestWhipple(unittest.TestCase):
    def test_benchmark_publicado(self):
        m = matrizes(BENCHMARK)
        self.assertTrue(math.isclose(m["M"][0][1], 2.31941332208709, rel_tol=1e-9))
        self.assertTrue(math.isclose(m["C1"][0][1], 33.86641391492494, rel_tol=1e-9))
        self.assertTrue(math.isclose(m["K2"][1][1], 2.65431523794604, rel_tol=1e-9))
        f = faixa_estavel(BENCHMARK)
        self.assertTrue(math.isclose(f["vWeave"], 4.29238253634111, rel_tol=1e-9))
        self.assertTrue(math.isclose(f["vCapsize"], 6.02426201538837, rel_tol=1e-9))
        self.assertTrue(math.isclose(autovalores(BENCHMARK, 5)[3].real, -14.07838969279822, rel_tol=1e-9))


class TestFreioEAbs(unittest.TestCase):
    def test_cadeia_linear(self):
        a = cadeia_freio(**P.entrada_cadeia(100.0))
        b = cadeia_freio(**P.entrada_cadeia(200.0))
        self.assertAlmostEqual(b["forcaPneu"] / a["forcaPneu"], 2.0, places=12)

    def test_limites(self):
        lim = limites_frenagem(9.81, 1.363, 0.64, 0.7, 1.0)
        self.assertLessEqual(lim["dAmbos"], 9.81 + 1e-12)
        self.assertLess(lim["dTraseiro"], lim["dDianteiro"])

    def test_abs_evita_travar(self):
        sem = frenagem_roda(P.entrada_roda(400.0, 80 / 3.6))
        com = frenagem_roda(P.entrada_roda(400.0, 80 / 3.6, abs=P.ABS_DIDATICO))
        self.assertGreater(sem["tempoTravado"], 1.0)
        self.assertLess(com["tempoTravado"], 0.2 * sem["tempoTravado"])


class TestAceleracao(unittest.TestCase):
    def test_cda_calibrado(self):
        # A calibração roda na moto do teste (carburada); na BR a velocidade máxima sai um pouco maior.
        self.assertAlmostEqual(velocidade_maxima(P.entrada_aceleracao(P.config_teste()))["v"] * 3.6, 125, delta=0.5)


if __name__ == "__main__":
    unittest.main()
