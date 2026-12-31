"""O site montado para publicar (app/site): páginas, cabeçalhos, sitemap, ícones, endereços antigos, cache, som e peso.

Antes: `npm run site` e `npm run serve-site` em app/. Uso: python testes/publicacao.py [so-http]
No ar: EP_B=https://entendapolitica.vercel.app python testes/publicacao.py
"""

import json
import random
import re
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import sync_playwright

from apoio import B, SITE

OFICIAL = 'https://entendapolitica.vercel.app'
PAGINAS = ['', 'entenda.html', 'brasil.html', 'estado.html', 'cidade.html', 'pessoa.html', 'votacao.html', 'votacoes.html', 'dados.html', 'imparcialidade.html']
# o endereço oficial destas depende do ?uf, ?ibge ou ?id: quem escreve é a página, depois de abrir
VARIAM = {'estado.html', 'cidade.html', 'pessoa.html', 'votacao.html'}
# com JavaScript, compactado, até a página parar de pedir coisas (o desenho em 3D fica fora: só vem se o aparelho aguenta)
PESO_MAXIMO_KB = {'/': 450, '/entenda.html': 450, '/entenda.html#parte-1': 700}
bons, ruins = 0, []


def ok(certo, nome, extra=''):
    global bons
    if certo:
        bons += 1
    else:
        ruins.append(nome)
        print('FALHOU', nome, str(extra)[:400], flush=True)


def pede(caminho, **cab):
    try:
        with urllib.request.urlopen(urllib.request.Request(B + caminho, headers=cab)) as r:
            return r.status, r.headers, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.headers, e.read()


def paginas():
    titulos = set()
    for p in PAGINAS:
        st, cab, corpo = pede('/' + p)
        h = corpo.decode('utf-8')
        meta = lambda n: (re.search(rf'<meta (?:name|property)="{n}" content="([^"]*)"', h) or [None, ''])[1]
        links = dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', h))
        titulo = re.search(r'<title>([^<]+)', h)[1]
        ok(st == 200 and cab['Content-Type'].startswith('text/html'), f'/{p}: abre', (st, cab['Content-Type']))
        ok(titulo not in titulos and 50 < len(meta('description')) < 320, f'/{p}: título próprio e descrição', (titulo, meta('description')))
        titulos.add(titulo)
        if p in VARIAM:
            ok('rel="canonical"' not in h and not links and not meta('og:url'), f'/{p}: não diz um endereço oficial que vale só para uma página')
        else:
            ok(f'<link rel="canonical" href="{OFICIAL}/{p}"' in h and meta('og:url') == f'{OFICIAL}/{p}', f'/{p}: endereço oficial')
            ok(links == {'pt-BR': f'{OFICIAL}/{p}', 'en': f'{OFICIAL}/{p}?lang=en', 'x-default': f'{OFICIAL}/{p}'}, f'/{p}: português e inglês', links)
        ok(meta('og:title') and meta('og:description') and meta('twitter:card') == 'summary_large_image', f'/{p}: cartão de compartilhar')
        ok('noindex' not in h, f'/{p}: pode ser achada')
        og = urlsplit(meta('og:image')).path
        st, cab, img = pede(og)
        ok(st == 200 and cab['Content-Type'] == 'image/jpeg' and 20_000 < len(img) < 600_000, f'/{p}: imagem de compartilhar', (og, st, len(img)))
        for u in re.findall(r'(?:src|href)="(/[^"/][^"]*)"', h):
            ok(pede(u)[0] == 200, f'/{p}: arquivo {u}')
    st, _, corpo = pede('/isto-nao-existe.html')
    ok(st == 404 and b'name="robots" content="noindex' in corpo, 'página que não existe: 404 e fora da busca', st)
    ok(pede('/dados/nao-existe.json')[0] == 404, 'dado que não existe: 404')
    for proibido in ('/scripts/montar.py', '/testes/publicacao.py', '/README.md', '/app/package.json', '/vercel.json', '/conteudo/entenda/parte-1.json', '/js/comum.js'):
        ok(pede(proibido)[0] == 404, f'{proibido} não vai para o ar')


