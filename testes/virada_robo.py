"""A virada do ano nos robôs do Senado, da Presidência e das Assembleias, e páginas e pedidos que mudaram na fonte, sem rede
(scripts/senado.py, scripts/executivo.py, scripts/assembleias/ e comum.por_partes).

Em janeiro, os arquivos do ano novo podem não existir ainda (404). Isso não pode parar a leitura: em 5 de janeiro a página
do Brasil continuaria com o mandato que acabou. Mas, se o site já tem dados desse ano, ou se a falha não é 404, a leitura
tem de parar, para o que está publicado ficar como está. Os dados de verdade não são tocados.
Uso: python testes/virada_robo.py"""
import contextlib
import io
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "scripts"))
sys.stdout.reconfigure(encoding="utf-8")
import comum  # noqa: E402
import executivo as E  # noqa: E402
import senado as S  # noqa: E402
from assembleias import _ne_sapl, _sse_comum as SSE, df, sc  # noqa: E402
from camaras import _sapl  # noqa: E402

RES = []
T = RAIZ / ".cache" / "virada-teste"
E404 = "Falha ao baixar x: HTTP Error 404: Not Found"


def ok(nome, cond, extra=""):
    RES.append(bool(cond))
    print(("✅ " if cond else "❌ ") + nome + (f"  ({extra})" if extra else ""))


def para(f):
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            f()
        return False
    except RuntimeError:
        return True


def quieto(f):
    with contextlib.redirect_stdout(io.StringIO()):
        return f()


def guarda(nome, dados):
    (T / f"{nome}.json").write_text(json.dumps(dados), encoding="utf-8")


def senado():
    def api(url, cache, *a, erro=E404, **k):
        ano = int(url[-4:])
        if ano == 2027:
            raise RuntimeError(erro)
        return [{"codSenador": 7, "valorReembolsado": 10.0, "ano": ano, "mes": m, "tipoDespesa": "Aluguel."} for m in (1, 3, 12)]

    S.api, S.PESSOAS, S.INICIO_LEG = api, T, "2023-02-01"
    S.hoje = lambda: "2027-01-01"
    guarda("sen-7", {"gastos": {"ano": 2026, "total": 30.0}})
    por, meta = quieto(S.ceaps)
    ok("Senado: 1º de janeiro sem as despesas de 2027: a leitura segue e mostra 2026",
       meta == {"ano": 2026, "ultimoMes": 12} and por["7"]["ano"] == 30.0)
    ok("Senado: o total do mandato não muda (sem janeiro de 2023)", por["7"]["mandato"] == 110.0, por["7"]["mandato"])
    guarda("sen-7", {"gastos": {"ano": 2027, "total": 5.0}})
    ok("Senado: se 2027 já tinha despesa publicada, o 404 é falha e a leitura para", para(S.ceaps))
    guarda("sen-7", {"gastos": {"ano": 2026, "total": 30.0}})
    S.api = lambda *a, **k: api(*a, erro="Falha ao baixar x: timed out", **k)
    ok("Senado: outra falha também para a leitura", para(S.ceaps))
    S.api, S.INICIO_LEG = api, "2027-02-01"
    S.hoje = lambda: "2027-02-01"
    por, meta = quieto(S.ceaps)
    ok("Senado: no 1º dia do mandato novo, nada do mandato anterior entra na conta",
       meta["ano"] == 2027 and not por, meta)


def saida_do_senado():
    guarda("sen-1", {"mandato": {"situacao": "Em exercício", "obs": None, "fim": "2031-01-31"}, "atualizado": "2027-01-30"})
    guarda("sen-2", {"mandato": {"situacao": "Em exercício", "obs": "Suplente em exercício no lugar de X."}, "votacoes": {"votos": [[1, "Sim"]]},
                     "atualizado": "2027-01-31"})
    (T / "sen-7.json").unlink()
    fora = S.marcar_fora({"sen-1"})
    p = json.loads((T / "sen-2.json").read_text(encoding="utf-8"))
    ok("Senado: quem saiu deixa de aparecer como em exercício, e as votações ficam", fora == ["sen-2"] and p["votacoes"]["votos"]
       and p["mandato"]["obs"] == "Não está em exercício no Senado. Os dados desta página vão até 31/01/2027.", p["mandato"])
    ok("Senado: quem está na lista não muda, e a segunda vez não faz nada", S.marcar_fora({"sen-1"}) == []
       and json.loads((T / "sen-1.json").read_text(encoding="utf-8"))["mandato"]["obs"] is None)


