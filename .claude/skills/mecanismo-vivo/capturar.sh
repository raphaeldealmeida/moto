#!/usr/bin/env bash
# capturar.sh <rota> <saida.png> <largura> <altura> <passo 1-6> [js]
# Captura um passo do passeio. O servidor do laboratório tem de estar no ar (preview "lab", porta 5173; outra: BASE=http://localhost:PORTA).
# A saída fica dentro do projeto (.tmp-borracha/) para o Read abrir. Imprime só erros de console.
# No js, s(v) põe o primeiro controle deslizante do palco em v. TEMA=escuro captura o tema escuro (padrão: creme).
# A rota leva o # (ex.: '#F5-INJ/dentro'). Supõe que o passeio abre sozinho. Fotografa só a janela: para a tela inteira, use altura 2000.
set -u
cd "$(dirname "$0")/../../.."
export TMPDIR="${TMPDIR:-$HOME/tmp}"; mkdir -p "$TMPDIR" "$(dirname "$2")"
timeout 200 node ref/navegador/captura.mjs "${BASE:-http://localhost:5173}/moto/pecas/$1" "$2" --largura "$3" --altura "$4" --espera 11000 \
  --js "(()=>{const t='${TEMA:-creme}';document.documentElement.dataset.tema=t;document.dispatchEvent(new CustomEvent('tema',{detail:t}));const b=()=>document.querySelector('.passeio .principal');for(let i=1;i<$5;i++)b().click();document.querySelector('.palco3d').scrollIntoView();window.scrollBy(0,-14);const s=(v)=>{const r=document.querySelector('.comando3d input[type=range]');r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}))};${6:-}})()" 2>&1 | grep -iE "erro|exce|404|imagem:"
