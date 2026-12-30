"""Avisa quando a pesquisa à mão de quem está no cargo (dados/manual/governadores.json, ministros.json e prefeitos.json)
ficou velha. Nenhum robô troca essas pessoas sozinho: sem este aviso, um governador que saiu continua no site em silêncio.

Avisa em três casos:
- quem está como interino, ou com "conferir": true, há mais de DIAS_PROVISORIO dias sem ser conferido;
- quem tem "conferirEm" (o dia em que algo deve mudar: fim das férias, posse marcada) e esse dia chegou;
- o arquivo inteiro de governadores ou de ministros há mais de DIAS_ARQUIVO dias sem ser conferido, ou de um mandato que já
  acabou.
O dia da última conferência é o "conferido" da cidade ou, sem ele, o "atualizado" do arquivo.

Só avisa (no log e no resumo do GitHub Actions): não muda nenhum dado e nunca dá erro.
Uso: python scripts/conferir_manual.py"""
from __future__ import annotations

import datetime as _dt
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import mandatos  # noqa: E402
from comum import DADOS, ler_json, log  # noqa: E402

DIAS_PROVISORIO = 30
DIAS_ARQUIVO = 60


def _dias(de: str | None, ate: str) -> int | None:
    try:
        return (_dt.date.fromisoformat(ate) - _dt.date.fromisoformat(de or "")).days
    except ValueError:
        return None


def _pessoa(onde: str, p: dict, conferido: str | None, hoje: str) -> list[str]:
    quem, em = f"{onde}: {p.get('nome') or 'cargo vago'}", p.get("conferirEm")
    if em and em <= hoje and (conferido or "") < em:
        return [f"{quem}: era para conferir de novo em {mandatos.data_br(em)}"]
    if not (p.get("interino") or p.get("conferir")):
        return []
    d = _dias(conferido, hoje)
    if d is None:
        return [f"{quem}: situação provisória sem a data da última conferência"]
    return [f"{quem}: situação provisória, conferida há {d} dias"] if d > DIAS_PROVISORIO else []


def _arquivo(nome: str, atualizado: str | None, do_mandato: bool, hoje: str) -> list[str]:
    if not do_mandato:
        return [f"{nome}: é do mandato que já acabou; pesquise quem está no cargo agora"]
    d = _dias(atualizado, hoje)
    if d is None or d > DIAS_ARQUIVO:
        return [f"{nome}: " + ("sem a data da última conferência" if d is None else f"conferido há {d} dias") + "; confira todos os nomes"]
    return []


def avisos(governadores: dict, ministros: dict, prefeitos: dict, hoje: str) -> list[str]:
    out = []
    if governadores:
        atual = governadores.get("eleicao") == mandatos.vigente("governador", hoje)["eleicao"]
        out += _arquivo("governadores.json", governadores.get("atualizado"), atual, hoje)
        for uf, e in (governadores.get("estados") or {}).items() if atual else ():
            for papel in ("governador", "vice"):
                out += _pessoa(f"{papel} ({uf})", e.get(papel) or {}, governadores.get("atualizado"), hoje)
    if ministros:
        atual = ministros.get("mandatoInicio") == mandatos.vigente("presidente", hoje)["inicio"]
        out += _arquivo("ministros.json", ministros.get("atualizado"), atual, hoje)
        for m in (ministros.get("ministerios") or []) if atual else ():
            out += _pessoa(m.get("ministerio") or m.get("id"), m, ministros.get("atualizado"), hoje)
    if prefeitos.get("eleicao") == mandatos.vigente("prefeito", hoje)["eleicao"]:
        for cod, c in (prefeitos.get("cidades") or {}).items():
            for papel in ("prefeito", "vice"):
                out += _pessoa(f"{papel} de {c.get('nome')} ({c.get('uf')}, {cod})", c.get(papel) or {},
                               c.get("conferido") or prefeitos.get("atualizado"), hoje)
    return out


def main() -> None:
    try:
        man = {n: ler_json(DADOS / "manual" / f"{n}.json") or {} for n in ("governadores", "ministros", "prefeitos")}
        lista = avisos(**man, hoje=mandatos._hoje())
    except Exception as e:  # noqa: BLE001 (um arquivo com defeito vira aviso; a rodada segue)
        lista = [f"não deu para ler a pesquisa à mão ({type(e).__name__}: {e})"]
    if not lista:
        log("Pesquisa à mão (dados/manual/): em dia")
        return
    log(f"⚠️ Pesquisa à mão: {len(lista)} pontos para conferir em dados/manual/:")
    for x in lista:
        log(f"    {x}")
    if os.environ.get("GITHUB_ACTIONS") == "true":
        print("::warning title=Pesquisa à mão::Quem está no cargo precisa ser conferido de novo em dados/manual/: " +
              "; ".join(lista), flush=True)


if __name__ == "__main__":
    main()
