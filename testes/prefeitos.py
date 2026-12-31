"""Quem governa hoje as cidades cujo prefeito concorreu em 2026 (Constituição, art. 14, § 6º) e as eleições suplementares.

Confere os dados (dados/manual/prefeitos.json, as fichas das cidades e dados/eleitos/) e as páginas de Contagem, Itaguaí e
Martinópolis. Também monta, sem rede, a ficha que o robô faria sozinho para Contagem (scripts/tse.py, deixou_prefeitura: a
pessoa deixou a prefeitura e quem governa hoje não foi conferido) e confere a tela dela, em português e inglês, a 320 px.
Uso: python testes/prefeitos.py [-v]   (servidor: EP_B, como em testes/apoio.py)
A ficha automática usa os arquivos do TSE que já estão em .cache/ (outra pasta: EP_CACHE); sem eles, essa parte é pulada.
"""

import datetime
import json
import os
import re
import sys
import unicodedata
from pathlib import Path

from playwright.sync_api import sync_playwright

from apoio import B, axe
from verifica_texto import JS as TEXTO

RAIZ = Path(__file__).resolve().parent.parent
CACHE = Path(os.environ.get('EP_CACHE') or RAIZ / '.cache')
RES = []
CONTAGEM, ITAGUAI, MARTINOPOLIS = '3118601', '3302007', '3529203'
# os 28 prefeitos eleitos em 2026 que o site mostrava como prefeitos em 29/10/2026 (frente eleitos-r7): IBGE -> nome de urna
ELEITOS_2026 = {
    "1500800": "Dr. Daniel",
    "2101509": "Gleydson",
    "2206803": "Zé Fernando",
    "2309300": "Giordanna Mano",
    "2602209": "Janjão",
    "2604155": "Juliana de Chaparral",
    "2703304": "Tenorinho Malta",
    "2908200": "João de Furão",
    "3118601": "Marília",
    "3119302": "Fernando Breno",
    "3120904": "Luiz Paulo",
    "3122306": "Gleidson Azevedo",
    "3147006": "Igor Santos",
    "3148004": "Falcão",
    "3168002": "Denerval",
    "3203403": "Peter Costa",
    "3300456": "Márcio Canella",
    "3301009": "Wladimir Garotinho",
    "3302502": "Renato Cozzolino",
    "3305752": "Rodrigo Medeiros",
    "4118006": "Beto Vizzotto",
    "4203808": "Juliana Maciel",
    "4204301": "Massocco",
    "4209102": "Adriano Silva",
    "4302105": "Diogo Siqueira",
    "4317103": "Delegada Ana Tarouco",
    "5106653": "Adelcino Lopo",
    "5204854": "Graciele da Arte Trigo",
}
UF_IBGE = {
    "11": "RO",
    "12": "AC",
    "13": "AM",
    "14": "RR",
    "15": "PA",
    "16": "AP",
    "17": "TO",
    "21": "MA",
    "22": "PI",
    "23": "CE",
    "24": "RN",
    "25": "PB",
    "26": "PE",
    "27": "AL",
    "28": "SE",
    "29": "BA",
    "31": "MG",
    "32": "ES",
    "33": "RJ",
    "35": "SP",
    "41": "PR",
    "42": "SC",
    "43": "RS",
    "50": "MS",
    "51": "MT",
    "52": "GO",
    "53": "DF",
}


def ok(nome, cond, extra=''):
    RES.append(bool(cond))
    if not cond:
        print('FALHOU', nome, str(extra)[:400], flush=True)


def dados(caminho):
    return json.loads((RAIZ / caminho).read_text(encoding='utf-8'))


def ficha(cod):
    return dados(f'dados/cidades/{UF_IBGE[cod[:2]]}/{cod}.json')


def norm(s):
    return ' '.join(unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().upper().split())


def ficha_automatica():
    """A ficha de Contagem como o robô a faria sem a pesquisa à mão: tse.deixou_prefeitura com a candidatura de 2026 de
    Marília (sem rede: só o que está em .cache/)."""
    sys.path.insert(0, str(RAIZ / "scripts"))
    import comum
    import tse

    comum.CACHE = tse.CACHE = CACHE
    tse.CACHE_TSE = CACHE / "tse"
    tse._sem_rede()
    b26 = tse.Base2026()
    c = ficha(CONTAGEM)
    p = dict(c["prefeito"]["eleito2024"], id=f"pref-{CONTAGEM}")
    v = dict(c["vice"]["eleito2024"], id=f"vpref-{CONTAGEM}")
    chaves = (None, p["nomeCivil"].upper(), "1961-09-14")
    assert b26.achar(*chaves), "candidatura de 2026 de Marília não achada"
    prazo = tse.seis_meses_antes(b26.turno1)
    novo, vice, av, _ = tse.deixou_prefeitura(p, None, None, v, chaves, b26, prazo)
    return dict(c, prefeito=novo, vice=vice, aviso=av[0], aviso_en=av[1]), prazo