def executivo():
    erro = {"txt": E404}

    def baixar_arquivo(url, nome, **k):
        if "2027" in nome:
            raise RuntimeError(erro["txt"])
        p = T / Path(nome).name
        p.write_text({"proposicoesAutores": "idProposicao;codTipoAutor\n1;30000\n",
                      "proposicoes": "id;siglaTipo;dataApresentacao\n1;MPV;2026-05-01T10:00\n",
                      "proposicoesTemas": "uriProposicao;tema\nx/1;Saúde\n"}[Path(nome).name.split("-")[0]], encoding="utf-8")
        return p

    def api(caminho, cache, *a):
        if "vetos/2027" in caminho:
            raise RuntimeError(erro["txt"])
        return {}

    E.baixar_arquivo, E.senado, E.PESSOAS = baixar_arquivo, api, T
    guarda("pres-x", {"propostas": {"lista": [{"data": "2026-05-01"}]}, "executivo": {"periodo": {"ultimoVeto": "2026-12-20"}}})
    E.hoje, E.INICIO = (lambda: "2027-01-01"), "2026-01-01"
    ok("Presidência: 1º de janeiro sem os arquivos de 2027: as propostas de antes continuam",
       list(quieto(E.propostas_do_executivo)[0]) == ["1"])
    E.hoje, E.INICIO = (lambda: "2027-01-05"), "2027-01-05"
    ok("Presidência: 5 de janeiro sem os arquivos: o mandato novo começa com zero propostas",
       quieto(E.propostas_do_executivo)[0] == {} and quieto(E.leis_e_vetos)["vetos"] == 0)
    guarda("pres-x", {"propostas": {"lista": [{"data": "2027-01-03"}]}})
    ok("Presidência: se já havia proposta de 2027 publicada, o 404 é falha e a leitura para", para(E.propostas_do_executivo))
    guarda("pres-x", {"executivo": {"periodo": {"ultimoVeto": "2027-01-04"}}})
    ok("Presidência: o mesmo para os vetos", para(E.leis_e_vetos))
    guarda("pres-x", {})
    erro["txt"] = "Falha ao baixar x: HTTP Error 503"
    ok("Presidência: outra falha também para a leitura", para(E.propostas_do_executivo))


def casas():
    class Rede:
        def __init__(self, erro=E404):
            self.erro = erro

        def bruto(self, url, *a, **k):
            if url.endswith("2027"):
                raise RuntimeError(self.erro)
            return "Conta;Valor;Data de Referência;Verba;Descrição\nFulana;10,00;01/11/2026;Telefone;x\n".encode()

    SSE.hoje = sc.hoje = lambda: "2027-01-02"
    SSE.DADOS, sc.INICIO = T, "2026-01-01"
    (T / "pessoas").mkdir()
    ler = lambda erro=E404: quieto(lambda: sc._gastos(Rede(erro), lambda n: n))  # noqa: E731
    ok("Alesc: 2 de janeiro sem o arquivo de 2027: ficam os gastos de 2026", len(ler()["Fulana"]) == 1)
    guarda("pessoas/dest-SC-1", {"gastos": {"ano": 2027}})
    ok("Alesc: se já havia gasto de 2027 publicado, o 404 é falha", para(ler))
    guarda("pessoas/dest-SC-1", {})
    ok("Alesc: outra falha também para a leitura", para(lambda: ler("HTTP Error 503")))

    pag = """<section class="grid-legislatura" aria-labelledby="t"><p class="grid-legislatura__periodo">2023 - 2026</p><ul>
      <li class="grid-legislatura__item"> <a class="grid-legislatura__link" href="/fulana-de-tal?legislatura=9">
      <img class="grid-legislatura__foto" src="/documents/f.jpg?a=1&amp;b=2" alt=""> <span class="grid-legislatura__nome">Fulana de
      Tal</span></a> <span class="grid-legislatura__partido">Partido Verde (PV)</span></li></ul></section>"""
    df.INICIO = "2023-01-01"
    p = df._cartoes(pag)
    ok("CLDF: a página nova da legislatura: nome, partido, endereço e foto", len(p) == 1 and p[0]["nome"] == "Fulana de Tal"
       and p[0]["partido"] == "PV" and p[0]["url"] == df.SITE + "/fulana-de-tal"
       and p[0]["foto"] == df.SITE + "/documents/f.jpg?a=1&b=2", p)
    df.INICIO = "2027-01-06"
    ok("CLDF: depois da posse, a lista da legislatura anterior não é aceita", para(lambda: df._cartoes(pag)))


