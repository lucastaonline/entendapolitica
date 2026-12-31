# Uso: python testes/voz_arquivos.py
# Ouvir com os mp3 de verdade da pasta audio/: toda frase tem gravação, toca, troca de voz e segue se um arquivo falhar.
import sys
import json, os, re
from playwright.sync_api import sync_playwright
from apoio import B, SITE, falas

certos = falhas = 0
A = str(SITE / 'audio')
FALAS = json.load(open(falas(), encoding='utf-8'))


def ok(n, c, x=''):
    global certos, falhas
    if c:
        certos += 1
    else:
        falhas += 1
        print('FALHOU', n, str(x)[:600])


# "10a" é a trilha avançada da parte 10
ende = lambda parte: str(parte).replace('a', '-avancado')
J = {}


def lista(l, v, p):
    f = os.path.join(A, l, str(v), f'parte-{p}.json')
    if (l, v, p) not in J:
        J[l, v, p] = json.load(open(f, encoding='utf-8'))['frases'] if os.path.exists(f) else None
    return J[l, v, p]


# 1. a lista de frases contra os arquivos, sem navegador
sem = []
for l in FALAS:
    for v in (1, 2, 3):
        for x in FALAS[l]:
            L = lista(l, v, x['parte'])
            if L is None:
                sem.append((l, v, x['parte']))
                continue
            for f in x['frases']:
                if not re.search(r'\w', f):
                    continue
                r = L.get(f)
                ok(f"{l}/{v} {x['parte']}-{x['passo']} tem '{f[:40]}'", r and os.path.exists(os.path.join(A, l, str(v), r[0])) and 0 <= r[1] < r[2], r)
