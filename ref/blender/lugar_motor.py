"""P116: o lugar do motor na moto para os scripts das malhas, dos mesmos fatos e com as mesmas contas de lab/src/pecas/trem-forca.ts (refTrem) e lugar-motor.ts.

Milímetros, no referencial da moto: x para a frente a partir do contato do pneu traseiro, z para cima. Só biblioteca padrão.
"""
import json
import math
import pathlib

FATOS = {f["id"]: f["valor"] for f in json.load(open(pathlib.Path(__file__).resolve().parents[2] / "dados/fatos.json", encoding="utf-8"))["fatos"]}
_no = lambda p, a, d: (p[0] + d * math.cos(a), p[1] + d * math.sin(a))
ANG_CAMBIO = -.47                                                          # o mesmo de trem-forca.ts: a entrada fica à frente e 27° abaixo da saída (P121)
PINHAO = _no((0, FATOS["pneu.t.raio"] * 1000), FATOS["trans.angulo_balanca"], FATOS["trans.distancia_pinhao_coroa"] * 1000)
ENTRADA = _no(PINHAO, ANG_CAMBIO, FATOS["trans.distancia_eixos_cambio"] * 1000)
_dp = FATOS["trans.distancia_primaria"] * 1000
K = _no(ENTRADA, math.asin((FATOS["motor.virabrequim_altura"] * 1000 - ENTRADA[1]) / _dp), _dp)      # virabrequim
PHI = FATOS["motor.inclinacao_cilindro"]
E, F = (math.sin(PHI), math.cos(PHI)), (math.cos(PHI), -math.sin(PHI))     # cilindro para cima, e para a frente dele
ADM = FATOS["injecao.admissao_inclinacao"]
BOCA_AO_LONGO, BOCA_ATRAS, VAO, ABAIXO = 180., 80., 53.5, 1.4              # os mesmos de lugar-motor.ts
no_motor = lambda e, f: (K[0] + E[0] * e + F[0] * f, K[1] + E[1] * e + F[1] * f)   # ponto a `e` mm do virabrequim ao longo do cilindro e `f` para a frente
BOCA = no_motor(BOCA_AO_LONGO, -BOCA_ATRAS)
CORPO = (BOCA[0] - math.cos(ADM) * VAO - math.sin(ADM) * ABAIXO, BOCA[1] + math.sin(ADM) * VAO - math.cos(ADM) * ABAIXO)     # eixo da borboleta
TOMBO = ADM - PHI                                                          # giro do cabeçote em relação à admissão

if __name__ == "__main__":
    print("virabrequim", K, "entrada", ENTRADA, "pinhão", PINHAO, "boca", BOCA, "borboleta", CORPO, "tombo", math.degrees(TOMBO))
