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



class TestArfagem(unittest.TestCase):
    """E010: equilíbrio parado e energia conservada sem amortecimento (a comparação com o TS fica nos casos)."""

    def test_equilibrio_parado(self):
        from modelos.arfagem import simular
        e = P.entrada_arfagem("arrancada", opcoes={"tFim": 0.29})
        r = simular(e)
        FzT, FzD = r["serie"]["FzT"][-1], r["serie"]["FzD"][-1]
        self.assertAlmostEqual((FzT + FzD) / (e["mTot"] * e["g"]), 1, places=9)
        self.assertAlmostEqual(FzT / e["FzT0"], 1, places=2)
        self.assertLess(abs(r["final"][7]), 1e-9)

    def test_energia(self):
        from modelos.arfagem import energia, estado_inicial, simular
        e = P.entrada_arfagem("arrancada", opcoes={"cAl": 0.0, "cF": 0.0, "cp": 0.0, "tFim": 0.5})
        e["cenario"] = dict(e["cenario"], forca=0.0)
        e["mono"] = dict(e["mono"], cs=0.0)
        y0 = estado_inicial(e)
        y0[6], y0[7] = 0.2, 0.3
        E0 = energia(e, y0)
        r = simular(e, y0)
        self.assertLess(abs(energia(e, r["final"]) - E0) / abs(E0), 1e-7)



class TestMoto3d(unittest.TestCase):
    """E011: estática igual à E010 e limite de Whipple (a comparação com o TS fica nos casos)."""

    def test_estatica(self):
        from modelos import moto3d as M
        from modelos.arfagem import estado_inicial, forcas
        e = P.entrada_moto3d()
        y = M.estado_inicial(e, 0.0)
        _, pT, pD = M.forcas(e, 0.0, y)
        a = P.entrada_arfagem()
        y2 = estado_inicial(a)
        f = forcas(a, 0.0, y2)
        self.assertAlmostEqual(pT["N"] / f["FzT"], 1, places=9)
        self.assertAlmostEqual(y[5], y2[2], places=9)

    def test_whipple(self):
        from modelos import moto3d as M
        e = M.entrada_benchmark()
        for v in (2.0, 4.0, 6.0, 8.0):
            nosso = sorted([p for p in M.autovalores_laterais(e, v) if 1e-6 < math.hypot(*p) < 60], key=lambda p: (-p[0], -p[1]))
            ref = sorted([[r.real, r.imag] for r in autovalores(BENCHMARK, v)], key=lambda p: (-p[0], -p[1]))
            self.assertEqual(len(nosso), len(ref))
            for a, b in zip(nosso, ref):
                self.assertLess(math.hypot(a[0] - b[0], a[1] - b[1]) / max(1.0, math.hypot(*b)), 1e-3)


class TestTermostatoP43(unittest.TestCase):
    """E017, P43: a abertura segue as duas temperaturas do manual."""

    def test_abertura(self):
        from modelos import arrefecimento as AR
        e = P.entrada_arrefecimento()
        for t, a in ((80, 0.0), (88, 0.0), (92, 0.5), (96, 1.0), (98, 1.0)):
            self.assertAlmostEqual(AR.abertura(e, t + 273.15), a, places=9)


class TestVentoP112(unittest.TestCase):
    """E017, P11.2: o radiador com o vento volta às pontas da E017 e as faixas batem com o equilíbrio."""

    def test_ancoras_e_faixas(self):
        from modelos import arrefecimento as AR
        e = P.entrada_vento()
        self.assertEqual(AR.radiador_vento(e, 0.0), e["uaRadiador"])
        self.assertAlmostEqual(AR.radiador_vento(e, e["vVentoinha"] / e["fracaoVento"]), e["uaVentoinha"], places=9)
        r = AR.vento(e, 8)
        for k in AR.CASOS_VENTO:
            for a, b in r["faixas"][k]:
                self.assertLess(AR.equilibrio_vento(e, 0.5 * (a + b), k), e["tLiga"])


if __name__ == "__main__":
    unittest.main()
