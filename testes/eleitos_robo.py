"""TSE x IBGE e os eleitos em 2026 sem rede (scripts/ibge.py e scripts/eleitos.py).

1. cidade que mudou de nome no IBGE (Governador Edison Lobão → Ribeirãozinho do Maranhão, nov/2026) continua casando,
   pela exceção ou pelo nome da cópia do repositório; uma cidade sem par não para as outras; muitas sem par param;
2. o arquivo do TSE sem os eleitos de um estado (Amapá, 12/11/2026) não apaga os que estavam publicados; depois da posse,
   o grupo sai normalmente.
Uso: python testes/eleitos_robo.py"""
import contextlib
import copy
import io
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "scripts"))
sys.stdout.reconfigure(encoding="utf-8")
import eleitos as E  # noqa: E402
import ibge  # noqa: E402

RES = []


def ok(nome, cond, extra=""):
    RES.append(bool(cond))
    print(("✅ " if cond else "❌ ") + nome + (f"  ({extra})" if extra else ""))


def casa(tse):
    with contextlib.redirect_stdout(io.StringIO()) as s:
        try:
            return ibge.casar_tse(tse), s.getvalue()
        except RuntimeError as e:
            return None, str(e)


# 1. TSE x IBGE
reserva = {str(m["id"]): m for m in json.loads(ibge.RESERVA.read_text(encoding="utf-8"))["municipios"]}
hoje = {"2104552": {"ibge": "2104552", "nome": "Ribeirãozinho do Maranhão", "uf": "MA"},
        "1200013": {"ibge": "1200013", "nome": "Nome Novo do Acre", "uf": "AC"},
        "1200054": {"ibge": "1200054", "nome": "Assis Brasil", "uf": "AC"}}
ibge.municipios = lambda: hoje
nome_antigo = reserva["1200013"]["nome"]
m, _ = casa({"07609": ("MA", "GOVERNADOR EDISON LOBÃO"), "01120": ("AC", "ASSIS BRASIL")})
ok("Governador Edison Lobão casa com o código do IBGE", m == {"07609": "2104552", "01120": "1200054"}, m)
m, _ = casa({"99999": ("AC", nome_antigo.upper())})
ok("outra cidade que mude de nome casa pelo nome da cópia do repositório", m == {"99999": "1200013"}, m)
m, aviso = casa({"01120": ("AC", "ASSIS BRASIL"), "88888": ("AC", "CIDADE SEM PAR")})
ok("uma cidade sem par fica de fora, com aviso, e as outras seguem", m == {"01120": "1200054"} and "CIDADE SEM PAR" in aviso)
m, erro = casa({str(i): ("AC", f"SEM PAR {i}") for i in range(ibge.MAX_SEM_PAR + 1)})
ok("muitas cidades sem par: a lista veio errada, para", m is None and "sem par" in erro)

# 2. eleitos
antes = {"uf": "AP", "nome": "Amapá", "eleicao": 2026,
         "governo": {"posse": "2027-01-06", "governador": {"id": "g"}},
         "camara": {"posse": "2027-02-01", "membros": [{"id": f"d{i}"} for i in range(8)]},
         "assembleia": {"posse": "2027-02-01", "membros": [{"id": f"e{i}"} for i in range(24)]},
         "contas": {"camara": {"novo": 8}, "assembleia": {"novo": 24}}, "tiposBem": {"1": "Casa"}}


def segura(novo, dia, velho=antes):
    E.HOJE = dia
    with contextlib.redirect_stdout(io.StringIO()):
        return E.segura_vagas(copy.deepcopy(novo), copy.deepcopy(velho), "AP")


sem = {"uf": "AP", "nome": "Amapá", "eleicao": 2026, "governo": {"posse": "2027-01-06", "governador": {"id": "g2"}}, "contas": {}}
d, g = segura(sem, "2026-11-12")
ok("estado sem deputados no arquivo: ficam os 8 e os 24 de antes", g == ["camara", "assembleia"] and len(d["camara"]["membros"]) == 8
   and len(d["assembleia"]["membros"]) == 24 and d["contas"]["camara"] == {"novo": 8} and d["tiposBem"] == {"1": "Casa"})
ok("o que veio no arquivo novo vale (governador)", d["governo"]["governador"]["id"] == "g2")
troca = copy.deepcopy(antes)
troca["camara"]["membros"][0] = {"id": "outro"}
d, g = segura(troca, "2026-11-12")
ok("troca de eleito com o mesmo número de vagas passa", not g and d["camara"]["membros"][0]["id"] == "outro")
d, g = segura(None, "2026-11-12")
ok("estado inteiro fora do arquivo: fica o publicado", d and len(d["camara"]["membros"]) == 8 and len(g) == 3)
d, g = segura({k: v for k, v in antes.items() if k != "governo"}, "2027-01-06")
ok("6/1: o governo sai do arquivo na posse", "governo" not in d and not g)
d, g = segura(None, "2027-02-01")
ok("1º/2: depois da posse nada é guardado", d is None and not g)

print(f"\n{sum(RES)}/{len(RES)} verificações")
sys.exit(0 if all(RES) else 1)
