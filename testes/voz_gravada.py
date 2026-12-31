# Uso: python testes/voz_gravada.py   O Ouvir do Entenda com gravações falsas e curtas: escolha da voz, troca no meio, falha e acessibilidade.
# Depende do tempo: rode sem outro navegador de teste aberto.
import sys
import io, json, re, struct, wave
from playwright.sync_api import sync_playwright
from apoio import B, axe, falas

certos = falhas = 0
AXE = axe()
FALAS = json.load(open(falas(), encoding='utf-8'))
AM = {'pt': 'Oi! Eu leio a história para você.', 'en': 'Hi! I read the story to you.'}
F, P = 0.5, 0.35


def ok(n, c, x=''):
    global certos, falhas
    if c:
        certos += 1
    else:
        falhas += 1
        print('FALHOU', n, str(x)[:500])


def wav(s):
    b = io.BytesIO()
    w = wave.open(b, 'wb')
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(8000)
    w.writeframes(struct.pack('<h', 300) * int(8000 * s))
    w.close()
    return b.getvalue()


# "10a" é a trilha avançada da parte 10
ende = lambda parte: str(parte).replace('a', '-avancado')


def indice(l, parte, mexe=None):
    if parte == '0':
        return {AM[l]: ['0-0-x.mp3', 0, 1.0]}
    r = {}
    for p in FALAS[l]:
        if str(p['parte']) == parte:
            for i, f in enumerate(p['frases']):
                r[f] = [f"{parte}-{p['passo']}-x.mp3", round(i * (F + P), 3), round(i * (F + P) + F, 3)]
    if mexe:
        mexe(r)
    return r