print('partes sem gravação:', sorted(set((l, p) for l, v, p in sem)))
VOZ = """(()=>{const f=window.__f=[];Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{name:'Maria',lang:'pt-BR',localService:true},{name:'David',lang:'en-US',localService:true}],cancel(){},addEventListener(){},removeEventListener(){},speak(u){f.push(u.text);setTimeout(()=>{u.onstart?.({});setTimeout(()=>u.onend?.({}),60)},5)}}});window.SpeechSynthesisUtterance=function(t){this.text=t}})();
const A0=window.Audio;window.Audio=function(){return window.__s=new A0()};window.__t=[];setInterval(()=>{const s=window.__s;if(s&&!s.paused)window.__t.push([s.src,s.currentTime,s.duration])},30);"""
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True, args=['--mute-audio'])

    def abre(u, falha=None):
        c = b.new_context(viewport={'width': 1280, 'height': 800}, locale='en-US' if 'lang=en' in u else 'pt-BR')
        pg = c.new_page()
        pg.pede = []
        pg.erros = []
        pg.on('pageerror', lambda e: pg.erros.append(str(e)))
        pg.on('response', lambda r: pg.pede.append((r.url.split('/audio/')[1], r.status, r.headers.get('content-type'))) if '/audio/' in r.url else None)
        if falha:
            pg.route(falha, lambda r: r.fulfill(status=404))
        pg.add_init_script(VOZ)
        pg.goto(B + u)
        pg.wait_for_timeout(1800)
        return pg

    bot = lambda pg: pg.locator('nav.barra-historia button[aria-pressed]')
    lendo = lambda pg: bot(pg).get_attribute('aria-pressed') == 'true'
    toca = lambda pg: pg.evaluate('!!window.__s&&!__s.paused')

    def fim(pg, s=90):
        for _ in range(s * 10):
            if not lendo(pg):
                return True
            pg.wait_for_timeout(100)
        return False

    esp = lambda l, a, k: [f for f in next(x for x in FALAS[l] if x['parte'] == a and x['passo'] == k)['frases'] if re.search(r'\w', f)]
    # 2. um passo inteiro de cada parte, pt e en, até o fim
    for l, q in (('pt', ''), ('en', '?lang=en')):
        for a in sorted({x['parte'] for x in FALAS[l]}, key=str):
            if lista(l, 1, a) is None:
                continue
            pg = abre(f'/entenda.html{q}#parte-{ende(a)}-2')
            bot(pg).click()
            pg.wait_for_timeout(900)
            ok(f'{l} {a}-2 toca', toca(pg), pg.pede)
            acabou = fim(pg)
            u = lista(l, 1, a)[esp(l, a, 2)[-1]]
            T = pg.evaluate('__t')
            m = max((t for s, t, d in T), default=0)
            ok(f'{l} {a}-2 vai até o fim da última frase', acabou and m >= u[2] - 0.3, (m, u))
            ok(
                f'{l} {a}-2 só gravação, resposta certa',
                pg.evaluate('__f') == [] and all(s in (200, 206) for _, s, _ in pg.pede) and any('audio/mpeg' in (t or '') for _, _, t in pg.pede),
                (pg.pede, pg.evaluate('__f')[:2]),
            )
            ok(f'{l} {a}-2 sem erro', not pg.erros, pg.erros)
            pg.context.close()
    # 3. trocar de voz no meio: a mesma frase recomeça na voz nova e segue até o fim
    for l, q, nome, bt in (('pt', '', 'Homem 1', 'Voz: escolher'), ('en', '?lang=en', 'Man 2', 'Voice: choose')):
        n = 2 if l == 'pt' else 3
        fr = esp(l, 1, 2)
        L1, L2 = lista(l, 1, 1), lista(l, n, 1)
        pg = abre(f'/entenda.html{q}#parte-1-2')
        bot(pg).click()
        alvo = L1[fr[1]]
        for _ in range(300):
            if toca(pg) and pg.evaluate('__s.currentTime') > alvo[1] + 0.3:
                break
            pg.wait_for_timeout(50)
        pg.get_by_role('button', name=bt).click()
        pg.evaluate('__t=[]')
        t0 = pg.evaluate('__s.currentTime')
        k = max(i for i, f in enumerate(fr) if L1[f][1] <= t0 + 0.05)
        velho = pg.evaluate('__s.src')
        pg.get_by_role('radio', name=nome).click()
        pg.wait_for_timeout(1200)
        novo = [t for s, t, d in pg.evaluate('__t') if s != velho and t > 0.05]
        ok(f'{l} troca no meio: começa na mesma frase', novo and abs(novo[0] - L2[fr[k]][1]) < 0.5, (k, fr[k], L2[fr[k]], novo[:4]))
        ok(f'{l} sem amostra', not any('parte-0' in a for a, _, _ in pg.pede), pg.pede)
        ok(f'{l} troca segue até o fim', fim(pg) and max(t for s, t, d in pg.evaluate('__t')) >= L2[fr[-1]][2] - 0.3 and pg.evaluate('__f') == [])
        pg.context.close()
    # 4. amostras
    pg = abre('/entenda.html#parte-1-2')
    pg.get_by_role('button', name='Voz: escolher').click()
    for n in ('Homem 1', 'Homem 2', 'Mulher'):
        pg.get_by_role('radio', name=n).click()
        pg.wait_for_timeout(700)
        ok('amostra ' + n, toca(pg))
        ok('amostra acaba ' + n, fim(pg, 10))
    pg.context.close()
    # 5. um mp3 que falha: o passo inteiro na voz do navegador
    pg = abre('/entenda.html#parte-1-2', '**/audio/**/1-2-*.mp3')
    bot(pg).click()
    ok('falha: acaba', fim(pg))
    ok('falha: passo inteiro no navegador', pg.evaluate('__f') == next(x for x in FALAS['pt'] if x['parte'] == 1 and x['passo'] == 2)['frases'], pg.evaluate('__f'))
    pg.context.close()
    b.close()
print(certos, 'certos,', falhas, 'falhas')
sys.exit(bool(falhas))
