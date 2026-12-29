"""O site é publicado hoje? (Usado pelo robô diário, .github/workflows/atualizar.yml.)

Cada publicação guarda uma cópia inteira do site na Vercel (uns 270 MB), e publicar duas vezes por dia encheu o espaço da
Vercel (11 GB em 4/11/2026). Por isso os robôs continuam lendo as fontes todo dia (as Câmaras e Assembleias são lidas
aos poucos, um pedaço por dia, e o que eles leem vai para o repositório), mas o site só é publicado:
- no dia 1º de cada mês;
- num dia de posse (o site troca de mandato nesse dia; as datas vêm de scripts/mandatos.py);
- num dos dias seguintes, se a publicação de um desses dias não aconteceu (o GitHub atrasa ou pula rodadas: em 1º/12/2026
  a rodada só terminou no dia 2, e o site ficou sem publicar o mês inteiro);
- quando alguém pede (rodar o robô à mão com "publicar", ou um commit com [publicar] na mensagem).
Quem decide se a Vercel publica é o vercel.json ("ignoreCommand"): ela só publica um commit com [publicar] na mensagem.

O dia que conta é o da rodada (SITE_HOJE: quando ela começou). O dia dos dados da última publicação automática fica em
dados/publicado.json; sem ele, só se olha para os últimos DIAS_ATRAS dias.

Uso: python scripts/publicar_hoje.py [AAAA-MM-DD] [--gravar]   -> imprime "sim" ou "nao" (e o motivo, na saída de erro);
com --gravar, anota a publicação em dados/publicado.json (vai no mesmo commit)
"""
from __future__ import annotations

import datetime as dt
import json
import os
import sys
from pathlib import Path

import mandatos

ARQUIVO = Path(__file__).resolve().parent.parent / "dados" / "publicado.json"
DIAS_ATRAS = 3


def dias_de_posse(ano: int) -> set[str]:
    """Todas as datas de posse no ano (de qualquer cargo, em qualquer estado)."""
    datas = set()
    for eleicao in range(ano - 2, ano):
        for cargo in mandatos.GERAIS + mandatos.MUNICIPAIS:
            for uf in ([None] if cargo != "deputado_estadual" else list(mandatos.POSSE_ESTADUAL) + list(mandatos.POSSE_ESTADUAL_ATE_2022) + [None]):
                d = mandatos.posse(cargo, eleicao, uf)
                if d.startswith(str(ano)):
                    datas.add(d)
    return datas


def ultima_publicacao() -> str | None:
    try:
        return json.loads(ARQUIVO.read_text(encoding="utf-8"))["dados"]
    except (OSError, ValueError, KeyError):
        return None


def motivo_do_dia(dia: str) -> str | None:
    if dia[8:10] == "01":
        return "dia 1º do mês"
    if dia in dias_de_posse(int(dia[:4])):
        return "dia de posse"
    return None


def motivo(hoje: str, ultima: str | None = None) -> str | None:
    if os.environ.get("PUBLICAR", "").lower() in ("1", "true", "sim", "yes"):
        return "pedido à mão"
    m = motivo_do_dia(hoje)
    if m:
        return m
    d0 = dt.date.fromisoformat(hoje)
    limite = ultima or (d0 - dt.timedelta(days=DIAS_ATRAS + 1)).isoformat()
    for n in range(1, 63):
        dia = (d0 - dt.timedelta(days=n)).isoformat()
        if dia <= limite:
            break
        m = motivo_do_dia(dia)
        if m:
            return f"{m} ({dia}) ainda sem publicação"
    return None


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    hoje = args[0] if args else mandatos._hoje()
    m = motivo(hoje, ultima_publicacao())
    if m and "--gravar" in sys.argv:
        ARQUIVO.write_text(json.dumps({"dados": hoje, "motivo": m}, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    print("sim" if m else "nao")
    print(f"{hoje}: {'publica (' + m + ')' if m else 'não publica (só guarda os dados no repositório)'}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
