"""Um gesto = um momento: roda, embalo do touchpad, dedo, pinça, teclas, Tab, Saber mais, letra a 200% e menos movimento.

Uso: python testes/entenda_gestos.py [desk,cel,mini,note,deit,firefox,webkit] [parte] [3d]
Depende do tempo: rode sem outro navegador de teste aberto.
"""

import sys
from playwright.sync_api import sync_playwright
from apoio import B

bons = 0
ruins = []
COM3D = '3d' in sys.argv
TAM = {'desk': (1440, 900), 'note': (1366, 768), 'cel': (390, 844), 'mini': (320, 568), 'deit': (667, 375)}
P = next((a for a in sys.argv[2:] if a != '3d'), '1')


def ok(c, n, d=''):
    global bons
    if c:
        bons += 1
    else:
        ruins.append(n)
        print('FALHOU', n, str(d)[:300], flush=True)


ONDE = """()=>{const ms=[...document.querySelectorAll('.momento')],q=s=>document.querySelector(s),lado=matchMedia('(min-width: 1024px), (min-width: 560px) and (max-height: 480px)').matches,b=q('.barra-historia'),de=(getComputedStyle(b).position==='sticky'?b.offsetHeight:0)+(lado?0:q('.cena').offsetHeight)-(parseFloat(q('.ceu').style.getPropertyValue('--sobe'))||0);
 if(scrollY<2)return 0;const i=ms.findIndex(m=>Math.abs(m.getBoundingClientRect().top-de)<4);return i<0?-1-ms.findIndex(m=>m.getBoundingClientRect().bottom>de+9):i}"""


def onde(p):
    return p.evaluate(ONDE)


def quieto(p, ms=420):
    p.evaluate("window.__q=-1")
    p.wait_for_function(
        "ms=>{if(window.__q!==scrollY){window.__q=scrollY;window.__t=performance.now()} return performance.now()-window.__t>ms}", arg=ms, polling=50, timeout=20000
    )


def abre(b, t, hs='', q='', fonte='', motor='edge', **k):
    w, h = TAM[t]
    toque = w < 900
    kk = dict(has_touch=toque, is_mobile=toque) if motor == 'edge' else {}
    c = b.new_context(viewport={'width': w, 'height': h}, locale='pt-BR', **kk, **k)
    c.add_init_script("if(location.protocol!='about:'){%s}" % ("localStorage['ep-3d-teste']='forca'" if COM3D else "localStorage['ep-animacao-3d']='nao'"))
    if fonte:
        c.add_init_script("addEventListener('DOMContentLoaded',()=>{document.documentElement.style.cssText='font-size:%s;--spacing:4px'})" % fonte)
    p = c.new_page()
    er = []
    p.on('pageerror', lambda e: 'ResizeObserver loop' not in str(e) and er.append(str(e)))
    # o WebKit anota assim quando uma medida fica para o quadro seguinte: não é defeito
    p.on('console', lambda m: m.type == 'error' and 'ResizeObserver loop' not in m.text and er.append(m.text))
    p.goto(B + '/entenda.html' + q + (hs or '#parte-' + P))
    p.wait_for_selector('.doca .principal')
    if COM3D and k.get('reduced_motion') != 'reduce':
        p.wait_for_selector('.cena[data-3d=sim]', timeout=60000, state='attached')
    p.wait_for_timeout(900)
    p.mouse.move(w * 0.3, h * 0.55)
    return c, p, er


def roda(p, serie):
    for d, ms in serie:
        p.mouse.wheel(0, d)
        if ms:
            p.wait_for_timeout(ms)


INERCIA = lambda s=1, pico=90, q=0.93, n=70: [(s * (round(pico * q**i) + 1), 16) for i in range(n)]
MAC = lambda s=1: [(s * x, 14) for x in (2, 6, 18, 44, 80, 120, 140)] + [(s * (round(130 * 0.965**i) + 1), 14) for i in range(110)]


def dedo(cdp, p, y0, y1, passos=8, ms=12, x=None, segura=0, volta=None):
    x = x or p.viewport_size['width'] * 0.4
    E = lambda t, y: cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if t == 'touchEnd' else [{'x': x, 'y': y}]})
    E('touchStart', y0)
    for i in range(1, passos + 1):
        E('touchMove', y0 + (y1 - y0) * i / passos)
        p.wait_for_timeout(ms)
    if segura:
        p.wait_for_timeout(segura)
    if volta is not None:
        for i in range(1, passos + 1):
            E('touchMove', y1 + (volta - y1) * i / passos)
            p.wait_for_timeout(ms)
    E('touchEnd', 0)


