"""Os números dos arquivos em dados/ aparecem iguais na página de cada pessoa, em cada tipo de fonte.

Sorteia pessoas de cada Assembleia, Câmara Municipal, prefeitura, governo, do Congresso, do STF e dos eleitos em 2026 (os
exemplos saem dos dados: o teste continua valendo quando os números mudam) e confere, aba por aba: propostas, leis,
votações, gastos, leis assinadas, vetos e candidaturas; nada de "undefined"; nada de português solto em inglês; nada de
sobra para o lado em 320 px; nada de erro.
Uso: python testes/numeros.py [--tudo] [ids...]   --tudo: todas as Casas em vez de duas pessoas por Casa e cinco cidades
"""

import json
import random
import re
import sys

from playwright.sync_api import sync_playwright

from apoio import B, SITE
from verifica_texto import JS

random.seed(7)
D = SITE / 'dados'
J = lambda p: json.loads((D / p).read_text(encoding='utf-8')) if (D / p).exists() else {}
TUDO = '--tudo' in sys.argv
PEDIDOS = [a for a in sys.argv[1:] if not a.startswith('--')]
UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split()
certos, ruins = 0, []


def ok(certo, nome, extra=''):
    global certos
    if certo:
        certos += 1
    else:
        ruins.append(nome)
        print('FALHOU', nome, str(extra)[:300], flush=True)


def pontos(n):
    return f'{n:,}'.replace(',', '.')


def reais(v):
    return 'R$ ' + f'{v:,.2f}'.replace(',', '_').replace('.', ',').replace('_', '.')


def balde(chave):
    h = 0x811C9DC5
    for x in chave.encode('latin-1', 'ignore'):
        h = ((h ^ x) * 0x01000193) & 0xFFFFFFFF
    return f'{h % 256:02x}'


def historia(i):
    return (J(f'trajetoria/{balde(i)}.json').get('pessoas') or {}).get(i) or {}


# ---- quem conferir: id -> o que o arquivo diz (propostas, votacoes, gastos, executivo)
gente = {}


def poe(i, x=None):
    if i and i not in gente:
        gente[i] = x or {}


def melhores(l, n):
    """Quem tem mais tipos de dado, e no resto por sorteio: cada Casa publica coisas diferentes."""
    l = list(l)
    random.shuffle(l)
    vistos, r = set(), []
    for i, x in sorted(l, key=lambda z: -sum(k in z[1] for k in ('propostas', 'votacoes', 'gastos', 'executivo'))):
        k = frozenset(k for k in ('propostas', 'votacoes', 'gastos', 'executivo') if k in x)
        if k not in vistos:
            vistos.add(k)
            r.append((i, x))
    return (r + [z for z in l if z not in r])[:n]


for uf in UFS:
    casa = J(f'assembleias/{uf}.json')
    for i, x in melhores(((m['id'], J(f'pessoas/{m["id"]}.json')) for m in casa.get('membros', [])), 6 if TUDO else 2):
        poe(i, x)
    e = J(f'estados/{uf}.json')
    poe(e['governador']['id'], {**J(f'pessoas/gov-{uf}.json')})
    poe('vgov-' + uf)
capitais = {p.stem for p in (D / 'camaras').glob('*.json')}
extras = sorted((D / 'camaras/extras').glob('*.json'))
for f in extras if TUDO else [f for f in extras if f.stem in ('2927408', '3550308', '3304557', '3205309', '5208707')] + random.sample(extras, 8):
    pessoas = json.loads(f.read_text(encoding='utf-8'))['pessoas']
    uf = next((p.parent.name for p in (D / 'cidades').glob(f'*/{f.stem}.json')), None)
    c = J(f'cidades/{uf}/{f.stem}.json')
    # só vale para quem a página da cidade já marca: uma Câmara recém-lida entra na próxima rodada do montar.py
    marcados = [m['id'] for m in c['vereadores']['membros'] if m.get('extras') == 'cidade']
    for i, x in melhores(((i, pessoas[i]) for i in marcados if i in pessoas), 2):
        poe(i, x)
