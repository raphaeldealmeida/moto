"""P101: junta foto e modelo (juiz_tampa.py) em pranchas de quatro pares, com a mesma janela nos dois. Uso: python3 ref/blender/prancha_tampa.py <pasta do juiz_tampa> <saida> <nome>=<prancha> ..."""
import os
import subprocess
import sys

JANELAS = {"4": "330x650+345+90", "1": "420x600+350+70", "5": "540x430+250+185", "3": "570x490+240+60"}
pasta, saida = sys.argv[1:3]; os.makedirs(saida, exist_ok=True); tmp = f"{pasta}/tmp"; os.makedirs(tmp, exist_ok=True)
for par in sys.argv[3:]:
    nome, prancha = par.split("="); partes = []
    for f, j in JANELAS.items():
        for lado, arq in (("foto", f"lab/public/catalogo/fotos/DT581064-caixa-filtro-ar-tampa-chapamotoparts-{f}.webp"), ("modelo", f"{pasta}/{nome}-{f}.png")):
            q = f"{tmp}/{nome}-{f}-{lado}.png"; partes.append(q)
            subprocess.run(["convert", arq, "-strip", "-crop", j, "+repage", "-resize", "620x620", "-background", "white", "-gravity", "center", "-extent", "640x660", "-gravity", "north", "-pointsize", "22", "-annotate", "+0+4", lado.upper(), q], check=True)
    subprocess.run(["montage", *partes, "-tile", "4x2", "-geometry", "+4+4", "-strip", "-quality", "92", f"{saida}/{prancha}.jpg"], check=True)