def nav(p, k):
    p.evaluate("h=>{location.hash=h}", f'#parte-{P}-{k}')
    p.wait_for_timeout(1000)
    quieto(p)


def provas(b, t, motor='edge'):
    N = f'[{motor} {t}]'
    c, p, er = abre(b, t, motor=motor)
    w, h = TAM[t]
    n = p.locator('.momento').count()
    cel = w < 900 and motor == 'edge'
    if not cel:
        for i in range(1, n):
            roda(p, [(100, 0)])
            quieto(p)
            ok(onde(p) == i, f'{N} um clique da roda: {i}', onde(p))
        fim = p.evaluate('scrollY')
        roda(p, [(100, 300)] * 3)
        quieto(p)
        ok(p.evaluate('scrollY') > fim + 100, N + ' no fim, a roda sai da história', (fim, p.evaluate('scrollY')))
        roda(p, [(-100, 250)] * 5)
        quieto(p)
        ok(n - 4 <= onde(p) <= n - 1, N + ' e volta para ela', onde(p))
        a = onde(p)
        for i in range(a - 1, -1, -1):
            roda(p, [(-100, 0)])
            quieto(p)
            ok(onde(p) == i, f'{N} roda para trás: {i}', onde(p))
        roda(p, [(100, 60)] * 4)
        quieto(p)
        ok(onde(p) == 1, N + ' 4 cliques numa puxada = 1', onde(p))
        roda(p, INERCIA())
        quieto(p)
        ok(onde(p) == 2, N + ' embalo = 1', onde(p))
        roda(p, MAC())
        quieto(p)
        ok(onde(p) == 3, N + ' embalo longo = 1', onde(p))
        roda(p, INERCIA())
        roda(p, INERCIA())
        quieto(p)
        ok(onde(p) == 5, N + ' dois empurrões = 2', onde(p))
        roda(p, MAC()[:70])
        roda(p, MAC())
        quieto(p)
        ok(onde(p) == 7, N + ' empurrão novo dentro do embalo = 2', onde(p))
        roda(p, INERCIA(-1))
        quieto(p)
        ok(onde(p) == 6, N + ' embalo para trás = 1', onde(p))
        roda(p, [(100, 0)])
        p.wait_for_timeout(350)
        roda(p, [(-100, 0)])
        quieto(p)
        ok(onde(p) == 6, N + ' muda de ideia no caminho', onde(p))
        roda(p, [(100, 0)])
        p.wait_for_timeout(950)
        ok(onde(p) == 7, N + ' chega em menos de 1 s', onde(p))
        roda(p, [(100, 0)])
        quieto(p)
        ok(onde(p) == 8, N + ' aceita logo o seguinte', onde(p))
        t0 = p.evaluate('performance.now()')
        roda(p, [(100, 90)] * 34)
        s_ = (p.evaluate('performance.now()') - t0) / 1000
        quieto(p)
        ok(8 + s_ / 1.6 <= onde(p) <= 9 + s_ / 0.8, N + ' roda sem parar por 3 s: anda aos poucos', (onde(p), s_))
        nav(p, 5)
        a = onde(p)
        roda(p, [(4, 16)] * 3)
        quieto(p)
        ok(onde(p) == a + 1, N + ' toque de leve', onde(p))
        p.keyboard.down('Control')
        y = p.evaluate('scrollY')
        p.mouse.wheel(0, 0)
        p.keyboard.up('Control')
        ok(p.evaluate('scrollY') == y, N + ' ctrl')
        a = onde(p)
        p.evaluate("scrollBy({top:innerHeight*.3,behavior:'instant'})")
        quieto(p, 700)
        ok(onde(p) == a + 1, N + ' barra de rolagem: pousa no próximo', onde(p))
        p.evaluate("scrollBy({top:40,behavior:'instant'})")
        quieto(p, 700)
        ok(onde(p) == a + 1, N + ' empurrão pequeno: volta ao lugar', onde(p))
    else:
        cdp = c.new_cdp_session(p)
        m = h * 0.62
        s = h * 0.2
        for i in range(1, n):
            dedo(cdp, p, m, m - s)
            quieto(p)
            for _ in range(4):
                if i > 1 and onde(p) == -i and p.locator('.momento').nth(i - 1).locator('[role=group]').count():
                    dedo(cdp, p, m, m - s)
                    quieto(p)
            ok(onde(p) == i, f'{N} um dedo: {i}', onde(p))
        fim = p.evaluate('scrollY')
        dedo(cdp, p, m, m - s * 1.6)
        quieto(p)
        dedo(cdp, p, m, m - s * 1.6)
        quieto(p)
        ok(
            p.evaluate('scrollY') > min(fim + 60, p.evaluate('document.documentElement.scrollHeight-innerHeight') - 3),
            N + ' no fim, o dedo sai da história',
            (fim, p.evaluate('scrollY')),
        )
        for _ in range(4):
            dedo(cdp, p, h * 0.4, h * 0.4 + s * 1.6)
            quieto(p)
        a = onde(p)
        ok(n - 5 <= a <= n - 1, N + ' e volta para ela', a)
        for i in range(a - 1, -1, -1):
            dedo(cdp, p, m - s, m)
            quieto(p)
            ok(onde(p) == i, f'{N} dedo para trás: {i}', onde(p))
        dedo(cdp, p, m, m - s * 1.8, 4, 6)
        quieto(p)
        ok(onde(p) == 1, N + ' puxão forte = 1', onde(p))
        dedo(cdp, p, m, m - s * 1.5, 30, 30)
        quieto(p)
        ok(onde(p) == 2, N + ' dedo devagar = 1', onde(p))
        dedo(cdp, p, m, m - s, volta=m + s * 0.3)
        quieto(p)
        ok(onde(p) == 2, N + ' muda de ideia sem soltar', onde(p))
        dedo(cdp, p, m, m - s)
        p.wait_for_timeout(120)
        dedo(cdp, p, m - s, m)
        quieto(p)
        ok(onde(p) == 2, N + ' muda de ideia no caminho', onde(p))
        dedo(cdp, p, m, m - 12)
        quieto(p)
        ok(onde(p) == 2, N + ' tremida do dedo não anda', onde(p))
        for _ in range(3):
            dedo(cdp, p, m, m - s)
            p.wait_for_timeout(980)
        quieto(p)
        ok(onde(p) == 5, N + ' três seguidos = 3', onde(p))
        quieto(p)
        p.evaluate("window.__r=0;const o=window.scrollTo.bind(window);window.scrollTo=(...a)=>{__r++;o(...a)};0")
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': 80, 'y': h * 0.45}, {'x': 200, 'y': h * 0.45 + 90}]})
        for i in range(8):
            cdp.send(
                'Input.dispatchTouchEvent',
                {'type': 'touchMove', 'touchPoints': [{'x': 80 - i * 5, 'y': h * 0.45 - i * 4}, {'x': 200 + i * 5, 'y': h * 0.45 + 90 + i * 4}]},
            )
            p.wait_for_timeout(16)
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        quieto(p)
        z = p.evaluate('visualViewport.scale')
        ok(z > 1.1, N + ' pinça aumenta', z)
        ok(not p.evaluate('window.__r'), N + ' pinça é do navegador')
    # teclas
    c.close()
    c, p, er2 = abre(b, t, motor=motor)
    er += er2
    for i, k in enumerate(['ArrowDown', 'PageDown', 'Space', 'ArrowRight', 'ArrowDown'], 1):
        p.keyboard.press(k)
        quieto(p)
        ok(onde(p) == i, f'{N} tecla {k}', onde(p))
    for i, k in zip((4, 3, 2, 1), ('ArrowUp', 'PageUp', 'Shift+Space', 'ArrowLeft')):
        p.keyboard.press(k)
        quieto(p)
        ok(onde(p) == i, f'{N} tecla {k}', onde(p))
    p.keyboard.press('End')
    quieto(p, 700)
    p.keyboard.press('End')
    quieto(p, 700)
    ok(p.evaluate('innerHeight+scrollY>=document.documentElement.scrollHeight-3'), N + ' End vai ao fim da página')
    p.keyboard.press('Home')
    quieto(p, 700)
    ok(onde(p) == 0, N + ' Home volta', onde(p))
    # Tab: a página nunca fica entre dois momentos
    for _ in range(25):
        p.keyboard.press('Tab')
    quieto(p, 700)
    ok(
        onde(p) >= 0 or p.evaluate("(()=>{const m=[...document.querySelectorAll('.momento')].pop().getBoundingClientRect();return m.top<0})()"),
        N + ' depois de Tab, momento inteiro',
        onde(p),
    )
    # saber mais: rola normal até o fim, sem pular momento na saída
    nav(p, 3)
    p.locator('#abre-3:visible').first.click()
    p.wait_for_timeout(1300)
    quieto(p)
    y = p.evaluate('scrollY')
    R = lambda: p.evaluate("(()=>{const r=document.querySelector('#mais-3').getBoundingClientRect();return [r.top,r.bottom,innerHeight]})()")
    prox = p.evaluate("document.querySelectorAll('#passo-1 .momento,#passo-2 .momento,#passo-3 .momento').length")
    if not cel:
        roda(p, [(100, 0)])
        quieto(p)
        ok(20 < p.evaluate('scrollY') - y < 200, N + ' detalhes: a roda rola normal', p.evaluate('scrollY') - y)
    k = 0
    while R()[1] > R()[2] and k < 90:
        k += 1
        roda(p, [(100, 40)] * 3) if not cel else p.evaluate("scrollBy({top:260,behavior:'instant'})")
        p.wait_for_timeout(120)
    ok(R()[1] <= R()[2] + 2, N + ' detalhes: chega ao fim do texto', R())
    if not cel:
        roda(p, INERCIA(1, 160, 0.96, 90))
        quieto(p, 700)
        ok(onde(p) == prox, N + ' sai dos detalhes no momento seguinte', (onde(p), prox))
    else:
        cdp = c.new_cdp_session(p)
        dedo(cdp, p, h * 0.8, h * 0.3, 6, 8)
        quieto(p, 700)
        ok(onde(p) in (prox, -1 - prox), N + ' sai dos detalhes sem pular', (onde(p), prox))
        dedo(cdp, p, h * 0.8, h * 0.3, 6, 8)
        quieto(p, 700)
        ok(onde(p) in (prox, prox + 1), N + ' e segue a história', (onde(p), prox))
    ok(not er, N + ' console', er[:3])
    c.close()
    if motor != 'edge':
        return
    # menos movimento
    c, p, er = abre(b, t, reduced_motion='reduce')
    if cel:
        cdp = c.new_cdp_session(p)
    g = (lambda: dedo(cdp, p, h * 0.62, h * 0.4)) if cel else (lambda: roda(p, INERCIA(1, 90, 0.93, 40)))
    for i in (1, 2, 3):
        g()
        quieto(p, 200)
        ok(onde(p) == i, f'{N} menos movimento {i}', onde(p))
    c.close()
    # letra grande: o texto rola até o fim antes de trocar
    c, p, er = abre(b, t, fonte='200%')
    if cel:
        cdp = c.new_cdp_session(p)
    g = (lambda: dedo(cdp, p, h * 0.6, h * 0.42, 8, 20)) if cel else (lambda: roda(p, [(100, 0)]))
    lidos = set()
    toques = 0
    # 7: a página considera lida a linha que passa até 6 px (é o respiro da linha, a letra está inteira)
    F = """()=>{const d=document.querySelector('.doca'),b=document.querySelector('.barra-historia'),lado=matchMedia('(min-width: 1024px), (min-width: 560px) and (max-height: 480px)').matches,de=(getComputedStyle(b).position==='sticky'?b.offsetHeight:0)+(lado?0:document.querySelector('.cena').offsetHeight),ate=innerHeight-parseFloat(getComputedStyle(d).bottom)-d.offsetHeight;return [...document.querySelectorAll('.momento')].map((m,i)=>{const r=([...m.querySelectorAll('[data-fala]')].pop()||m.firstElementChild).getBoundingClientRect();return r&&r.bottom<=ate+7&&r.bottom>de?i:-1}).filter(i=>i>=0)}"""
    lidos |= set(p.evaluate(F))
    while toques < n * 8 and n - 1 not in lidos:
        g()
        toques += 1
        quieto(p, 330)
        lidos |= set(p.evaluate(F))
    ok(set(range(n)) <= lidos, N + ' 200%: todo texto lido até o fim', sorted(set(range(n)) - lidos))
    print(N, '200%:', toques, 'gestos', flush=True)
    c.close()


with sync_playwright() as pw:
    lista = (sys.argv[1] if len(sys.argv) > 1 else 'desk,cel').split(',')
    if [t for t in lista if t in TAM]:
        b = pw.chromium.launch(channel='msedge', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for t in lista:
            if t in TAM:
                provas(b, t)
        b.close()
    for nome in ('firefox', 'webkit'):  # precisam de: python -m playwright install firefox webkit
        if nome in lista:
            b = getattr(pw, nome).launch(headless=True)
            provas(b, 'desk', nome)
            b.close()
print(f'{bons} certos, {len(ruins)} errados')
sys.exit(bool(ruins))
