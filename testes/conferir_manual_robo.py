"""O aviso de pesquisa à mão velha (scripts/conferir_manual.py): governador interino sem conferir há mais de 30 dias, o dia
de "conferirEm" que chegou, o arquivo inteiro parado há mais de 60 dias e o mandato que acabou; o que foi conferido há pouco
não avisa, e um arquivo com defeito vira aviso, não erro. Sem servidor e sem rede: os dados são de mentira.
Uso: python testes/conferir_manual_robo.py"""
import contextlib
import io
import os
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "scripts"))
sys.stdout.reconfigure(encoding="utf-8")
import conferir_manual as cm  # noqa: E402

RES = []


def ok(nome, cond, extra=""):
    RES.append(bool(cond))
    print(("✅ " if cond else "❌ ") + nome + (f"  ({extra})" if extra else ""))


def gov(atualizado, eleicao=2022, **campos):
    return {"atualizado": atualizado, "eleicao": eleicao,
            "estados": {"AL": {"governador": {"nome": "Fulana", **campos}, "vice": {"nome": None, "vago": True}},
                        "SP": {"governador": {"nome": "Beltrano"}}}}


def mini(atualizado, **campos):
    return {"atualizado": atualizado, "mandatoInicio": "2023-01-01", "ministerios": [{"ministerio": "Saúde", "nome": "Sicrano", **campos}]}


def pref(conferido, **campos):
    return {"atualizado": "2026-12-28", "eleicao": 2024, "cidades": {"1600303": {
        "nome": "Macapá", "uf": "AP", "conferido": conferido, "prefeito": {"nome": "Fulano", **campos}}}}


def main():
    hoje = "2026-12-29"
    casos = [
        ("tudo conferido há pouco: nenhum aviso", (gov("2026-12-20", conferir=True), mini("2026-12-20", interino=True), pref("2026-12-20", interino=True)), []),
        ("governador provisório sem conferir desde outubro", (gov("2026-11-15", conferir=True), {}, {}), ["governador (AL): Fulana"]),
        ("ministro interino sem conferir", ({}, mini("2026-11-15", interino=True), {}), ["Saúde: Sicrano"]),
        ("prefeito interino: vale o \"conferido\" da cidade, não o dia do arquivo", ({}, {}, pref("2026-10-29", interino=True)), ["prefeito de Macapá (AP, 1600303): Fulano"]),
        ("prefeito que não é provisório não avisa", ({}, {}, pref("2026-04-10")), []),
        ("o dia de \"conferirEm\" chegou", (gov("2026-12-20", conferirEm=hoje), {}, {}), ["governador (AL): Fulana: era para conferir de novo em 29/12/2026"]),
        ("\"conferirEm\" de amanhã ainda não avisa", (gov("2026-12-20", conferirEm="2026-12-30"), {}, {}), []),
        ("conferido no próprio dia de \"conferirEm\": não avisa mais", (gov(hoje, conferirEm=hoje), {}, {}), []),
        ("arquivo inteiro parado há mais de 60 dias, mesmo sem ninguém provisório", (gov("2026-10-14"), mini("2026-10-14"), {}), ["governadores.json: conferido há 76 dias", "ministros.json: conferido há 76 dias"]),
    ]
    for nome, dados, esperado in casos:
        r = cm.avisos(*dados, hoje)
        ok(nome, len(r) == len(esperado) and all(x.startswith(e) for x, e in zip(r, esperado)), r)
    r = cm.avisos(gov("2027-01-05", conferir=True), mini("2027-01-05"), {}, "2027-01-06")
    ok("mandato que acabou: um aviso por arquivo", len(r) == 2 and all("mandato que já acabou" in x for x in r), r)

    os.environ["GITHUB_ACTIONS"] = "true"
    cm.ler_json = lambda p: (_ for _ in ()).throw(ValueError("defeito"))
    saida = io.StringIO()
    with contextlib.redirect_stdout(saida):
        cm.main()
    ok("arquivo com defeito vira aviso no Actions, sem erro", "::warning title=Pesquisa à mão::" in saida.getvalue() and "defeito" in saida.getvalue())

    print(f"\n{sum(RES)}/{len(RES)} certos")
    sys.exit(0 if all(RES) else 1)


if __name__ == "__main__":
    main()
