"""O robô da Câmara dos Deputados sem rede (scripts/camara.py): a cota parlamentar e a virada do ano.

Sem internet. Arquivos de mentira numa pasta temporária do cache (os dados de verdade não são tocados):
1. arquivo com o sinal trocado (desde 22/12/2026): a despesa reembolsada conta positiva; o estorno de passagem, negativo;
2. arquivo no formato de antes (sinal certo) dá o mesmo resultado;
3. o arquivo muda e os totais despencam: ficam os gastos já publicados;
4. o arquivo não bate com a consulta do portal: ficam os gastos já publicados;
5. janeiro: o arquivo do ano novo ainda não existe (404) e a leitura segue, mostrando o ano anterior; se o site já tinha
   dados desse ano, ou se a falha não é 404, a leitura para (e nada é regravado).
Uso: python testes/camara_robo.py"""
import contextlib
import io
import json
import shutil
import sys
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "scripts"))
sys.stdout.reconfigure(encoding="utf-8")
import camara as C  # noqa: E402

RES = []
T = RAIZ / ".cache" / "camara-teste"
CAMPOS = ["ideCadastro", "nuDeputadoId", "txtDescricao", "vlrDocumento", "vlrLiquido", "numMes", "numAno"]
IDS = {str(i) for i in range(1, 31)}


def ok(nome, cond, extra=""):
    RES.append(bool(cond))
    print(("✅ " if cond else "❌ ") + nome + (f"  ({extra})" if extra else ""))


def arquivo(ano, sinal=1, fator=1.0):
    """30 deputados: gráfica 1.000 (reembolso), passagem 300 e o estorno de uma passagem de 100."""
    linhas = [";".join(CAMPOS)]
    for i in sorted(IDS):
        for desc, doc, liq in (("DIVULGAÇÃO DA ATIVIDADE PARLAMENTAR.", 1000 * fator, sinal * 1000 * fator),
                               ("PASSAGEM AÉREA - SIGEPA", 300 * fator, 300 * fator),
                               ("PASSAGEM AÉREA - SIGEPA", -100 * fator, -100 * fator)):
            linhas.append(";".join(map(str, (i, "9" + i, desc, doc, liq, 3, ano))))
    p = T / f"cota-{ano}.zip"
    with zipfile.ZipFile(p, "w") as z:
        z.writestr("Ano.csv", "\ufeff" + "\n".join(linhas))
    return p


def com(arquivos, portal=lambda nu, ano: 1200.0):
    C.cota_zip = arquivos.get
    C.total_no_portal = portal
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        cota = C.ler_cota_csv(IDS)
        g = C.gastos_dos_deputados(IDS, cota)
    return g, buf.getvalue()


def main():
    shutil.rmtree(T, ignore_errors=True)
    (T / "pessoas").mkdir(parents=True)
    (T / "dados" / "votacoes").mkdir(parents=True)
    C.PESSOAS, C.DADOS = T / "pessoas", T / "dados"
    C.ANO, C.ANO_VOT, C.HOJE, C.INICIO_LEG = 2026, 2025, "2026-12-29", "2025-02-01"
    baixar_cota, baixar_lote = C.cota_zip, C.baixar_lote

    # 1 e 2
    trocado, _ = com({2025: arquivo(2025, -1), 2026: arquivo(2026, -1)})
    certo, _ = com({2025: arquivo(2025), 2026: arquivo(2026)})
    ok("sinal trocado: total do ano e do mandato positivos", (trocado["7"]["total"], trocado["7"]["mandatoTotal"]) == (1200.0, 2400.0),
       str(trocado["7"]["total"]))
    ok("sinal certo (formato de antes): mesmo resultado", trocado == certo)

    # 3 e 4: já publicado
    for i in IDS:
        (T / "pessoas" / f"dep-{i}.json").write_text(json.dumps({"gastos": certo[i]}), encoding="utf-8")
    g, log = com({2025: arquivo(2025), 2026: arquivo(2026, fator=0.1)}, portal=lambda nu, ano: 120.0)
    ok("totais despencaram: ficam os gastos salvos", g == certo and "AVISO" in log)
    g, log = com({2025: arquivo(2025), 2026: arquivo(2026, fator=2)})
    ok("arquivo diferente do portal: ficam os gastos salvos", g == certo and "AVISO" in log)
    g, _ = com({2025: arquivo(2025), 2026: arquivo(2026, fator=2)}, portal=lambda nu, ano: None)
    ok("portal fora do ar: vale o arquivo", g["7"]["total"] == 2400.0)

    # 5: virada do ano
    C.ANO, C.HOJE = 2027, "2027-01-02"
    g, _ = com({2025: arquivo(2025), 2026: arquivo(2026)})
    ok("janeiro sem despesas do ano novo: mostra o ano anterior", (g["7"]["ano"], g["7"]["total"]) == (2026, 1200.0))

    def falha(codigo):
        def f(url, nome, **k):
            raise RuntimeError(f"Falha ao baixar {url}: HTTP Error {codigo}")
        return f

    def para(func, *a):
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                return func(*a)
        except RuntimeError:
            return "parou"
    C.cota_zip, C.baixar_lote = baixar_cota, falha("404: Not Found")
    ok("arquivo do ano novo ainda não existe: segue sem ele",
       [para(C.lote, "proposicoes", 2027), para(C.lote_vot, "votacoes", 2027), para(C.cota_zip, 2027)] == [None] * 3)
    ok("arquivo de ano anterior sumiu: a leitura para", para(C.lote, "proposicoes", 2026) == "parou")
    C.baixar_lote = falha("500: Internal Server Error")
    ok("falha que não é 404: a leitura para", para(C.lote, "proposicoes", 2027) == "parou")
    C.baixar_lote = falha("404: Not Found")
    (T / "dados" / "votacoes" / "camara.json").write_text('{"votacoes":{"1-1":{"data":"2027-02-03"}}}', encoding="utf-8")
    ok("o site já tem dados do ano novo: a leitura para", para(C.lote_vot, "votacoes", 2027) == "parou")
    C.baixar_lote = baixar_lote

    shutil.rmtree(T, ignore_errors=True)
    print(f"\n{sum(RES)}/{len(RES)} passaram")
    sys.exit(0 if all(RES) else 1)


main()
