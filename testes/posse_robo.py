"""O que o scripts/eleitos.py faz no dia seguinte a cada posse de 2027: quem assumiu sai do arquivo dos eleitos, na data do
cargo (presidência em 5/1, governos em 6/1, Congresso em 1/2 e cada Assembleia no seu dia), e o resto fica. Simula a data com --hoje e
grava em .cache/eleitos/teste-posse, apagada no fim; dados/ não é tocado.
Precisa dos arquivos do TSE em .cache/tse (o script baixa os que faltarem, cerca de 1 GB).
Uso: python testes/posse_robo.py"""

import json
import shutil
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
TMP = RAIZ / ".cache" / "eleitos" / "teste-posse"
falhas = 0


def ok(nome, passou, extra=""):
    global falhas
    falhas += not passou
    print("ok   " if passou else "FALHOU", nome, "" if passou else extra)


def simula(dia):
    shutil.rmtree(TMP, ignore_errors=True)
    TMP.mkdir(parents=True)
    for f in (RAIZ / "dados" / "eleitos").glob("*.json"):
        shutil.copy(f, TMP / f.name)
    r = subprocess.run(
        [sys.executable, str(RAIZ / "scripts" / "eleitos.py"), "--hoje", dia, "--saida", str(TMP)], capture_output=True, text=True, encoding="utf-8", timeout=1800
    )
    ok(f"{dia}: o script termina bem", r.returncode == 0, (r.stdout + r.stderr)[-400:])
    return {f.stem: json.loads(f.read_text(encoding="utf-8")) for f in TMP.glob("*.json")}


try:
    d = simula("2027-01-07")
    ufs = [u for u in d if len(u) == 2 and u != "BR"]
    ok("7/1: presidente e vice saem, Senado e Câmara ficam", "presidencia" not in d["BR"] and "camara" in d["BR"], sorted(d["BR"]))
    ok("7/1: os 27 governos saem", len(ufs) == 27 and not [u for u in ufs if "governo" in d[u]], [u for u in ufs if "governo" in d[u]])
    antes = {u: json.loads((RAIZ / "dados" / "eleitos" / f"{u}.json").read_text(encoding="utf-8")) for u in ufs}
    # a Assembleia de Roraima toma posse em 1/1 e a do DF, em 6/1; as outras, em 1/2
    errados = [u for u in ufs if "senado" not in d[u] or ("assembleia" in d[u]) != (antes[u].get("assembleia", {}).get("posse", "") > "2027-01-07")]
    ok("7/1: senadores ficam; cada Assembleia sai no dia da sua posse", not errados, errados)
    d = simula("2027-02-02")
    ok("2/2: só fica a próxima eleição municipal", sorted(d) == ["municipal"], sorted(d))
finally:
    shutil.rmtree(TMP, ignore_errors=True)
print("tudo certo" if not falhas else f"{falhas} falha(s)")
sys.exit(1 if falhas else 0)