def sapl():
    pedidos = []

    def ler(ids):
        pedidos.append(ids)
        if apagados & set(ids):
            raise RuntimeError("Falha ao baixar x: HTTP Error 400: Bad Request")
        return [{"materia": i} for i in ids]

    apagados = {7}
    r = quieto(lambda: comum.por_partes(ler, list(range(100))))
    ok("SAPL: uma proposta apagada na fonte não derruba as outras 99 do pedido",
       [x["materia"] for x in r] == [i for i in range(100) if i != 7] and len(pedidos) < 20, len(pedidos))
    apagados = set(range(100))
    ok("SAPL: se o servidor recusa tudo, é falha", para(lambda: comum.por_partes(ler, list(range(100)))))
    apagados = {7}
    casa = object.__new__(_ne_sapl.SaplAssembleia)
    casa.todos = lambda url: ler([int(i) for i in url.split("=")[1].split(",")])
    ok("SAPL: a leitura em lotes das Assembleias usa essa divisão", len(quieto(lambda: casa.em_lotes("/x/", range(10)))) == 9)


def legislatura_nova():
    """Depois da posse de 1º/2/2027, a lista das Assembleias do Nordeste é ligada aos candidatos de 2026, não aos de 2022."""
    prog = ("import sys; sys.path.insert(0, 'scripts'); import regional; from assembleias import _ne_comum as N; "
            "regional.candidatos_tse = lambda ano, *a: [{'sq': str(ano), 'sit': 'ELEITO POR QP', 'nome': 'ANA SOUZA LIMA', "
            "'urna': 'ANA LIMA', 'partido': 'PT', 'ue': 'CE'}]; "
            "print(N.casar_membros('CE', [{'chave': '1', 'nome': 'Ana Lima', 'nomeCivil': 'Ana Souza Lima', 'partido': 'PT'}], "
            "{'1': '2022'})[0]['1']['sq'])")
    for dia, ano in (("2027-01-31", "2022"), ("2027-02-01", "2026")):
        r = subprocess.run([sys.executable, "-c", prog], cwd=RAIZ, env=dict(os.environ, SITE_HOJE=dia), capture_output=True, text=True)
        ok(f"Assembleias do Nordeste em {dia}: candidatos de {ano}", r.stdout.strip() == ano, (r.stdout + r.stderr)[-200:].strip())


def mandato_prorrogado():
    """O suplente cujo mandato foi prorrogado na fonte (Léo Alencar, Porto Velho) não pode sumir por causa da lista guardada."""
    def casa(guardado, fonte_):
        c, pedidos = object.__new__(_sapl.Sapl), []

        def todos(caminho, params=None, cache=None, idade_h=20, **k):
            if caminho.endswith("/parlamentares/"):
                return [{"id": i, "ativo": True, "partido": "X", "titular": "Sim"} for i in (1, 2)]
            pedidos.append(idade_h)
            fim = fonte_ if idade_h == 0 else guardado
            return [{"parlamentar": 1, "data_inicio_mandato": "2000-01-01", "data_fim_mandato": "9999-12-31"},
                    {"parlamentar": 2, "data_inicio_mandato": "2000-01-01", "data_fim_mandato": fim}]
        c.todos, c.legislatura_atual, c.incluir, c.excluir = todos, lambda: {"id": 7}, set(), {}
        return [v["id"] for v in c.membros({"ativos": [1, 2]})[0]], pedidos

    ok("Câmara: mandato vencido só na lista guardada é lido de novo e a pessoa fica", casa("2000-02-01", "9999-12-31")[0] == [1, 2])
    ok("Câmara: mandato que venceu de verdade na fonte tira a pessoa", casa("2000-02-01", "2000-02-01")[0] == [1])
    ok("Câmara: sem mandato vencido, a lista guardada basta", len(casa("9999-12-31", "9999-12-31")[1]) == 1)


def main():
    shutil.rmtree(T, ignore_errors=True)
    T.mkdir(parents=True)
    try:
        senado()
        saida_do_senado()
        executivo()
        casas()
        sapl()
        mandato_prorrogado()
        legislatura_nova()
    finally:
        shutil.rmtree(T, ignore_errors=True)
    print(f"\n{sum(RES)} de {len(RES)} ok")
    sys.exit(0 if all(RES) else 1)


if __name__ == "__main__":
    main()