def checa_dados():
    man = dados("dados/manual/prefeitos.json")["cidades"]
    mun = dados("dados/eleitos/municipal.json")["cidades"]
    hoje = datetime.date.today().isoformat()
    sem_fonte = [
        k
        for k, v in man.items()
        for x in (v.get("prefeito"), v.get("vice"))
        if isinstance(x, dict) and x and not all(f.get("url") and f.get("data") and f.get("veiculo") for f in (x.get("fonte") or [{}]))
    ]
    ok("prefeitos.json: toda entrada tem prefeito e vice com fonte (veículo, endereço e data)", not sem_fonte, str(sem_fonte[:5]))
    ok(
        "prefeitos.json: toda entrada tem o dia da pesquisa (conferido) e nenhuma passou do \"ate\"",
        all(v.get("conferido") for v in man.values()) and all(not v.get("ate") or v["ate"] >= hoje for v in man.values()),
    )
    ainda = []
    for cod, quem in ELEITOS_2026.items():
        p = ficha(cod).get("prefeito") or {}
        if norm(p.get("nome")) == norm(quem) or not (p.get("fontes") or p.get("vago")):
            ainda.append(f"{cod} {quem}")
    ok("os 28 prefeitos eleitos em 2026 não aparecem mais como prefeitos (e a ficha tem fonte)", not ainda, str(ainda))
    auto = [c for c in (RAIZ / "dados" / "cidades").glob("*/*.json") if '"deixou"' in c.read_text(encoding="utf-8")]
    ok("nenhuma cidade com o aviso automático (todas têm pesquisa à mão)", not auto, str([a.stem for a in auto][:5]))
    # suplementares feitas (dados/eleitos/municipal.json): a ficha mostra quem foi eleito ou, até a posse, o interino
    erradas, n = [], 0
    for cod, v in mun.items():
        for s in v.get("suplementares") or []:
            el = (s.get("eleitos") or {}).get("prefeito") or []
            if s.get("situacao") != "feita" or not el:
                continue
            n += 1
            c = ficha(cod)
            p, vi = c.get("prefeito") or {}, c.get("vice") or {}
            ok_tse = norm(p.get("nome")) == norm(el[0]["nome"]) and f"suplementar de {s['data'][8:10]}/{s['data'][5:7]}/{s['data'][:4]}" in (c.get("aviso") or "")
            ok_man = cod in man and norm((p.get("eleito2024") or {}).get("nome")) == norm(el[0]["nome"]) and "tomam posse" in (c.get("aviso") or "")
            if not (ok_tse or ok_man) or not (vi.get("nome") or vi.get("vago")):
                erradas.append(f"{cod} {c['nome']}")
    ok(f"as {n} eleições suplementares feitas para prefeito aparecem nas fichas (eleitos ou o interino até a posse)", n >= 40 and not erradas, str(erradas))
    e26 = next(m for m in dados("dados/eleitos/MG.json")["senado"]["eleitos"] if m["nome"].startswith("Marília"))
    ok(
        "Marília (MG): perfil e26- e “Era prefeita” de Contagem no Quem assume",
        e26["link"] == e26["id"] and e26["id"].startswith("e26-MG-") and (e26.get("antes") or {}).get("id") == f"pref-{CONTAGEM}",
        json.dumps({k: e26.get(k) for k in ("id", "link", "antes")}, ensure_ascii=False),
    )
    mc = [x for x in mun[CONTAGEM]["eleitos2026"] if x["nome"].startswith("Marília")]
    ok("Contagem: Marília em “A próxima eleição” (municipal.json) com o perfil e26- e “deixou”", mc and mc[0]["link"] == e26["id"] and mc[0].get("deixou"))
    return e26


def abre(c, u):
    pg = c.new_page()
    er = []
    pg.on('pageerror', lambda e: er.append(str(e)))
    pg.goto(B + u, wait_until='networkidle')
    pg.wait_for_function("document.querySelector('main h1')")
    pg.wait_for_timeout(600)
    corpo = pg.inner_text('main').replace('\xa0', ' ')
    ok(f'{u}: sem erro', not er, er)
    achou = pg.evaluate(TEXTO)
    ok(f'{u}: texto inteiro', not achou, achou)
    return pg, corpo


def abre_dobras(pg):
    """Abre tudo o que está fechado e desce a página: há parte que só é baixada quando aparece."""
    for _ in range(2):
        pg.evaluate("document.querySelectorAll('main details').forEach(d=>d.open=true)")
        for y in range(0, pg.evaluate('document.body.scrollHeight'), 500):
            pg.evaluate(f'scrollTo(0,{y})')
            pg.wait_for_timeout(60)
        pg.wait_for_timeout(500)