VOZ = """(()=>{const f=window.__f=[];Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{name:'Maria',lang:'pt-BR',localService:true},{name:'David',lang:'en-US',localService:true}],cancel(){},addEventListener(){},removeEventListener(){},speak(u){f.push(u.text);setTimeout(()=>{u.onstart?.({});setTimeout(()=>u.onend?.({}),60)},5)}}});window.SpeechSynthesisUtterance=function(t){this.text=t}})();"""
SEM = "delete window.speechSynthesis;delete Window.prototype.speechSynthesis;delete window.SpeechSynthesisUtterance;"
SOM = "const A=window.Audio;window.Audio=function(){return window.__s=new A()};window.__t=[];setInterval(()=>{const s=window.__s;if(s&&!s.paused)window.__t.push([s.src,s.currentTime])},30);"
LARG = {'desk': (1280, 800), 'cel': (390, 844), 'min': (320, 640)}
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True, args=['--mute-audio'])

    def abre(u, ap='desk', mexe=None, http=None, voz=VOZ, escuro=False, espera=1800):
        en = 'lang=en' in u
        w, h = LARG[ap]
        c = b.new_context(viewport={'width': w, 'height': h}, locale='en-US' if en else 'pt-BR', has_touch=ap != 'desk', color_scheme='dark' if escuro else 'light')
        pg = c.new_page()
        pg.pede = []
        pg.erros = []
        pg.on('pageerror', lambda e: pg.erros.append(str(e)))

        def rota(r):
            q = r.request.url.split('/audio/')[1]
            pg.pede.append(q)
            l, v, a = q.split('/')
            if http and http(q):
                return r.fulfill(**http(q))
            if a.endswith('.json'):
                return r.fulfill(json={'frases': indice(l, re.search(r'\d+a?', a)[0], mexe)})
            n = 1 if a.startswith('0-') else len(next(x for x in FALAS[l] if f"{x['parte']}-{x['passo']}" == a[:-6])['frases'])
            r.fulfill(body=wav(n * (F + P)), content_type='audio/mpeg')

        pg.route('**/audio/**', rota)
        pg.add_init_script(voz + SOM + ("localStorage.setItem('ep-tema','escuro');" if escuro else ''))
        pg.goto(B + u)
        pg.wait_for_timeout(espera)
        return pg

    bot = lambda pg: pg.locator('nav.barra-historia button[aria-pressed]')
    tocando = lambda pg: pg.evaluate("!!window.__s&&!__s.paused")
    lendo = lambda pg: bot(pg).get_attribute('aria-pressed') == 'true'

    def fim(pg, ms=20000):
        for _ in range(ms // 100):
            if not lendo(pg):
                return True
            pg.wait_for_timeout(100)
        return False

    pecas = lambda pg: len({s for s, t in pg.evaluate('__t') if t > 0.15})
    # 1. padrão
    pg = abre('/entenda.html#parte-1-2')
    ok('nada baixado antes do toque', not pg.pede, pg.pede)
    y = pg.evaluate('scrollY')
    bot(pg).click()
    pg.wait_for_timeout(500)
    ok('mulher é o padrão', pg.pede == ['pt/1/parte-1.json', 'pt/1/1-2-x.mp3'], pg.pede)
    ok('toca', tocando(pg) and lendo(pg))
    ok('acaba', fim(pg))
    ok('sem voz do navegador', pg.evaluate('__f') == [], pg.evaluate('__f'))
    ok('história acompanhou', pg.evaluate('scrollY') > y, (y, pg.evaluate('scrollY')))
    ok('ainda no passo 2', pg.url.endswith('#parte-1-2'), pg.url)
    n = len(next(x for x in FALAS['pt'] if x['parte'] == 1 and x['passo'] == 2)['frases'])
    t = max(t for s, t in pg.evaluate('__t'))
    ok('tocou tudo', t > (n - 1) * (F + P) + F - 0.2, (t, n))
    ok('parado no fim', not tocando(pg))
    ok('sem erro', not pg.erros, pg.erros)
    # 2. parar
    bot(pg).click()
    pg.wait_for_timeout(500)
    bot(pg).click()
    pg.wait_for_timeout(100)
    ok('para', not tocando(pg) and not lendo(pg))
    q = len(pg.evaluate('__t'))
    pg.wait_for_timeout(900)
    ok('não volta sozinho', len(pg.evaluate('__t')) == q)
    # 3. pausa de fora
    bot(pg).click()
    pg.wait_for_timeout(500)
    pg.evaluate('__s.pause()')
    pg.wait_for_timeout(200)
    ok('pausa pelo fone vira parar', not lendo(pg))
    pg.context.close()
    # 4. trocar no meio
    pg = abre('/entenda.html#parte-1-2')
    bot(pg).click()
    pg.wait_for_timeout(1300)
    t0 = pg.evaluate('__s.currentTime')
    pg.get_by_role('button', name='Voz: escolher').click()
    pg.pede.clear()
    pg.evaluate('__t=[]')
    pg.get_by_role('radio', name='Homem 1').click()
    pg.wait_for_timeout(350)
    ok('troca no meio: mesma história, voz 2, sem amostra', pg.pede == ['pt/2/parte-1.json', 'pt/2/1-2-x.mp3'], pg.pede)
    t1 = [t for s, t in pg.evaluate('__t')]
    k = int(t0 // (F + P))
    ok(
        'segue da mesma frase',
        t1 and any(k * (F + P) - 0.05 <= t <= (k + 2) * (F + P) for t in t1) and not any(0.1 < t < k * (F + P) - 0.05 for t in t1),
        (t0, k, t1[:8]),
    )
    ok('segue até o fim', fim(pg) and pg.evaluate('__f') == [])
    # 5. amostra e escolha guardada
    pg.pede.clear()
    pg.get_by_role('radio', name='Homem 2').click()
    pg.wait_for_timeout(400)
    ok('amostra', pg.pede == ['pt/3/parte-0.json', 'pt/3/0-0-x.mp3'] and tocando(pg), pg.pede)
    ok('amostra acaba', fim(pg, 3000))
    pg.pede.clear()
    pg.get_by_role('radio', name='Homem 2').click()
    pg.wait_for_timeout(300)
    ok('tocar de novo repete a amostra', 'pt/3/0-0-x.mp3' in pg.pede, pg.pede)
    pg.keyboard.press('ArrowLeft')
    pg.wait_for_timeout(300)
    ok('teclado escolhe', pg.get_by_role('radio', name='Homem 1').is_checked() and any(x.startswith('pt/2/0') for x in pg.pede), pg.pede)
    ok('teclado não anda a história', pg.url.endswith('#parte-1-2'))
    ok('guardada', pg.evaluate("localStorage.getItem('ep-voz')") == '2')
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(300)
    ok('Esc fecha só a janelinha', pg.get_by_role('radio').count() == 0 and 'parte-1-2' in pg.url)
    pg.reload()
    pg.wait_for_timeout(1800)
    pg.pede.clear()
    bot(pg).click()
    pg.wait_for_timeout(400)
    ok('lembra ao voltar', pg.pede[:1] == ['pt/2/parte-1.json'], pg.pede)
    ok('sem erro 4-5', not pg.erros, pg.erros)
    pg.context.close()
    # 6. falhas: o passo inteiro na voz do navegador
    esp = next(x for x in FALAS['pt'] if x['parte'] == 1 and x['passo'] == 2)['frases']
    for nome, kw in {
        'frase sem gravação': dict(mexe=lambda r: r.pop(esp[-1])),
        'lista 404': dict(http=lambda q: dict(status=404) if q.endswith('parte-1.json') else None),
        'mp3 404': dict(http=lambda q: dict(status=404) if q.endswith('.mp3') else None),
        'mp3 estragado': dict(http=lambda q: dict(body=b'nada', content_type='audio/mpeg') if q.endswith('.mp3') else None),
        'página no lugar do json': dict(http=lambda q: dict(body='<html>', content_type='text/html') if q.endswith('.json') else None),
    }.items():
        pg = abre('/entenda.html#parte-1-2', **kw)
        bot(pg).click()
        ok(nome + ': acaba', fim(pg))
        ok(nome + ': tudo na voz do navegador', pg.evaluate('__f') == esp and pecas(pg) == 0, (pg.evaluate('__f'), pecas(pg)))
        ok(nome + ': sem erro', not pg.erros, pg.erros)
        pg.context.close()
    pg = abre('/entenda.html#parte-1-2', http=lambda q: dict(status=404) if '-0' in q or '/0-' in q else None)
    pg.get_by_role('button', name='Voz: escolher').click()
    pg.get_by_role('radio', name='Homem 1').click()
    pg.wait_for_timeout(400)
    ok('amostra que falha avisa', pg.get_by_text('Esta voz não tocou').count() == 1 and not lendo(pg) and pg.evaluate('__f') == [])
    pg.context.close()
    # 7. pergunta com frase em outro arquivo
    qz = next(x for x in FALAS['pt'] if x['parte'] == 1 and any(f.startswith('A: ') for f in x['frases']))
    outro = qz['frases'][2]

    def move(r):
        r[outro] = ['1-2-x.mp3', 0.85, 1.35]

    pg = abre(f"/entenda.html#parte-1-{qz['passo']}", mexe=move)
    bot(pg).click()
    ok('dois arquivos: acaba', fim(pg))
    ok('dois arquivos: tocou os dois, sem navegador', pecas(pg) == 2 and pg.evaluate('__f') == [], (pecas(pg), pg.pede))
    pg.context.close()
    # 8. inglês
    pg = abre('/entenda.html?lang=en#parte-2-3')
    bot(pg).click()
    pg.wait_for_timeout(400)
    ok('inglês', pg.pede == ['en/1/parte-2.json', 'en/1/2-3-x.mp3'] and tocando(pg), pg.pede)
    pg.get_by_role('button', name='Voice: choose').click()
    ok('nomes em inglês', [pg.get_by_role('radio', name=n).count() for n in ('Woman', 'Man 1', 'Man 2')] == [1, 1, 1])
    ok('frase em inglês', pg.get_by_text('Voices made by computer.').count() == 1)
    pg.context.close()
    # 9. jogo, antes e depois de cada resposta
    for l, q in (('pt', ''), ('en', '?lang=en')):
        for x in (x for x in FALAS[l] if any(re.match(r'(Você acertou|You got) \d', f) for f in x['frases'])):
            pg = abre(f"/entenda.html{q}#parte-{x['parte']}-{x['passo']}")
            bot(pg).click()
            pg.wait_for_timeout(500)
            ok('jogo: pergunta gravada', tocando(pg) and pg.evaluate('__f') == [], pg.evaluate('__f'))
            sec = pg.locator(f"#passo-{x['passo']}")
            ouve = "[...document.querySelectorAll('#passo-%d [data-ouve]')].map(x=>x.innerText.replace(/\\s+/g,' ').trim())" % x['passo']
            vistos = set()
            for i in range(20):
                vistos |= set(pg.evaluate(ouve))
                g = sec.locator('[role=group] button:not([disabled])')
                if not g.count():
                    break
                g.nth(i % 4).click()
                pg.wait_for_timeout(150)
                vistos |= set(pg.evaluate(ouve))
                m = sec.get_by_role('button', name=re.compile('Jogar outra|Play another'))
                if not m.count():
                    break
                m.click()
                pg.wait_for_timeout(150)
            ok(f"jogo {l} {x['parte']}-{x['passo']}: tudo na lista", vistos and vistos <= set(x['frases']), vistos - set(x['frases']))
            ok('jogo: chegou ao placar', any(re.match('Você acertou|You got', v) for v in vistos))
            pg.evaluate('__t=[]')
            bot(pg).click() if not lendo(pg) else (bot(pg).click(), bot(pg).click())
            pg.wait_for_timeout(500)
            ok('jogo: placar gravado', tocando(pg) and pg.evaluate('__f') == [], pg.evaluate('__f'))
            pg.context.close()
    # 10. toda a lista: o que o botão procura existe
    for l, q in (('pt', ''), ('en', '?lang=en')):
        for n in sorted({x['parte'] for x in FALAS[l]}, key=str):
            pg = abre(f'/entenda.html{q}#parte-{ende(n)}', espera=1500)
            tot = max(x['passo'] for x in FALAS[l] if x['parte'] == n)
            for k in range(1, tot + 1):
                pg.evaluate(f"location.hash='#parte-{ende(n)}{'-' + str(k) if k > 1 else ''}'")
                pg.wait_for_timeout(900)
                bot(pg).click()
                pg.wait_for_timeout(250)
                ok(
                    f'{l} {n}-{k}: gravado',
                    tocando(pg) and pg.evaluate('__f') == [] and any(a.endswith(f'/{n}-{k}-x.mp3') for a in pg.pede),
                    (pg.evaluate('__f')[:2], pg.pede[-2:], pg.url),
                )
                if lendo(pg):
                    bot(pg).click()
            ok(f'{l} {n}: sem erro', not pg.erros, pg.erros)
            pg.context.close()
    # 11. sem voz no navegador; outra página
    pg = abre('/entenda.html#parte-1-2', voz=SEM)
    ok('sem voz no navegador: botão existe', bot(pg).count() == 1)
    bot(pg).click()
    pg.wait_for_timeout(400)
    ok('sem voz no navegador: toca', tocando(pg))
    ok('e sem erro', not pg.erros, pg.erros)
    pg.context.close()
    pg = abre('/entenda.html#parte-1-2', voz=SEM, http=lambda q: dict(status=404))
    bot(pg).click()
    pg.wait_for_timeout(500)
    ok('sem nada: avisa', pg.get_by_text('não tem uma voz').count() == 1 and not lendo(pg))
    pg.context.close()
    pg = abre('/cidade.html?ibge=2927408')
    pg.get_by_role('button', name='Ouvir esta página').first.click()
    pg.wait_for_timeout(300)
    ok('resto do site: navegador', len(pg.evaluate('__f')) > 0 and not pg.pede, pg.pede)
    pg.get_by_role('button', name=re.compile('Letra')).first.click()
    pg.wait_for_timeout(500)
    q = None
    pg.get_by_role('radio', name='Homem 2').click()
    pg.wait_for_timeout(300)
    q = len(pg.evaluate('__f'))
    ok('painel: amostra', pg.pede == ['pt/3/parte-0.json', 'pt/3/0-0-x.mp3'] and tocando(pg), pg.pede)
    pg.wait_for_timeout(500)
    ok('a amostra cala a página', len(pg.evaluate('__f')) == q)
    ok('painel sem erro', not pg.erros, pg.erros)
    pg.context.close()
    # 12. medidas, desenho e axe
    for ap in LARG:
        for escuro in (False, True):
            for q in ('', '?lang=en'):
                pg = abre(f'/entenda.html{q}#parte-1-2', ap, escuro=escuro)
                nome = f"{ap}{'-esc' if escuro else ''}{'-en' if q else ''}"
                pg.locator('nav.barra-historia button[aria-haspopup=dialog]').first.click()
                pg.wait_for_timeout(500)
                r = pg.evaluate(
                    "({sobra:document.documentElement.scrollWidth-innerWidth,bot:[...document.querySelectorAll('nav.barra-historia a,nav.barra-historia button,[data-painel] label')].filter(x=>x.checkVisibility()).map(x=>{const r=x.getBoundingClientRect();return[x.textContent.trim(),Math.round(r.width),Math.round(r.height),r.left>=0&&r.right<=innerWidth]}),conta:(p=>[p.scrollWidth,p.clientWidth])(document.querySelector('nav.barra-historia p')),corta:[...document.querySelectorAll('[data-painel] label')].filter(x=>x.scrollWidth>x.clientWidth+1).length})"
                )
                ok(nome + ': cabe', r['sobra'] <= 0 and all(x[3] for x in r['bot']) and not r['corta'], r)
                ok(nome + ': 44 px', all(x[1] >= 44 and x[2] >= 44 for x in r['bot']), r['bot'])
                ok(nome + ': contador inteiro', r['conta'][0] <= r['conta'][1], r['conta'])
                v = pg.evaluate(
                    AXE
                    + ";axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.map(v=>v.id+' '+v.nodes.slice(0,2).map(n=>n.target.join(' ')).join(' ;; ')))"
                )
                ok(nome + ': axe', not v, v)
                pg.context.close()
    b.close()
print(certos, 'certos,', falhas, 'falhas')
sys.exit(bool(falhas))