def arquivos():
    st, _, r = pede('/robots.txt')
    ok(st == 200 and b'Allow: /' in r and f'Sitemap: {OFICIAL}/sitemap.xml'.encode() in r and b'Disallow: /\n' not in r, 'robots.txt')
    st, cab, m = pede('/site.webmanifest')
    ok(st == 200, 'site.webmanifest')
    for i in json.loads(m)['icons']:
        st, _, png = pede('/' + i['src'].lstrip('/'))
        lado = int.from_bytes(png[16:20], 'big')
        ok(st == 200 and png[:4] == b'\x89PNG' and f'{lado}x{lado}' == i['sizes'], 'ícone ' + i['src'], lado)
    # guardar por muito tempo só o que muda de nome quando muda
    html = pede('/')[2].decode()
    for u in re.findall(r'"(/assets/[^"]+)"', html):
        ok('immutable' in (pede(u)[1]['Cache-Control'] or ''), 'cache longo ' + u)
    for u in ('/', '/dados/senado.json', '/sitemap.xml'):
        ok('immutable' not in (pede(u)[1]['Cache-Control'] or ''), 'sem cache longo ' + u)
    st, cab, lista = pede('/audio/pt/1/parte-1.json')
    ok(st == 200 and 'immutable' not in cab['Cache-Control'], 'lista das vozes: sem cache longo', st)
    if st == 200:
        mp3 = '/audio/pt/1/' + next(iter(json.loads(lista)['frases'].values()))[0]
        st, cab, som = pede(mp3)
        ok(
            st == 200 and cab['Content-Type'] == 'audio/mpeg' and 'immutable' in cab['Cache-Control'] and len(som) > 5000,
            'voz gravada: mp3 com cache longo',
            (st, dict(cab)),
        )
        st, cab, pedaco = pede(mp3, Range='bytes=0-99')
        ok(st == 206 and len(pedaco) == 100, 'voz gravada: aceita pedir um pedaço', st)
    for l in ('pt', 'en'):
        for v in (1, 2, 3):
            for p in range(0, 11):
                ok(pede(f'/audio/{l}/{v}/parte-{p}.json')[0] == 200, f'voz {l}/{v}, parte {p}')


def sitemap():
    """Todos os endereços, sem repetição, e o arquivo de dados que cada um abre existe."""
    ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
    locs = []
    for nome in ['/sitemap.xml']:
        raiz = ET.fromstring(pede(nome)[2])
        locs += [e.text for e in raiz.iterfind('.//s:loc', ns)]
    ok(len(locs) > 20_000 and len(locs) == len(set(locs)), 'sitemap: endereços sem repetição', (len(locs), len(set(locs))))
    ok(all(u.startswith(OFICIAL + '/') for u in locs), 'sitemap: só o endereço oficial')
    dados = SITE / 'app/site/dados'
    baldes = {p.stem: json.loads(p.read_text(encoding='utf-8')) for p in (dados / 'trajetoria').glob('*.json')} if (dados / 'trajetoria').exists() else {}
    ok(bool(baldes) or not dados.exists(), 'sitemap: dados à mão para conferir')
    grupos = {}
    for u in locs:
        s = urlsplit(u)
        q = parse_qs(s.query)
        chave = (s.path, 'en' if 'lang' in q else 'pt', q.get('id', [''])[0].split('-')[0] if s.path == '/pessoa.html' else q.get('casa', [''])[0], 'mandato' in q)
        grupos.setdefault(chave, []).append(u[len(OFICIAL) :])
    return grupos