# prefeituras: com leis e vetos, sem número seguro, eleição suplementar, interino, cargo vago, quem saiu para concorrer
tipos = {}
for f in random.sample(sorted((D / 'cidades').glob('*/*.json')), 5570 if TUDO else 2500):
    c = json.loads(f.read_text(encoding='utf-8'))
    p = c.get('prefeito') or {}
    ex = p.get('executivo') or {}
    tipo = (
        'sem'
        if not p.get('nome')
        else 'interino'
        if p.get('interino')
        else 'saiu'
        if p.get('eleito2024')
        else 'suplementar'
        if 'suplementar' in (p.get('situacao') or '')
        else 'vetos'
        if ex.get('vetos') is not None
        else 'leis'
        if ex.get('leisSancionadas') is not None
        else 'nada'
    )
    if tipos.setdefault(tipo, 0) < (25 if TUDO else 4):
        tipos[tipo] += 1
        poe('pref-' + c['ibge'], {'executivo': ex, 'cidade': c} if not p.get('extras') else {'cidade': c})
        poe('vpref-' + c['ibge'])
for ibge in ('3118601', '3302007', '3529203', '2403400'):
    poe('pref-' + ibge)
for arq, n in (('senado.json', 4), ('camara.json', 5)):
    for m in random.sample(J(arq)['membros'], n * 4 if TUDO else n):
        poe(m['id'], J(f'pessoas/{m["id"]}.json'))
for i in ('pres-lula', 'vp-alckmin'):
    poe(i, J(f'pessoas/{i}.json'))
for m in J('stf.json')['ministros']:
    poe(m['id'])
for uf in ['BR'] + (UFS if TUDO else ['DF', 'SP', 'AC', 'BA']):
    e = J(f'eleitos/{uf}.json')
    l = [x for g in ('presidencia', 'governo') for x in (e.get(g) or {}).values() if isinstance(x, dict) and x.get('id')]
    l += (e.get('senado') or {}).get('eleitos', []) + (e.get('camara') or {}).get('eleitos', []) + (e.get('assembleia') or {}).get('membros', [])
    for x in random.sample(l, min(3, len(l))):
        poe(x['id'])
if PEDIDOS:
    gente = {i: gente.get(i) or J(f'pessoas/{i}.json') for i in PEDIDOS}
print(len(gente), 'pessoas;', 'prefeituras por tipo:', tipos, flush=True)


def esperados(i, x):
    """(aba, texto que tem de aparecer)"""
    r = (x.get('propostas') or {}).get('resumo') or {}
    lista, inicio = (x.get('propostas') or {}).get('lista') or [], ((x.get('mandato') or {}).get('inicio') or '')
    if i[:4] in ('sen-', 'dep-') and inicio and len(lista) == r.get('total'):
        # quem já teve outro mandato no Congresso: a tela abre só com as propostas de agora, e a frase diz de que período são.
        # suplente que saiu e voltou conta a legislatura inteira
        leg = f'{(int(inicio[:4]) - 2023 - (inicio[5:] < "02-01")) // 4 * 4 + 2023}-02-01' if i[:4] == 'dep-' else inicio
        do_mandato, da_leg = ([y for y in lista if (y.get('data') or '') >= d] for d in (inicio, leg))
        if len(do_mandato) not in (0, len(lista)):
            diz = r'Propostas apresentadas [^.\n]*'
            leis = lambda l: sum(y['status'] == 'lei' for y in l)
            for que, conta, fim in (('propostas', len, ' propostas? apresentadas?'), ('leis', leis, ' (?:viraram|virou) lei')):
                a, b, c = (rf'.*?(?<!\d){pontos(conta(l))}{fim}' if conta(l) else '' for l in (do_mandato, da_leg, lista))
                yield 'propostas', rf'(?s)\A(?:(?=.*{diz}no mandato de){a}|(?=.*{diz}na legislatura de){b}|(?!.*{diz}n[oa] (?:mandato|legislatura) de){c})', que
            r = {}
        else:
            r = {'total': len(do_mandato), 'lei': sum(y['status'] == 'lei' for y in do_mandato)}
    if r.get('total'):
        yield 'propostas', rf'{pontos(r["total"])} propostas? apresentadas?', 'propostas'
        if r.get('lei'):
            yield 'propostas', rf'{pontos(r["lei"])} (viraram|virou) lei', 'leis'
    v = (x.get('votacoes') or {}).get('resumo') or {}
    if v.get('total'):
        yield 'votacoes', rf'em {pontos(v["total"])} vota', 'votações'
        for k, nome in (('Sim', 'Sim'), ('Não', 'Não')):
            if v.get(k):
                yield 'votacoes', rf'\n{nome}\s+{pontos(v[k])}\n', f'votos “{k}”'
    g = x.get('gastos') or {}
    if g.get('total'):
        yield 'gastos', re.escape(reais(g['total'])), 'gastos do ano'
        for t in (g.get('porTipo') or [])[:2]:
            yield 'gastos', re.escape(reais(t['valor'])), 'gasto com ' + t['tipo'][:30]
    ex = x.get('executivo') or {}
    for k, nome in (('leisSancionadas', 'leis? assinadas?'), ('vetos', 'vetos?')):
        if ex.get(k) is not None:
            yield 'propostas', rf'{pontos(ex[k])}\s+{nome}', k
    c = [y for y in historia(i).get('it') or [] if isinstance(y, list) or y.get('k') == 'c']
    if c and not i.startswith('stf-'):
        yield 'trajetoria', rf'Concorreu {len(c)} vez', 'candidaturas'