def main():
    e26 = checa_dados()
    tem_tse = (CACHE / 'tse/consulta_cand_2026.zip').exists()
    auto, prazo = ficha_automatica() if tem_tse else (None, None)
    c0 = ficha(CONTAGEM)
    hoje = c0['prefeito']['nome']
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', headless=True)
        c = b.new_context(viewport={'width': 320, 'height': 740}, locale='pt-BR', reduced_motion='reduce')
        pg, t = abre(c, f'/cidade.html?ibge={CONTAGEM}&lang=pt')
        print(t[:1500]) if '-v' in sys.argv else None
        ok('Contagem: quem governa hoje, desde quando e como assumiu', hoje in t and '26/03/2026' in t and 'renunciou' in t, t[:900])
        ok('Contagem: leva ao perfil de quem governa', pg.locator(f'main a[href*="id=pref-{CONTAGEM}"]').count(), '')
        abre_dobras(pg)
        ok('Contagem: Marília leva ao perfil de eleita', pg.locator(f'main a[href*="{e26["id"]}"]').count(), '')
        pg, t = abre(c, f'/cidade.html?ibge={CONTAGEM}&lang=en')
        ok('Contagem em inglês', hoje in t and 'March 26, 2026' in t and 'resigned' in t, t[:900])
        pg, t = abre(c, f'/pessoa.html?id=pref-{CONTAGEM}&lang=pt')
        ok('perfil de quem governa Contagem', hoje in t and re.search('desde 2026|2026 a hoje', t), t[:600])
        pg, t = abre(c, f'/pessoa.html?id=vpref-{CONTAGEM}&lang=pt')
        ok(
            'perfil do vice vago: diz que está vago e leva à cidade',
            'vago' in t and 'Contagem' in t and pg.locator(f'main a[href*="cidade.html?ibge={CONTAGEM}"]').count(),
            t[:600],
        )
        pg, t = abre(c, f'/pessoa.html?id={e26["id"]}&lang=pt')
        ok('perfil de Marília: eleita senadora em 2026', 'Marília Campos' in t and re.search('eleita senadora', t, re.I), t[:600])
        pg, t = abre(c, '/estado.html?uf=MG&mandato=2027&lang=pt#senadores')
        ok('Minas em 2027: Marília', pg.locator(f'main a[href*="{e26["id"]}"]').count(), '')
        pg, t = abre(c, f'/cidade.html?ibge={ITAGUAI}&lang=pt')
        ok('Itaguaí: eleitos na suplementar', 'Haroldinho Jesus' in t and 'Fabinho Taciano' in t and '25/10/2026' in t, t[:900])
        pg, t = abre(c, f'/cidade.html?ibge={ITAGUAI}&lang=en')
        ok('Itaguaí em inglês', 'October 25, 2026' in t, t[:900])
        pg, t = abre(c, f'/cidade.html?ibge={MARTINOPOLIS}&lang=pt')
        ok(
            'Martinópolis: os eleitos, e não o interino',
            'Beto Leite' in t and 'Fernanda Crepaldi' in t and 'Gabriel Valões' not in pg.inner_text('#governo-cidade') and 'tomam posse em' not in t,
            t[:900],
        )

        # a ficha que o robô faria sozinho
        c.route(f'**/dados/cidades/MG/{CONTAGEM}.json*', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps(auto, ensure_ascii=False)))
        for lang in ('pt', 'en') if auto else ():
            pg, t = abre(c, f'/cidade.html?ibge={CONTAGEM}&lang={lang}')
            print(t[:1800]) if '-v' in sys.argv else None
            ok(
                f'automático {lang}: diz que não foi conferido e por quê',
                ('não conferido' in t and 'para concorrer a senadora em 2026' in t) if lang == 'pt' else re.search('not (yet )?(verified|checked|confirmed)', t),
                t[:1200],
            )
            ok(f'automático {lang}: não dá Marília como prefeita', not pg.locator(f'main a[href*="id=pref-{CONTAGEM}"]').count(), '')
            abre_dobras(pg)
            t = pg.inner_text('main').replace('\xa0', ' ')
            ok(
                f'automático {lang}: o vice também não foi conferido',
                re.search('não conferiu se Ricardo Faria assumiu|not checked whether Ricardo Faria', t),
                t[900:2200],
            )
            ok(f'automático {lang}: a regra da Constituição', re.search(r'art\. 14', t), '')
            if lang == 'pt':
                ok('automático: o prazo para sair do cargo', f'{prazo[8:10]}/{prazo[5:7]}/{prazo[:4]}' in t, prazo)
            ok(f'automático {lang}: o site oficial da prefeitura', pg.locator(f'main a[href="{c0["onde"]["prefeitura"]["site"]}"]').count(), '')
            ok(f'automático {lang}: cabe em 320 px', pg.evaluate('document.documentElement.scrollWidth') <= 320, '')
            r = pg.evaluate(axe() + ";axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.map(v=>v.id+' '+v.nodes[0].target.join(' ')))")
            ok(f'automático {lang}: axe', not r, r)
        b.close()
    if not tem_tse:
        print('PULADO: a ficha automática de Contagem (sem os arquivos do TSE em .cache/tse)')
    print(f'{sum(RES)} certos, {RES.count(False)} falhas')
    return RES.count(False)


if __name__ == '__main__':
    sys.exit(bool(main()))
