"""Testes sem rede: o link do Diário Oficial de cada prefeitura (scripts/municipios/mapear.py).

A página do Diário da cidade costuma citar outros endereços do fornecedor (a página inicial dele no rodapé, a folha de
pagamento, a nota fiscal, o painel). Em novembro de 2026, quatro cidades de Minas trocaram o Diário em que publicam por
"portalfacil.com.br". Rodar: python testes/mapa_diario.py
"""
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "scripts" / "municipios"))
sys.path.insert(0, str(RAIZ / "scripts"))
sys.stdout.reconfigure(encoding="utf-8")
import mapear as M  # noqa: E402

erros, n_conf = [], 0


def confere(cond, msg):
    global n_conf
    n_conf += 1
    if not cond:
        erros.append(msg)


PROPRIA = "https://www.cidade.mg.gov.br/diario-oficial"
B = {"ibge": "3199999", "nome": "Cidade", "uf": "MG"}
SIGPUB = {"assoc": "amm-mg", "entidade": "1", "nome": "Diário Oficial dos Municípios", "url": "https://www.diariomunicipal.com.br/amm-mg/"}


def escolhe(plataforma, listas=()):
    pref = {"diarioLink": PROPRIA, "diarioTexto": "Diário Oficial", "diarioPagina": {"plataforma": plataforma}}
    return M._escolher_diario(B, pref, {B["ibge"]: list(listas)}, {}) or {}


M.F.atividade_cache = lambda *a: {"materias6m": 9}
for ruim in ("https://portalfacil.com.br", "http://www.portalfacil.com.br/", "https://minhafolha.betha.cloud/",
             "https://protocolo.betha.cloud/", "https://nfse-mg-cidade.portalfacil.com.br/",
             "https://painel.siganet.net.br"):
    confere(escolhe(ruim).get("url") == PROPRIA, f"{ruim}: devia ficar a página da própria cidade ({escolhe(ruim)})")
    confere(escolhe(ruim, [SIGPUB]).get("url") == SIGPUB["url"], f"{ruim}: a cidade publica no Diário da associação")
boa = "https://cidade.portalfacil.com.br/diario-oficial"
confere(escolhe(boa).get("url") == boa, "o endereço da cidade no fornecedor continua valendo")

velho = {"prefeitura": {"site": "https://www.cidade.mg.gov.br/", "conferido": M.hoje(),
                        "diarioOficial": {"nome": "x", "url": "https://portalfacil.com.br"}}}
novo = {"prefeitura": {"site": "https://www.cidade.mg.gov.br/", "conferido": M.hoje(), "diarioOficial": None}}
confere(M.manter_publicado(novo, velho, B)["prefeitura"].get("diarioOficial") is None,
        "um link errado já publicado não pode ser mantido")
for certo in (PROPRIA, "https://sistema.cidade.mg.gov.br:8282/sys523/publico/diario.xhtml"):
    velho["prefeitura"]["diarioOficial"]["url"] = certo
    novo["prefeitura"] = {"site": "https://www.cidade.mg.gov.br/", "conferido": M.hoje(), "diarioOficial": None}
    confere((M.manter_publicado(novo, velho, B)["prefeitura"].get("diarioOficial") or {}).get("url") == certo,
            f"{certo}: um link certo já publicado continua")
confere(M.iri("http://") is None, "endereço vazio não é publicado")

for e in erros:
    print("ERRO:", e)
print(f"{n_conf - len(erros)} de {n_conf} conferências certas")
sys.exit(1 if erros else 0)