with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    c = b.new_context(viewport={'width': 320, 'height': 740}, locale='pt-BR', reduced_motion='reduce')
    c.route(re.compile(r'^https?://(?!127\.0\.0\.1|localhost|entendapolitica)'), lambda r: r.abort())
    pg = c.new_page()
    erros = []
    pg.on('pageerror', lambda e: erros.append(str(e)[:200]))
    pg.on('response', lambda r: erros.append(f'{r.status} {r.url[-90:]}') if r.status >= 400 else None)
    provas = {}
    for n, (i, x) in enumerate(sorted(gente.items())):
        erros.clear()
        textos, nome = {}, ''
        try:
            pg.goto(f'{B}/pessoa.html?id={i}')
            pg.wait_for_function("document.querySelector('main h1')&&!/Carregando/.test(document.querySelector('main').innerText)", timeout=15000)
            pg.wait_for_load_state('networkidle')
            nome = pg.inner_text('main h1')
            abas = pg.locator('main [role=tab]')
            for k in range(max(1, abas.count())):
                aba = 'resumo'
                if abas.count():
                    aba = re.sub('.*-(tab|trigger)-', '', abas.nth(k).get_attribute('id') or '') if k else 'resumo'
                    abas.nth(k).click()
                    pg.wait_for_function('n=>document.querySelectorAll("main [role=tab]")[n].getAttribute("aria-selected")==="true"', arg=k)
                    pg.wait_for_timeout(150)
                    aba = pg.url.split('#')[1] if '#' in pg.url else 'resumo'
                pg.evaluate("document.querySelectorAll('main details').forEach(d=>d.open=true)")
                pg.wait_for_timeout(60)
                textos[aba] = pg.inner_text('main').replace('\xa0', ' ')
                largo = pg.evaluate('document.documentElement.scrollWidth')
                ok(largo <= 320, f'{i} #{aba}: cabe em 320 px', largo)
                achou = pg.evaluate(JS)
                ok(not achou, f'{i} #{aba}: texto inteiro', achou[:2])
        except Exception as e:
            ok(False, f'{i}: abre', str(e)[:200])
        junto = '\n'.join(textos.values())
        ok(nome and 'encontr' not in nome.lower(), f'{i}: tem página', nome)
        for aba, padrao, que in esperados(i, x):
            provas[que.split(' com ')[0]] = provas.get(que.split(' com ')[0], 0) + 1
            ok(re.search(padrao, textos.get(aba) or junto), f'{i} ({nome}): {que}', (padrao, (textos.get(aba) or '')[:200]))
        ok(not erros, f'{i}: sem erro', erros[:2])
        if n % 4 == 0:
            erros.clear()
            pg.goto(f'{B}/pessoa.html?id={i}&lang=en')
            pg.wait_for_function("document.querySelector('main h1')&&!/Loading/.test(document.querySelector('main').innerText)", timeout=15000)
            pg.wait_for_load_state('networkidle')
            abas = pg.locator('main [role=tab]')
            for k in range(max(1, abas.count())):
                if abas.count():
                    abas.nth(k).click()
                    pg.wait_for_timeout(250)
                pg.evaluate("document.querySelectorAll('main details').forEach(d=>d.open=true)")
                # o nome da pessoa ou da cidade pode ter uma palavra comum ("Roberto Cidade", "Governador Valadares")
                achou = [y for y in pg.evaluate(JS) if y[1].strip() != nome.strip() and 'Governador Valadares' not in y[1]]
                ok(not achou, f'{i} em inglês, aba {k}: sem português solto', achou[:3])
            ok(not erros, f'{i} em inglês: sem erro', erros[:2])
            pg.evaluate("localStorage.removeItem('ep-lang')")
    b.close()
print('conferidos:', provas)
print(f'{certos} certos, {len(ruins)} falhas')
sys.exit(bool(ruins))
