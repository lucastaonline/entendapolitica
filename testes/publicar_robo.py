"""Quando o robô publica o site (scripts/publicar_hoje.py), sem rede: nos dias certos, uma vez por dia de publicar, e mesmo
quando a rodada atrasa e só termina (ou só começa) no dia seguinte, como em 1º/12/2026.
Uso: python testes/publicar_robo.py"""
import datetime as dt
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
sys.stdout.reconfigure(encoding="utf-8")
os.environ.pop("PUBLICAR", None)
import publicar_hoje as P  # noqa: E402

RES = []


def ok(nome, cond, extra=""):
    RES.append(bool(cond))
    print(("✅ " if cond else "❌ ") + nome + (f"  ({extra})" if extra and not cond else ""))


def roda(dias, ultima=None):
    """Os dias em que publica, numa sequência de rodadas (uma por dia), guardando a última publicação."""
    out = []
    for d in dias:
        if P.motivo(d, ultima):
            out.append(d)
            ultima = d
    return out


def dias(a, b, menos=()):
    d, fim, out = dt.date.fromisoformat(a), dt.date.fromisoformat(b), []
    while d <= fim:
        if d.isoformat() not in menos:
            out.append(d.isoformat())
        d += dt.timedelta(days=1)
    return out


r = roda(dias("2026-12-02", "2027-02-10"), "2026-12-01")
ok("rodadas em dia: 1º/1, 5/1, 6/1, 31/1 (RS) e 1º/2", r == ["2027-01-01", "2027-01-05", "2027-01-06", "2027-01-31", "2027-02-01"], r)
r = roda(dias("2026-12-28", "2027-02-10", menos=("2027-01-01", "2027-01-05", "2027-01-06", "2027-02-01")), "2026-11-05")
ok("sem a rodada do dia, publica na seguinte, uma vez só", r == ["2026-12-28", "2027-01-02", "2027-01-07", "2027-01-31", "2027-02-02"], r)
ok("1º/12/2026: a rodada que ficou para o dia 2 publica", P.motivo("2026-12-02", "2026-11-05") and P.motivo("2026-12-02"))
ok("sem dados/publicado.json, olha só os últimos dias", not P.motivo("2026-12-29") and P.motivo("2027-01-04"))
ok("dia comum depois da publicação não publica", not P.motivo("2027-01-03", "2027-01-01") and not P.motivo("2027-01-07", "2027-01-06"))
os.environ["PUBLICAR"] = "true"
ok("pedido à mão publica sempre", P.motivo("2027-01-03", "2027-01-01"))
os.environ.pop("PUBLICAR")
os.environ["SITE_HOJE"] = "2027-01-05"
import comum  # noqa: E402
import mandatos  # noqa: E402
ok("todos os scripts usam o dia em que a rodada começou", comum.hoje() == mandatos._hoje() == "2027-01-05"
   and mandatos.vigente("presidente")["eleicao"] == 2026 and mandatos.vigente("governador")["eleicao"] == 2022)

print(f"\n{sum(RES)}/{len(RES)} verificações")
sys.exit(0 if all(RES) else 1)
