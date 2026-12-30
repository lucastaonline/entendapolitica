"""Votações da Câmara em que a descrição oficial traz outro número (scripts/camara.py, proposta_na_votacao), sem rede.

A API é de mentira e os arquivos ficam numa pasta temporária do cache (os dados de verdade não são tocados):
1. foi votada outra proposta, que tramita junto ("votada"), e é a mesma proposta com o número de antes ("numeroNaVotacao");
2. descrições com mais de uma proposta, leis, pedidos, lei de conversão e o ano digitado errado: nada é dito sem certeza;
3. a API falha ou responde outra coisa: nada é inventado, o já publicado fica e a leitura das votações segue;
4. a resposta da API vale 20 h;
5. os campos chegam ao arquivo da votação e ao catálogo só nas votações em que existem.
Uso: python testes/votada_robo.py"""
import contextlib
import io
import json
import os
import shutil
import sys
import time
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "scripts"))
sys.stdout.reconfigure(encoding="utf-8")
import camara as C  # noqa: E402
import comum  # noqa: E402
import votacoes as V  # noqa: E402

RES = []
T = RAIZ / ".cache" / "votada-teste"
PEDIDOS = []
API = {   # (tipo, número, ano) -> propostas; id -> ficha
    ("PEC", 45, 2019): [{"id": 2403910, "siglaTipo": "PEC", "numero": 45, "ano": 2019, "ementa": "Altera o  Sistema Tributário.",
                         "dataApresentacao": "2023-11-14T18:31"},     # a volta do Senado: outra ficha, mesmo número
                        {"id": 2196833, "siglaTipo": "PEC", "numero": 45, "ano": 2019, "ementa": "Texto de 2019.",
                         "dataApresentacao": "2019-04-03T21:31"}],
    ("PL", 70, 2023): [{"id": 77, "siglaTipo": "PL", "numero": 70, "ano": 2023, "ementa": "A mesma.", "dataApresentacao": "2023-02-02T10:00"}],
    "2162116": {"dataApresentacao": "2017-11-09T17:14"}, "88": {"dataApresentacao": "2023-02-01T10:00"},
}
PEC45 = "Aprovada, em primeiro turno, a Proposta de Emenda à Constituição nº 45, de 2019, ressalvados os destaques. Sim: 382; Não: 118; Total: 500."
PEC383 = "Aprovada, em segundo turno, a Proposta de Emenda à Constituição n° 383, de 2017. Sim: 400; Não: 13; Total: 413."


def ok(nome, cond, extra=""):
    RES.append(bool(cond))
    print(("✅ " if cond else "❌ ") + nome + (f"  ({extra})" if extra and not cond else ""))


def resposta(url):
    if "?" not in url:
        return {"dados": API[url.rsplit("/", 1)[-1]]}
    q = dict(x.split("=") for x in url.split("?")[1].split("&"))
    return {"dados": API.get((q["siglaTipo"], int(q["numero"]), int(q["ano"])), [])}


def rede(corpo=None, erro=None):
    """Troca comum.baixar por uma versão sem rede, com a mesma regra de cache."""
    def baixar(url, destino=None, max_idade_h=20, **k):
        if destino.exists() and (max_idade_h is None or time.time() - destino.stat().st_mtime < max_idade_h * 3600):
            return destino.read_bytes()
        PEDIDOS.append(url)
        if erro:
            raise RuntimeError(erro)
        dado = corpo if corpo is not None else json.dumps(resposta(url)).encode()
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_bytes(dado)
        return dado
    comum.baixar = baixar
    shutil.rmtree(T / "cache", ignore_errors=True)
    PEDIDOS.clear()


def ve(vid, pid, sigla, descricao, data="2026-03-01"):
    with contextlib.redirect_stdout(io.StringIO()):
        return C.proposta_na_votacao(vid, pid, sigla, descricao, data)


def publica(vid, pid, **campos):
    p = T / "dados" / "votacoes" / "camara" / f"{vid}.json"
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps({"proposta": {"propostaId": f"camara:{pid}", **campos}}), encoding="utf-8")


