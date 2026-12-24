#!/usr/bin/env bash
# Monta o site do Pages numa pasta nova: arquivos versionados + build do laboratório (rode `npx vite build` em lab/ antes).
# Uso: bash .github/montar-site.sh <pasta-de-saída>. Usado pelo pages.yml e pela conferência local (tests/navegacao.mjs).
set -euo pipefail
saida=$1
cd "$(dirname "$0")/.."
[ -f lab/dist/pecas/index.html ] || { echo "Falta o build: cd lab && npx vite build" >&2; exit 1; }
[ ! -e "$saida" ] || { echo "$saida já existe" >&2; exit 1; }
mkdir -p "$saida"
git ls-files -z -- . ':!lab' ':!ref' ':!tests' ':!.github' ':!.claude' | tar --null -T - -cf - | tar -xf - -C "$saida"
cp -r lab/dist "$saida/lab"
# Peças e Manutenção saem do mesmo build, mas têm endereço próprio.
for modulo in pecas manutencao; do
  mkdir "$saida/$modulo"
  mv "$saida/lab/$modulo/index.html" "$saida/$modulo/index.html"
done
touch "$saida/.nojekyll"
