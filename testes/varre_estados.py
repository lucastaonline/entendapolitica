# Uso: python testes/varre_estados.py [UF ...]
# Varre os 27 estados x abas x termos: erros, sobra lateral, textos quebrados e números que batem com os arquivos de dados.
import json, re, sys
from playwright.sync_api import sync_playwright
from apoio import B, SITE

D = str(SITE / 'dados')
J = lambda p: json.load(open(D + '/' + p, encoding='utf8'))
UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split()
if len(sys.argv) > 1:
    UFS = sys.argv[1:]
cam = J('camara.json')['membros']
sen = J('senado.json')['membros']
ruim = re.compile(r'undefined|\bNaN\b|\[object|\bnull\b|Não encontr|Não deu para|Carregando')
probs = []
n = 0
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    for W, H in ((390, 844), (1366, 850)):
        c = b.new_context(viewport={'width': W, 'height': H}, locale='pt-BR', reduced_motion='reduce')
        pg = c.new_page()
        er = []
        pg.on('pageerror', lambda e: er.append('PE ' + str(e)[:150]))
        pg.on('console', lambda m: er.append(m.text[:150]) if m.type == 'error' and 'status of 4' not in m.text else None)
        pg.route(re.compile(r'^https?://(?!127\.0\.0\.1)'), lambda r: r.abort())
        pg.on('requestfailed', lambda r: None)
        for uf in UFS:
            e = J(f'estados/{uf}.json')
            ve = e['deputadosEstaduais']
            for termo in ('', '1995', '2015', '2027'):
                for aba in ('governo', 'estaduais', 'senadores', 'votacoes') + (() if uf == 'DF' else ('cidade',)):
                    if termo and aba in ('votacoes', 'cidade') and termo != '2027':
                        continue
                    er.clear()
                    url = B + f"/estado.html?uf={uf}" + (f'&mandato={termo}' if termo else '') + '#' + aba
                    pg.goto('about:blank')
                    pg.goto(url)
                    try:
                        pg.wait_for_function(
                            "document.querySelector('main')&&!/Carregando/.test(document.querySelector('main').innerText)&&document.querySelectorAll('main h2').length>0",
                            timeout=15000,
                        )
                    except Exception:
                        probs.append((W, url, 'demorou'))
                    pg.wait_for_timeout(250)
                    x = pg.evaluate("()=>({t:document.querySelector('main').innerText,w:document.documentElement.scrollWidth})")
                    n += 1
                    m = ruim.search(x['t'])
                    if m:
                        probs.append((W, url, 'texto ' + x['t'][max(0, m.start() - 40) : m.end() + 40].replace('\n', '|')))
                    if x['w'] > W:
                        probs.append((W, url, f"largura {x['w']}"))
                    e2 = [k for k in er if 'ERR_FAILED' not in k]
                    if e2:
                        probs.append((W, url, str(e2[:2])))
                    if W == 390 and not termo:
                        t = x['t']
                        falta = []
                        if aba == 'governo':
                            for k in ('governador', 'vice'):
                                g = e.get(k) or {}
                                if g.get('nome') and g['nome'] not in t:
                                    falta.append(g['nome'])
                        if aba == 'estaduais':
                            q = len(ve.get('membros') or [])
                            if f'{q} pessoas' not in t:
                                falta.append(f'{q} pessoas')
                        if aba == 'senadores':
                            q = sum(m['uf'] == uf for m in cam)
                            if f'{q} pessoas' not in t:
                                falta.append(f'{q} federais')
                            falta += [m['nome'] for m in sen if m['uf'] == uf and m['nome'] not in t]
                        if aba == 'votacoes' and (ve.get('infoCasa') or {}).get('cobertura', {}).get('votacoes') and 'Ainda não dá' in t:
                            falta.append('votos')
                        if falta:
                            probs.append((W, url, 'falta ' + str(falta)))
            print(W, uf, len(probs), flush=True)
        c.close()
    b.close()
print(n, 'telas;', len(probs), 'problemas')
[print(*x) for x in probs[:60]]
sys.exit(bool(probs))