def navegador(grupos):
    random.seed(11)
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', headless=True)
        for ap, w, h in (('desk', 1366, 850), ('cel', 390, 844)):
            c = b.new_context(viewport={'width': w, 'height': h}, locale='pt-BR', has_touch=ap == 'cel')
            fora, caiu, erros = set(), [], []
            casa = urlsplit(B).netloc

            def pediu(r):
                if urlsplit(r.url).netloc not in (casa, '') and r.resource_type != 'image':
                    fora.add(r.url[:120])

            c.on('request', pediu)
            c.on('response', lambda r: caiu.append(f'{r.status} {r.url[:140]}') if r.status >= 400 and urlsplit(r.url).netloc == casa else None)
            pg = c.new_page()
            pg.on('pageerror', lambda e: erros.append(str(e)[:200]))

            def vai(u):
                caiu.clear()
                erros.clear()
                pg.goto('about:blank')
                pg.goto(B + u)
                pg.locator('main h1').first.wait_for()
                pg.wait_for_load_state('networkidle')
                pg.wait_for_timeout(250)

            # uma amostra de cada tipo de endereço do sitemap
            for (caminho, lingua, tipo, _), us in sorted(grupos.items()):
                for u in random.sample(us, min(len(us), 2 if ap == 'desk' else 1)):
                    vai(u)
                    tx = pg.locator('main').inner_text()
                    ca = pg.locator('link[rel=canonical]').get_attribute('href')
                    ok(len(tx) > 200 and not re.search(r'undefined|\bNaN\b|\[object|Não encontr|Not found', tx), f'[{ap}] {u}: tem conteúdo', tx[:200])
                    ok(ca.split('&lang')[0].split('?lang')[0] == (OFICIAL + u).split('&lang')[0].split('?lang')[0], f'[{ap}] {u}: endereço oficial', ca)
                    ok(pg.evaluate('document.documentElement.lang') == ('en' if lingua == 'en' else 'pt-BR'), f'[{ap}] {u}: língua')
                    ok(pg.locator('meta[name=robots][content*=noindex]').count() == 0, f'[{ap}] {u}: pode ser achada')
                    ok(not caiu and not erros, f'[{ap}] {u}: sem falha', caiu[:2] + erros[:2])
                    pg.evaluate("localStorage.removeItem('ep-lang')")
            # endereços do site antigo que as pessoas guardaram
            for u, texto in (
                ('/brasil.html#os-ministros', 'ministr'),
                ('/brasil.html#executivo', 'president'),
                ('/brasil.html#judiciario', 'STF|Supremo'),
                ('/brasil.html?mandato=2015#senado', 'Senado'),
                ('/estado.html?uf=BA#assembleia', 'Assembleia'),
                ('/estado.html?uf=MG&mandato=2027', 'Minas'),
                ('/cidade.html?ibge=2927408#camara', 'Salvador'),
                ('/pessoa.html?id=dep-204560#votos', 'Adolfo Viana'),
                ('/pessoa.html?id=dep-204560&mandato=2019', 'Adolfo Viana'),
                ('/votacao.html?casa=camara&id=2119881-454', 'PEC'),
                ('/votacoes.html?q=PEC', 'PEC'),
                ('/brasil.html?ver=sen-5672#senado', 'Senado'),
                ('/entenda.html#parte-10-15', 'urna|Urna'),
                ('/entenda.html?lang=en#parte-2', '[Bb]ranches|power'),
            ):
                vai(u)
                tx = pg.locator('body').inner_text()
                ok(re.search(texto, tx) and not caiu and not erros, f'[{ap}] antigo {u}', caiu[:2] + erros[:2] or tx[:150])
                pg.evaluate("localStorage.removeItem('ep-lang')")
            ok(not fora, f'[{ap}] nada além de fotos vem de outro servidor', fora)
            c.close()
            # peso da primeira visita, do jeito que chega (compactado)
            for u, teto in PESO_MAXIMO_KB.items():
                c = b.new_context(viewport={'width': w, 'height': h}, locale='pt-BR', has_touch=ap == 'cel')
                c.add_init_script("localStorage.setItem('ep-animacao-3d','nao')")
                pg = c.new_page()
                pg.goto(B + u)
                pg.locator('main h1').first.wait_for()
                pg.wait_for_load_state('networkidle')
                pg.wait_for_timeout(1500)
                r = pg.evaluate(
                    "()=>{const o={};for(const e of [...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]){const x=(e.name.split(/[?#]/)[0].match(/\\.(js|css|woff2|json|jpe?g|png|webp|svg|mp3)$/)||[,'html'])[1];o[x]=(o[x]||0)+e.transferSize}return o}"
                )
                soma = sum(r.values()) / 1024
                print(f'peso [{ap}] {u}: {soma:.0f} KB ', {k: round(v / 1024) for k, v in sorted(r.items(), key=lambda z: -z[1])}, flush=True)
                ok(soma < teto, f'[{ap}] {u}: peso', f'{soma:.0f} KB, máximo {teto}')
                c.close()
        b.close()


paginas()
arquivos()
g = sitemap()
print(f'{bons} certos, {len(ruins)} errados (sem navegador)', flush=True)
if 'so-http' not in sys.argv:
    navegador(g)
print(f'{bons} certos, {len(ruins)} errados')
sys.exit(bool(ruins))