def main():
    shutil.rmtree(T, ignore_errors=True)
    comum.CACHE, C.DADOS, C.PAUSA = T / "cache", T / "dados", 0

    # 1
    rede()
    votada = {"sigla": "PEC 45/2019", "ementa": "Altera o Sistema Tributário.",
              "url": "https://www.camara.leg.br/propostas-legislativas/2403910"}
    r = ve("259094-136", "259094", "PEC 293/2004", PEC45)
    ok("outra proposta votada", r == {"votada": votada}, r)
    r = [ve("9-9", "259094", "PEC 293/2004", PEC45, d).get("votada", {}).get("url", "")[-7:] for d in ("2023-07-06", "2019-01-01")]
    ok("duas fichas com o número: a que existia no dia da votação", r == ["2196833", ""], r)
    r = ve("2162116-178", "2162116", "PEC 7/2026", PEC383)
    ok("mesma proposta, número de antes", r == {"numeroNaVotacao": "PEC 383/2017"}, r)
    r = ve("9-1", "77", "PL 900/2025", "Aprovado o Projeto de Lei nº 70, de 2023.")
    ok("o número é da própria proposta: nada a dizer", r == {}, r)
    r = [ve("88-1", "88", s, "Aprovado o Projeto de Lei nº 334, de 2023.") for s in ("PL 1016/2023", "PL 5/2022", "PLP 9/2025")]
    ok("número que não existe e que a proposta não pode ter tido: nada a dizer", r == [{}] * 3, r)
    r = ve("88-1", "88", "PL 9/2025", "Aprovado o Projeto de Lei nº 334, de 2015.")
    ok("proposta apresentada em outro ano: não é o número de antes", r == {}, r)

    # 2
    PEDIDOS.clear()
    r = ve("2312373-140", "2312373", "PL 4416/2021", "Rejeitada a Emenda do Senado Federal ao Projeto de Lei nº 4.416, de 2023.")
    ok("mesmo número com outro ano: fica como está, sem perguntar à API", r == {} and not PEDIDOS, r)
    for desc, certo in (
            ("Aprovado o Substitutivo ao Projeto de Lei nº 5.228, de 2019, apensado ao Projeto de Lei nº 5.496, de 2013.", ("PL", 5228, 2019)),
            ("Aprovado o Substitutivo do Senado Federal ao Projeto de Lei nº 6.385-C, de 2016, ressalvados os destaques.", ("PL", 6385, 2016)),
            ("Aprovado o Projeto de Decreto Legislativo nº 50, de 2026, adotado pelo relator.", ("PDL", 50, 2026)),
            ("Aprovada a Medida Provisória nº 1.154 de 2023, na forma do Projeto de Lei de Conversão nº 12, de 2023.", ("MPV", 1154, 2023)),
            ("Aprovado o Projeto de Lei nº 10, de 2023, que altera a Lei nº 9.394, de 1996.", ("PL", 10, 2023)),
            ("Aprovado o Projeto de Lei nº 10, de 2023, e o Projeto de Lei nº 11, de 2023.", None),
            ("Aprovados os Projetos de Lei nºs 10 e 11, de 2023, apensados ao Projeto de Lei nº 12, de 2022.", None),
            ("Aprovado o Projeto de Lei de Conversão nº 6, de 2023.", None),
            ("Rejeitada a Emenda nº 3 ao art. 5º da Lei nº 9.394, de 1996.", None),
            ("Aprovado o Requerimento nº 4.314/2023, que solicita a quebra de interstício para o segundo turno da PEC 45, de 2019.", None),
            ("Aprovada a Redação Final assinada pelo Relator, Dep. Zé Vitor (PL-MG).", None), (None, None)):
        r = V.proposta_votada(desc)
        ok(f"lê {certo or 'nada'}: {(desc or 'sem descrição')[:80]}", r == certo, r)

    # 3
    for nome, falha in (("sem rede", {"erro": "HTTP Error 503"}), ("resposta que não é JSON", {"corpo": b"<html>"}),
                        ("JSON sem os dados", {"corpo": b'{"status":500}'}), ("dados nulos", {"corpo": b'{"dados":null}'})):
        rede(**falha)
        r = [ve("1-1", "259094", "PEC 293/2004", PEC45), ve("1-2", "2162116", "PEC 7/2026", PEC383)]
        ok(f"{nome}: nada é inventado", r == [{}, {}], r)
    publica("259094-136", 259094, votada=votada)
    publica("2162116-178", 2162116, numeroNaVotacao="PEC 383/2017")
    rede(erro="HTTP Error 503")
    r = [ve("259094-136", "259094", "PEC 293/2004", PEC45), ve("2162116-178", "2162116", "PEC 7/2026", PEC383)]
    ok("sem rede: fica o já publicado", r == [{"votada": votada}, {"numeroNaVotacao": "PEC 383/2017"}], r)
    r = ve("259094-136", "259094", "PEC 293/2004", PEC45.replace("nº 45", "nº 46"))
    ok("a descrição mudou de número: o publicado não vale mais", r == {}, r)

    # 4
    rede()
    velha = T / "cache" / "camara" / "api" / "numero-PEC-45-2019.json"
    velha.parent.mkdir(parents=True)
    velha.write_text('{"dados":[]}', encoding="utf-8")
    ve("1-1", "259094", "PEC 293/2004", PEC45)
    ok("resposta vazia de hoje: não pergunta de novo", not PEDIDOS, PEDIDOS)
    os.utime(velha, (time.time() - 21 * 3600,) * 2)
    r = ve("1-1", "259094", "PEC 293/2004", PEC45)
    ok("resposta vazia de ontem: pergunta e acha", r == {"votada": votada} and len(PEDIDOS) == 1, (r, PEDIDOS))

    # 5: a leitura inteira, com arquivos anuais de mentira
    shutil.rmtree(T / "dados")
    C.ANO, C.ANO_VOT, C.INICIO_LEG = 2026, 2026, "2026-01-01"
    casos = {"259094-136": ("PEC", 293, 2004, PEC45), "2162116-178": ("PEC", 7, 2026, PEC383),
             "5-1": ("PL", 5, 2026, "Aprovado o Projeto de Lei nº 5, de 2026.")}
    linhas = {
        "votacoes": [{"id": v, "siglaOrgao": "PLEN", "data": "2026-03-01", "dataHoraRegistro": "2026-03-01T20:00:00",
                      "descricao": c[3], "aprovacao": "1"} for v, c in casos.items()],
        "votacoesProposicoes": [{"idVotacao": v, "proposicao_id": v.split("-")[0], "proposicao_siglaTipo": c[0], "proposicao_numero": str(c[1]),
                                 "proposicao_ano": str(c[2]), "proposicao_titulo": "", "proposicao_ementa": "Ementa"} for v, c in casos.items()],
        "votacoesVotos": [{"idVotacao": v, "voto": "Sim", "deputado_id": "1", "deputado_nome": "Ana", "deputado_siglaPartido": "PT",
                           "deputado_siglaUf": "BA"} for v in casos],
        "votacoesOrientacoes": [],
    }
    C.lote_vot, C.ler_csv = (lambda nome, ano, idade: nome), linhas.get

    def le():
        with contextlib.redirect_stdout(io.StringIO()):
            itens, _ = C.ler_votacoes({"1"})
        V.preparar("camara", itens)
        V.DADOS = T / "dados"
        V.salvar_detalhes("camara", itens, {})
        det = {v: json.loads((T / "dados" / "votacoes" / "camara" / f"{v}.json").read_text(encoding="utf-8")) for v in casos}
        return det, C.catalogo_votacoes(itens)["votacoes"]
    rede()
    det, cat = le()
    a, b, c = (det[v] for v in casos)
    ok("arquivo da votação: votada, com a fonte, e a proposta de sempre", a["proposta"]["votada"] == votada
       and a["proposta"]["sigla"] == "PEC 293/2004" and a["fontes"][-1]["url"] == votada["url"] and len(a["fontes"]) == 3, a)
    ok("arquivo da votação: número de antes", b["proposta"].get("numeroNaVotacao") == "PEC 383/2017" and len(b["fontes"]) == 2, b)
    ok("catálogo: os mesmos campos", (cat["259094-136"].get("votada"), cat["2162116-178"].get("numeroNaVotacao")) == ("PEC 45/2019", "PEC 383/2017"))
    ok("votação comum: sem campo novo", not {"votada", "numeroNaVotacao"} & (set(c["proposta"]) | set(cat["5-1"])))
    rede(erro="HTTP Error 503")
    ok("API fora do ar na leitura seguinte: tudo igual", le() == (det, cat))

    shutil.rmtree(T, ignore_errors=True)
    print(f"\n{sum(RES)}/{len(RES)} passaram")
    sys.exit(0 if all(RES) else 1)


main()
