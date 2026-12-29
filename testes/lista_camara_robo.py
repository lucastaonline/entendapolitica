"""A lista de vereadores quando a de hoje não passa na conferência, sem rede (scripts/camaras/_sapl.py e scripts/montar.py).

Na troca de um vereador, o sistema da Câmara costuma ter um nome a mais por uns dias. O site tem de ficar com a última lista
que passou, com a data dela, e não voltar para a lista da eleição. Os dados de verdade não são tocados.
Uso: python testes/lista_camara_robo.py"""
import contextlib
import io
import json
import shutil
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "scripts"))
sys.stdout.reconfigure(encoding="utf-8")
import comum  # noqa: E402
import montar  # noqa: E402
import regional  # noqa: E402
from camaras import _base as B, _sapl  # noqa: E402

RES = []
T = RAIZ / ".cache" / "lista-camara-teste"
IBGE = "9999999"


def ok(nome, cond, extra=""):
    RES.append(bool(cond))
    print(("✅ " if cond else "❌ ") + nome + (f"  ({extra})" if extra else ""))


class Tse:
    """3 vagas; Ana, Bia e Caio eleitos; Davi suplente."""
    vagas, sem_ligacao = 3, []

    def __init__(self, *a, **k):
        pass

    def ids_eleitos(self):
        return {"ver-Ana", "ver-Bia", "ver-Caio"}


class Camara(_sapl.Sapl):
    def __init__(self, nomes, saiu):
        self.ibge, self.uf, self.base = IBGE, "SP", "https://sapl.exemplo"
        self.casa, self.casa_en, self.sigla, self.site = "Câmara de Teste", "Test Council", "CT", "https://exemplo"
        self.pasta, self.n_req, self.tse_manual = T / "cache", 0, {}
        self.faixa_vagas, self.sem_lista_se_falhar, self.com_prefeito, self.notas_casa = None, True, False, []
        self.nomes, self.saiu = nomes, saiu

    def membros(self, e):
        todos = {i: {"id": i, "nome": n, "ativo": n in self.nomes, "mandato_hoje": None if n in self.saiu else {"data_inicio_mandato": "2026-03-01"},
                     "mandatos": [{"data_inicio_mandato": "2026-03-01", "data_fim_mandato": self.saiu.get(n)}]}
                 for i, n in enumerate(("Ana", "Bia", "Caio", "Davi"), 1)}
        return ([v for v in todos.values() if v["ativo"]],
                {"id": 1, "data_inicio": "2025-01-01", "data_fim": "2028-12-31"}, todos)

    def fichas(self, pessoas, tse):
        por = {v["id"]: ({"id": f"ver-{v['nome']}", "nome": v["nome"], "url": "u", "_cand": {"sq": 1}}, {}, v) for v in pessoas}
        return [x[0] for x in por.values()], por

    def estado(self):
        return {"ultima": {}, "autoria": {}, "verif": {}}

    def autores(self, e, mats):
        return {}, {}

    def catalogo_votacoes(self, *a):
        return {}, {}

    def tipos_votacao(self, *a):
        return set()

    def notas_votacoes(self, *a, **k):
        return []


for nome, volta in (("identificar", None), ("tipos", {}), ("tipos_veto", set()), ("status_tramitacao", {}), ("atualizar_materias", {}),
                    ("guardar_estado", None), ("autorias", None), ("tramitacoes", None), ("atualizar_normas", None),
                    ("vetos_iniciais", None), ("normas", {}), ("votacoes", None), ("limpar_paginas", None)):
    setattr(Camara, nome, lambda self, *a, _v=volta, **k: _v)


def le(dia, *nomes, saiu=None):
    """Uma rodada do robô no dia `dia`, com esses nomes ativos no sistema da Câmara; devolve o arquivo publicado."""
    for m in MODULOS:
        m.hoje = lambda: dia
    with contextlib.redirect_stdout(io.StringIO()):
        Camara(nomes, saiu or {}).coletar()
    return json.loads((T / "dados" / "camaras" / f"{IBGE}.json").read_text("utf8"))


def nomes(k):
    return [m["nome"] for m in k["membros"]]


MODULOS = [comum, regional, B, _sapl]
for m in MODULOS + [montar]:
    for const, v in (("DADOS", T / "dados"), ("CAMARAS", T / "dados" / "camaras"), ("PESSOAS", T / "dados" / "pessoas"), ("EXTRAS_CIDADES", T / "dados" / "camaras" / "extras")):
        if hasattr(m, const):
            setattr(m, const, v)
B.Tse = Tse

try:
    shutil.rmtree(T, ignore_errors=True)
    for p in ("dados/pessoas", "dados/camaras/extras", "cache/http"):
        (T / p).mkdir(parents=True)
    k = le("2026-11-01", "Ana", "Bia", "Caio", "Davi")
    ok("sem lista conferida antes, um nome a mais deixa a página com a lista do TSE", k["membros"] == [] and not k["cobertura"]["lista"])
    k = le("2026-11-02", "Ana", "Bia", "Davi")
    ok("a lista que passa é publicada, sem data de lista antiga", nomes(k) == ["Ana", "Bia", "Davi"] and "listaDe" not in k)
    k = le("2026-12-03", "Ana", "Bia", "Caio", "Davi")
    ok("um nome a mais: fica a última lista que passou, com a data dela",
       nomes(k) == ["Ana", "Bia", "Davi"] and k.get("listaDe") == "2026-11-02" and k["cobertura"]["lista"], k.get("listaDe"))
    ok("a fonte também é a daquele dia", k["fonte"]["data"] == "2026-11-02", k["fonte"]["data"])
    x = json.loads((T / "dados/camaras/extras" / f"{IBGE}.json").read_text("utf8"))["pessoas"]
    ok("os dados a mais são de quem está na lista publicada", sorted(x) == ["ver-Ana", "ver-Bia", "ver-Davi"], sorted(x))
    ok("quem segue ativo fica com o mandato, sem aviso de fim", x["ver-Ana"]["mandato"]["inicio"] == "2026-03-01" and not x["ver-Ana"]["mandato"]["obs"])
    # Davi sai (mandato registrado até 9/12) e ninguém entra: 2 ativos para 3 vagas
    k = le("2026-12-15", "Ana", "Bia", saiu={"Davi": "2026-12-09"})
    x = json.loads((T / "dados/camaras/extras" / f"{IBGE}.json").read_text("utf8"))["pessoas"]
    md = x["ver-Davi"].get("mandato") or {}
    ok("quem saiu depois da lista guardada mostra a data em que o mandato acabou",
       nomes(k) == ["Ana", "Bia", "Davi"] and md.get("fim") == "2026-12-09" and md.get("obs") and md.get("obs_en"), md)
    k = le("2026-12-20", "Ana", "Bia", "Caio", "Davi")
    ok("na rodada seguinte a data continua a da lista", k.get("listaDe") == "2026-11-02", k.get("listaDe"))
    ok("a lista guardada não vale para a legislatura seguinte", montar._lista_velha(k, "2026-12-01") and not montar._lista_velha(k, "2025-01-01"))
    k = le("2026-12-21", "Bia", "Caio", "Davi")
    ok("quando a lista volta a passar, entra a nova e a data some", nomes(k) == ["Bia", "Caio", "Davi"] and "listaDe" not in k)
finally:
    shutil.rmtree(T, ignore_errors=True)

print(f"{sum(RES)} de {len(RES)}")
sys.exit(0 if all(RES) else 1)
