"""O Entenda: cada passo das 10 paradas contra conteudo/entenda (pt e en, 3 tamanhos), o jeito de andar na história e axe.

Uso: python testes/entenda.py [conteudo|comportamento|axe] [PARTES=1,2,10a]
O comportamento depende do tempo: rode sem outro navegador de teste aberto.
"""

import json, re, sys
from playwright.sync_api import sync_playwright

arg = lambda n, d: next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith(n + '=')), d)
from apoio import B, SITE, axe as le_axe

ENTENDA = SITE / 'conteudo/entenda'
AXE = le_axe()
MODOS = [a for a in sys.argv[1:] if a in ('conteudo', 'comportamento', 'axe')] or ['conteudo', 'comportamento', 'axe']
ruins = []
bons = 0


def ok(c, nome, extra=''):
    global bons
    if c:
        bons += 1
    else:
        ruins.append(f'{nome} {extra}')
        print('FALHOU', nome, str(extra)[:300])


def vigia(pg):
    er = []
    pg.on('console', lambda m: er.append(m.text[:200]) if m.type in ('error', 'warning') and 'WebSocket' not in m.text else None)
    pg.on('pageerror', lambda e: er.append('PE ' + str(e)[:200]))
    return er


limpa = lambda s: re.sub(r'\s+', '', re.sub(r'\*\*|\{\{|\}\}|\s*[▶►→]\s*$', '', s)).lower()
FORA = {'fontes', 'ic', 'tipo', 'id', 'ilustracao', 'emoji', 'fase', 'certa', 'link', 'cadeiras', 'enderecos_antigos'}


def textos(o, k=''):
    if isinstance(o, str):
        return [o] if o.strip() else []
    if isinstance(o, (int, float)) and not isinstance(o, bool):
        return [str(o)] if k not in FORA else []
    if isinstance(o, list):
        return [t for v in o for t in textos(v, k)]
    if isinstance(o, dict):
        return [t for q, v in o.items() if q not in FORA and v not in ('pais', 'estado', 'cidade', 'todos') and q != 'nao' for t in textos(v, q)]
    return []


def le(n, en):
    return json.load(open(ENTENDA / f'{"en/" if en else ""}parte-{n}.json', encoding='utf-8'))


SO = arg('PARTES', '1,2,3,4,5,6,7,8,9,10,10a').split(',')
TRILHAS = [(int(x.rstrip('a')), x.endswith('a')) for x in SO]
HIST = lambda n, av: (ENTENDA / f'historia/parte-{n}{"-avancado" if av else ""}.json').exists()
END = lambda n, av: f'#parte-{n}{"-avancado" if av else ""}'


def passos(d, av):
    l = d['avancado']['slides'] if av else d['slides']
    return l if any(s['tipo'] == 'abertura' for s in l) else [{'tipo': 'abertura', 'titulo': d['avancado']['nome'] if av else d['nome']}] + l


FORA_DA_TELA = """()=>{const W=document.documentElement.clientWidth,r=[];if(document.documentElement.scrollWidth>W&&(document.querySelector('main').scrollWidth>W||[...document.querySelectorAll('main *')].some(e=>e.getBoundingClientRect().right>W+1&&!e.closest('svg')&&getComputedStyle(e).position!=='absolute')))r.push('pagina '+document.documentElement.scrollWidth);
 for(const e of document.querySelectorAll('main *')){if(e.closest('svg,.sr-only')||getComputedStyle(e).clipPath==='inset(50%)')continue;const t=[...e.childNodes].filter(n=>n.nodeType===3&&n.data.trim());if(!t.length)continue;for(const n of t){const g=document.createRange();g.selectNodeContents(n);for(const b of g.getClientRects())if(b.width&&(b.right>W+1||b.left<-1)){r.push('fora: '+n.data.trim().slice(0,50));break}}
 const p=e.closest('button,a');if(p&&(p.scrollHeight>p.clientHeight+2&&getComputedStyle(p).display!=='inline'||p.scrollWidth>p.clientWidth+2&&getComputedStyle(p).display!=='inline'))r.push('cortado: '+p.textContent.trim().slice(0,50))}
 return [...new Set(r)]}"""


def abre(c, h='', q=''):
    pg = c.new_page()
    er = vigia(pg)
    pg.goto(B + '/entenda.html' + ('?' + q if q else '') + h)
    pg.wait_for_load_state('networkidle')
    pg.wait_for_timeout(350)
    return pg, er


def clica(s, nome, vezes=1):
    for _ in range(vezes):
        s.get_by_role('button', name=nome, exact=isinstance(nome, str)).first.click()


def joga(pg, s, x, en, N):
    """Completa o joguinho e devolve tudo o que apareceu escrito nele."""
    t = lambda a, b: b if en else a
    v = [s.text_content()]
    g = lambda: v.append(s.text_content())
    i = x['id']
    if i == 'quem-cuida':
        nome = {'pais': t('País', 'Country'), 'estado': t('Estado', 'State'), 'cidade': t('Cidade', 'City'), 'todos': t('Todos juntos', 'All together')}
        for k, it in enumerate(x['itens']):
            s.get_by_role('group').get_by_role('button', name=re.compile('^' + nome[it['quem']])).click()
            g()
            if k < len(x['itens']) - 1:
                clica(s, t('Próxima', 'Next one'))
                g()
        ok(t('Perfeito!', 'Perfect!') in s.inner_text(), N + ' quem-cuida: 10 certas')
        clica(s, t('Jogar de novo', 'Play again'))
        g()
    elif i == 'caminho-lei':
        for _ in x['passos'][1:]:
            clica(s, t('Andar uma casa', 'Move one step'))
            g()
        ok(s.get_by_role('button', name=t('Chegou ao fim!', 'You made it to the end!')).is_disabled(), N + ' caminho-lei: chega ao fim')
        clica(s, t('Recomeçar', 'Start over'))
        g()
    elif i == 'caminho-voto':
        for _ in x['etapas'][1:]:
            clica(s, t('Próxima etapa', 'Next step'))
            g()
        ok(s.get_by_role('button', name=t('Chegou ao fim!', 'You reached the end!')).is_disabled(), N + ' caminho-voto: chega ao fim')
        clica(s, t('Etapa anterior', 'Previous step'))
        ok(t('etapa 9 de 10', 'step 9 of 10') in s.inner_text(), N + ' caminho-voto: etapa anterior')
        clica(s, t('Ver o caminho todo', 'Play the whole path'))
        clica(s, t('Pausar', 'Pause'))
        clica(s, t('Recomeçar', 'Start over'))
        g()
    elif i == 'votos-precisos':
        for o in x['opcoes']:
            b = s.get_by_role('button', name=o['nome'], exact=True).first
            b.click()
            pg.wait_for_timeout(80)
            g()
            ok(b.get_attribute('aria-pressed') == 'true', N + ' votos-precisos: ' + o['nome'])
    elif i == 'quociente':
        for nome in (
            t('Calcular o quociente', 'Work out the quota'),
            t('Distribuir as cadeiras', 'Share out the seats'),
            t('Distribuir as sobras', 'Share out the leftovers'),
        ):
            clica(s, nome)
            g()
        T = s.inner_text()
        ok(
            all(
                re.search(p, T)
                for p in (
                    [r'4 cadeiras', r'3 cadeiras \(1 da sobra\)', r'2 cadeiras \(1 da sobra\)', r'1 cadeira\b']
                    if not en
                    else [r'4 seats', r'3 seats \(1 from', r'2 seats \(1 from', r'1 seat\b']
                )
            ),
            N + ' quociente: 4, 3, 2 e 1',
        )
    elif i == 'confira-boletim':
        errada = next(l for l in x['linhas'] if l['papel'] == l['site'])
        certa = next(l for l in x['linhas'] if l['papel'] != l['site'])
        clica(s, re.compile(re.escape(errada['nome'])))
        g()
        clica(s, re.compile(re.escape(certa['nome'])))
        g()
        clica(s, re.compile('QR'))
        g()
        ok(limpa(x['acerto']) in limpa(''.join(v)), N + ' confira-boletim: achou')
        v.append(str(sum(l['papel'] for l in x['linhas'])))
    elif i == 'lacre-digital':
        cx = s.locator('textarea')
        v.append(cx.input_value())
        cx.fill('abc')
        pg.wait_for_timeout(250)
        T = lambda: re.sub(r'\s', '', s.inner_text())
        ok('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad' in T(), N + ' lacre: SHA-256 de abc')
        clica(s, re.compile('SHA-512'))
        pg.wait_for_timeout(200)
        ok('ddaf35a193617abacc417349ae204131' in T(), N + ' lacre: SHA-512 de abc')
        clica(s, re.compile(t('Guardar este lacre', 'Save this seal|Keep this seal')))
        clica(s, re.compile(t('Trocar uma letra', 'Change one letter|Swap one letter')))
        pg.wait_for_timeout(250)
        g()
    return ''.join(v)


def curto(pg, s, x, en, N):
    nome = {'pais': ['País', 'Country'], 'estado': ['Estado', 'State'], 'cidade': ['Cidade', 'City'], 'todos': ['Todos juntos', 'All together']}
    v = ''
    t = lambda a, b: b if en else a
    g = s.get_by_role('group', name=t('Quem cuida disso?', 'Who takes care of this?'), exact=True).first
    for k, it in enumerate(x['itens']):
        g.evaluate('(e,n)=>[...e.querySelectorAll("button")].find(b=>b.innerText.trim().startsWith(n)).click()', nome[it['quem']][en])
        pg.wait_for_timeout(120)
        v += s.text_content()
        ok(limpa(it['txt']) in limpa(v) and limpa(it['explica']) in limpa(v), N + ' jogo curto', it['txt'])
        if k < len(x['itens']) - 1:
            s.get_by_role('button', name=t('Jogar outra', 'Play another')).evaluate('e=>e.click()')
    ok(t('Você acertou 10 de 10', 'You got 10 of 10') in s.inner_text(), N + ' jogo curto: 10 de 10')
    return v


def diz(pg, k, M, n):
    try:
        pg.wait_for_selector(f'#abre-{k}', timeout=5000)
    except Exception:
        ok(
            False,
            M + ' chega ao passo',
            pg.evaluate(
                "[location.hash,scrollY,document.documentElement.scrollHeight,document.querySelector('.doca .extras')?.innerHTML.slice(0,60),[...document.querySelectorAll('.momento')].slice(-5).map(d=>[d.getBoundingClientRect().top,d.offsetHeight])]"
            ),
        )
        pg.evaluate("dispatchEvent(new Event('scroll'))")
        pg.evaluate(f"location.hash='{n}-{k}-mais'")


def confere(c, en, ap):
    sims = quiz = fontes = vistos = palavras = 0
    for n, av in TRILHAS:
        d = le(n, en)
        ps = passos(d, av)
        F = {f['id']: f for f in d.get('fontes', [])}
        G = d.get('glossario', [])
        N = f'[{"en" if en else "pt"} {ap} P{n}{"a" if av else ""}]'
        pg, er = abre(c, f'#parte-{n}{"-avancado" if av else ""}', 'lang=en' if en else '')
        ok(pg.locator('section[id^=passo-]').count() == len(ps) + 1, N + ' número de passos', pg.locator('section[id^=passo-]').count())
        if HIST(n, av):
            pg.locator('.doca .principal').click()
            pg.wait_for_timeout(500)
        for k, x in enumerate(ps, 1):
            s = pg.locator(f'#passo-{k}')
            s.scroll_into_view_if_needed()
            vistos += 1
            M = f'{N[:-1]}.{k}]'
            if HIST(n, av):
                h = pg.locator(f'#mais-{k}')
                ok(not h.is_visible(), M + ' começa dobrado')
                pg.evaluate(f"location.hash='{END(n, av)}{'-2' if k == 1 else ''}'")
                pg.wait_for_timeout(300)
                pg.evaluate(f"location.hash='{END(n, av)}{'-' + str(k) if k > 1 else ''}'")
                diz(pg, k, M, END(n, av))
                ok(pg.locator('.doca').get_by_role('button', name='Where is this from?' if en else 'De onde vem isso?', exact=True).count() == 1, M + ' fonte à vista')
                pg.wait_for_timeout(800)
                pg.locator(f'#abre-{k}').click()
                h.wait_for(state='visible')
                ok(h.is_visible(), M + ' Saber mais abre')
            ok(s.locator('svg').count() > 0 or HIST(n, av), M + ' tem desenho')
            T = s.text_content() if x['tipo'] == 'quiz' or not HIST(n, av) else h.text_content()
            for b in s.get_by_role('button', name='Flip and' if en else 'Virar e saber mais').all():
                b.scroll_into_view_if_needed()
            while (b := s.get_by_role('button', name=re.compile('Flip|Turn over' if en else 'Virar e saber mais'))).count():
                b.first.click()
                T += s.text_content()
            if x['tipo'] == 'simulador':
                if HIST(n, av) and x['id'] == 'quem-cuida':
                    T += curto(pg, s, x, en, M)
                T += joga(pg, h if HIST(n, av) else s, x, en, M)
                sims += 1
            if x['tipo'] == 'quiz':
                op = s.get_by_role('group', name='Answers' if en else 'Respostas', exact=True).get_by_role('button')
                ok(op.count() == len(x['opcoes']), M + ' número de respostas')
                certa = int(x['certa'])
                op.nth((certa + 1) % len(x['opcoes'])).click()
                T += s.text_content()
                ok(('The right answer is ' if en else 'A resposta certa é a ') + 'ABCDEF'[certa] in s.inner_text(), M + ' quiz: aponta a certa')
                clica(s, 'Try again' if en else 'Tentar de novo')
                op.nth(certa).click()
                ok(('That’s right!' if en else 'Isso mesmo!') in s.inner_text(), M + ' quiz: resposta certa')
                T += s.text_content()
                quiz += 1
            tudo = limpa(T)
            for t in textos(x):
                ok(limpa(t) in tudo, M + ' texto', t)
            fs = [F[i] for i in x.get('fontes', []) if i in F]
            if fs:
                s.get_by_role('button', name=re.compile(r'Where does this.*\(' if en and HIST(n, av) else 'Where does this' if en else 'De onde veio')).click()
                L = s.locator('li a[target=_blank]').evaluate_all('l=>l.map(a=>[a.getAttribute("href"),a.textContent])')
                for f in fs:
                    fontes += 1
                    ok(any(u == f['url'] and limpa(f['titulo']) in limpa(z) and limpa(f['veiculo']) in limpa(z) for u, z in L), M + ' fonte', f['url'])
            if x.get('link'):
                h = s.locator('a').evaluate_all('l=>l.map(a=>a.getAttribute("href"))')
                alvo = x['link']['url'].split('?')[0].split('#')[0]
                ok(any(alvo in (u or '') for u in h) and limpa(x['link']['txt']) in tudo, M + ' link', x['link'])
            for b in [b for b in s.locator('button.decoration-dotted').all() if not re.search('De onde vem|Where does', b.text_content())]:
                w = b.text_content()
                b.click()
                pop = pg.get_by_role('dialog')
                pop.wait_for()
                g = next((g for g in G if limpa(g['termo']) == limpa(w)), None)
                palavras += 1
                ok(g and limpa(g['simples']) in limpa(pop.text_content()), M + ' palavra', w)
                pg.keyboard.press('Escape')
                pop.wait_for(state='detached')
        pg.evaluate("scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})")
        pg.wait_for_timeout(700)
        f = pg.locator(f'#passo-{len(ps) + 1}').text_content()
        ok(limpa(d['avancado']['nome'] if av else d['nome']) in limpa(f), N + ' fim')
        if not av and d.get('avancado'):
            f = pg.locator('main').text_content() if HIST(n, av) else f
            ok(
                limpa(d['avancado']['convite']) in limpa(f)
                and limpa(d['avancado'].get('botao') or d['avancado']['nome']) in limpa(f + (d['avancado']['nome'] if not d['avancado'].get('botao') else '')),
                N + ' convite da parte avançada',
            )
        ok(json.loads(pg.evaluate("localStorage.getItem('ep-mapa-feitos')||'{}'")).get(str(n)), N + ' marca como feita')
        z = pg.evaluate(FORA_DA_TELA)
        ok(not z, N + ' cabe na tela', z)
        clica(pg, 'All the pages in this stop' if en else 'Todas as páginas desta parada')
        m = pg.get_by_role('dialog')
        m.wait_for()
        pg.wait_for_timeout(300)
        mt = limpa(m.text_content())
        for g in G:
            ok(limpa(g['termo']) in mt and limpa(g['simples']) in mt, N + ' lista de palavras', g['termo'])
        ok(not er, N + ' console', er[:3])
        pg.close()
    print(f'{"en" if en else "pt"} {ap}: {vistos} passos, {quiz} perguntas, {sims} joguinhos, {fontes} fontes, {palavras} palavras')


# Em que momento a história está: 0, 1, 2...; negativo quando a página parou no meio de um deles.
ONDE = """()=>{const ms=[...document.querySelectorAll('.momento')],q=s=>document.querySelector(s),lado=matchMedia('(min-width: 1024px), (min-width: 560px) and (max-height: 480px)').matches,b=q('.barra-historia'),de=(getComputedStyle(b).position==='sticky'?b.offsetHeight:0)+(lado?0:q('.cena').offsetHeight)-(parseFloat(q('.ceu').style.getPropertyValue('--sobe'))||0);
 if(scrollY<2)return 0;const i=ms.findIndex(m=>Math.abs(m.getBoundingClientRect().top-de)<4);return i<0?-1-ms.findIndex(m=>m.getBoundingClientRect().bottom>de+9):i}"""
# passo de cada momento, na ordem da página
PASSOS = "()=>[...document.querySelectorAll('.momento')].map(m=>+m.closest('section').id.slice(6))"


def quieto(pg, vezes=3):
    """Espera a página parar: rolagem e endereço iguais em leituras seguidas. Só então vem o próximo toque."""
    antes, iguais = None, 0
    for _ in range(60):
        agora = pg.evaluate('[Math.round(scrollY),location.hash]')
        iguais = iguais + 1 if agora == antes else 0
        if iguais >= vezes:
            return
        antes = agora
        pg.wait_for_timeout(200)
    raise TimeoutError('a página não parou')


def comportamento(b, ap, w, h):
    N = f'[{ap}]'
    novo = lambda **k: b.new_context(viewport={'width': w, 'height': h}, locale='pt-BR', has_touch=ap == 'cel', **k)
    onde = lambda pg: pg.evaluate(ONDE)
    end = lambda pg: pg.evaluate('location.hash')
    c = novo()
    # endereços: cada um abre a parte e o passo certos, inclusive os antigos
    fim2 = len(passos(le(2, False), False)) + 1
    casos = [(f'#parte-{n}{"-" + str(k) if k > 1 else ""}',) * 2 for n, k in ((1, 1), (3, 4), (5, 2), (7, 10))]
    casos += [('#parte-10-avancado',) * 2, ('#parte-10-avancado-7',) * 2, ('#parte-2-99', f'#parte-2-{fim2}'), ('#parte-4-avancado', '#parte-4')]
    casos += [(f'#parte-10-{a}', '#parte-10-' + (v[:-2] if v.endswith('-1') else v)) for a, v in le(10, False)['enderecos_antigos'].items()]
    for de, para in casos:
        pg, er = abre(c, de)
        quieto(pg)
        k = int((re.search(r'-(\d+)$', para.removeprefix(END(int(para.split('-')[1]), 'avancado' in para))) or [0, 1])[1])
        s = pg.locator(f'#passo-{k}')
        ok(end(pg) == para, f'{N} endereço {de}', (end(pg), para))
        if pg.locator('.historinha').count():
            ok(pg.evaluate(PASSOS)[max(onde(pg), 0)] == k and onde(pg) >= 0, f'{N} endereço {de}: no passo {k}', onde(pg))
        else:
            y = s.bounding_box()['y']
            ok(-5 <= y <= 130 or pg.evaluate('innerHeight+scrollY>=document.documentElement.scrollHeight-4'), f'{N} endereço {de}: no passo {k}', y)
        ok(not er, f'{N} console {de}', er[:2])
        pg.close()
    pg, er = abre(c, '#parte-11')
    ok(pg.locator('main a[href*="#parte-"]').count() >= 10, N + ' #parte-11 cai no mapa')
    pg.close()
    pg, er = abre(c, '#parte-1', 'teste=1')
    n = len(json.load(open(SITE / 'app/src/paginas/entenda/parte-teste.json', encoding='utf-8'))['slides'])
    ok(pg.locator('section[id^=passo-]').count() in (n + 1, n + 2), N + ' ?teste=1', pg.locator('section[id^=passo-]').count())
    ok(not pg.evaluate(FORA_DA_TELA), N + ' ?teste=1 cabe', pg.evaluate(FORA_DA_TELA))
    ok(not er, N + ' ?teste=1 console', er[:2])
    pg.close()
    pg, er = abre(c, '#parte-2', 'lang=en')
    ok(pg.evaluate('document.documentElement.lang') == 'en' and pg.locator('.doca .principal').inner_text().strip() == 'Start', N + ' ?lang=en')
    pg.close()
    c.close()

    # mapa
    c = novo()
    pg, er = abre(c)
    hs = pg.locator('main ol a[href*="#parte-"]').evaluate_all(r'l=>l.map(a=>a.getAttribute("href").match(/#parte-(\d+)/)[1])')
    ok(set(hs) == {str(i) for i in range(1, 11)}, N + ' mapa: 10 lugares', hs)
    ok(not pg.evaluate(FORA_DA_TELA), N + ' mapa cabe', pg.evaluate(FORA_DA_TELA))
    m = pg.evaluate("[...document.querySelectorAll('main a[href*=\"#parte-\"]')].map(a=>a.getBoundingClientRect()).filter(r=>r.width&&(r.width<44||r.height<44)).length")
    ok(m == 0, N + ' mapa: alvos de 44 px', m)
    for i in (7, 3):
        pg.locator(f'main a[href*="#parte-{i}"]').first.click()
        pg.locator('.doca .principal').wait_for()
        quieto(pg)
        ok(end(pg) == f'#parte-{i}' and onde(pg) == 0, f'{N} mapa abre a parada {i} no começo', (end(pg), onde(pg)))
        pg.go_back()
        quieto(pg)
        ok(end(pg) == '', N + ' Voltar do navegador cai no mapa', pg.url)

    # um toque em Continuar = um momento, a parada inteira; Voltar faz o caminho de volta
    pg.locator('main a[href*="#parte-7"]').first.click()
    ir, volta = pg.locator('.doca .principal'), pg.locator('.doca .lateral')
    ir.wait_for()
    quieto(pg)
    de_quem = pg.evaluate(PASSOS)
    total = len(de_quem)
    guardadas = pg.evaluate('history.length')
    for i in range(1, total):
        rotulo = ir.inner_text().strip()
        quer = 'Começar' if i == 1 else 'Pular pergunta' if pg.evaluate(f"document.querySelectorAll('.momento')[{i - 1}].matches('[data-segura]')") else 'Continuar'
        ok(rotulo == quer, f'{N} rótulo do botão no momento {i - 1}', (rotulo, quer))
        ir.click()
        quieto(pg)
        k = de_quem[i]
        ok(onde(pg) == i and end(pg) == f'#parte-7{"-" + str(k) if k > 1 else ""}', f'{N} Continuar leva ao momento {i}', (onde(pg), end(pg)))
    ok(pg.evaluate('history.length') == guardadas, N + ' andar não enche o histórico')
    for i in range(total - 2, -1, -1):
        volta.click()
        quieto(pg)
        ok(onde(pg) == i, f'{N} Voltar leva ao momento {i}', onde(pg))
    # toque dobrado não atravessa uma pergunta
    q = next(i for i in range(1, total) if pg.evaluate(f"document.querySelectorAll('.momento')[{i}].matches('[data-segura]')"))
    pg.evaluate(f"location.replace('#parte-7-{de_quem[q - 1]}')")  # sem criar uma volta a mais no histórico
    quieto(pg)
    while onde(pg) < q - 1:
        ir.click()
        quieto(pg)
    ir.dblclick()
    quieto(pg)
    ok(onde(pg) == q, N + ' toque dobrado para na pergunta', (onde(pg), q))
    pg.locator(f'#passo-{de_quem[q]}').get_by_role('group', name='Respostas', exact=True).get_by_role('button').first.click()
    pg.wait_for_timeout(500)
    quieto(pg)  # no celular, a página sobe um pouco para a explicação caber
    ok(ir.inner_text().strip() == 'Continuar' and onde(pg) == q, N + ' depois de responder, o botão é Continuar', ir.inner_text())

    # recarregar, voltar e avançar do navegador
    aqui = end(pg)
    pg.reload()
    pg.locator('.doca .principal').wait_for()
    quieto(pg)
    ok(end(pg) == aqui and onde(pg) == q, N + ' recarregar fica no lugar', (end(pg), onde(pg)))
    pg.go_back()
    quieto(pg)
    ok(end(pg) == '' and pg.locator('main ol a[href*="#parte-"]').count() >= 10, N + ' de dentro da história, Voltar do navegador cai no mapa', pg.url)
    pg.go_forward()
    pg.locator('.doca .principal').wait_for()
    quieto(pg)
    ok(end(pg) == aqui and onde(pg) == q, N + ' Avançar volta ao mesmo passo', (end(pg), onde(pg)))

    # setas: um momento por vez, como todo gesto
    pg.evaluate("location.hash='#parte-7-3'")
    quieto(pg)
    aqui = onde(pg)
    pg.keyboard.press('ArrowRight')
    quieto(pg)
    ok(onde(pg) == aqui + 1, N + ' seta para a direita: próximo momento', (aqui, onde(pg)))
    pg.keyboard.press('ArrowLeft')
    quieto(pg)
    ok(onde(pg) == aqui and end(pg) == '#parte-7-3', N + ' seta para a esquerda: momento anterior', (onde(pg), end(pg)))

    # Saber mais: abre, rola normal, guarda no endereço e fecha no mesmo lugar
    antes = onde(pg)
    pg.locator('#abre-3:visible').first.click()
    mais = pg.locator('#mais-3')
    mais.wait_for(state='visible')
    quieto(pg)
    ok(end(pg) == '#parte-7-3-mais' and 0 <= mais.bounding_box()['y'] < h * 0.5, N + ' Saber mais abre e aparece', (end(pg), mais.bounding_box()))
    y = pg.evaluate('scrollY')
    pg.mouse.move(w * 0.4, h * 0.6)
    pg.mouse.wheel(0, 60)
    quieto(pg)
    andou = pg.evaluate('scrollY') - y
    ok(20 < andou <= 80, N + ' dentro do Saber mais a rolagem é a normal', andou)
    pg.reload()
    pg.locator('.doca .principal').wait_for()
    quieto(pg)
    ok(mais.is_visible() and end(pg) == '#parte-7-3-mais', N + ' recarregar mantém o Saber mais aberto', end(pg))
    mais.get_by_role('button', name='Fechar', exact=True).click()
    quieto(pg)
    ok(
        not mais.is_visible() and end(pg) == '#parte-7-3' and de_quem[max(onde(pg), 0)] == 3 and onde(pg) >= antes,
        N + ' fechar volta à história',
        (end(pg), onde(pg), antes),
    )

    # menu, Esc
    pg.get_by_role('button', name='Todas as páginas').click()
    m = pg.get_by_role('dialog')
    m.wait_for()
    pg.wait_for_timeout(500)
    m.get_by_role('button', name=re.compile(re.escape(le(7, False)['slides'][4]['titulo'].replace('**', '')))).first.click()
    m.wait_for(state='detached')
    quieto(pg)
    ok(re.fullmatch(r'#parte-7-[56]', end(pg)), N + ' o menu leva ao passo', end(pg))
    pg.keyboard.press('Escape')
    quieto(pg)
    ok(end(pg) == '', N + ' Esc volta ao mapa', pg.url)
    ok(not er, N + ' console do caminho', er[:3])
    pg.close()

    # progresso guardado no aparelho, inclusive o que o site antigo gravou
    fim1 = len(passos(le(1, False), False)) + 1
    pg, er = abre(c, f'#parte-1-{fim1}')
    quieto(pg)
    ok('"1":true' in (pg.evaluate("localStorage.getItem('ep-mapa-feitos')") or ''), N + ' chegar ao fim marca a parada')
    ok(end(pg) == f'#parte-1-{fim1}' and pg.locator('.doca .principal').get_attribute('href').endswith('#parte-2'), N + ' o fim oferece a próxima parada', end(pg))
    pg.wait_for_timeout(500)
    pg.locator('.doca .principal').click()
    pg.wait_for_function("location.hash==='#parte-2'")
    quieto(pg)
    ok(onde(pg) == 0, N + ' próxima parada abre no começo', onde(pg))
    mapa = lambda v: (
        pg.evaluate("v=>localStorage.setItem('ep-mapa-feitos',v)", v),
        pg.goto('about:blank'),
        pg.goto(B + '/entenda.html'),
        pg.wait_for_load_state('networkidle'),
        pg.wait_for_timeout(500),
    )
    mapa('{"1":true,"4":true}')
    t = pg.locator('main').inner_text() + ' '.join(pg.locator('main a[aria-label]').evaluate_all('l=>l.map(a=>a.getAttribute("aria-label"))'))
    ok('Continuar' in t and len(re.findall('conclu|feit|Você já', t)) >= 2, N + ' o progresso aparece no mapa', re.findall(r'\d+ de 10.{0,20}', t)[:3])
    pg.goto(B + '/entenda.html')
    mapa('isto não é json')
    ok(pg.locator('main a[href*="#parte-"]').count() >= 10, N + ' progresso estragado não derruba o mapa')
    mapa(json.dumps({str(i): True for i in range(1, 11)}))
    ok('Você completou' in pg.locator('main').inner_text() and not pg.evaluate(FORA_DA_TELA), N + ' mapa completo', pg.evaluate(FORA_DA_TELA))
    pg.close()

    # trilha avançada: ida e volta
    pg, er = abre(c, f'#parte-10-{len(passos(le(10, False), False)) + 1}')
    quieto(pg)
    pg.get_by_role('button', name=re.compile('parte técnica')).last.click()
    pg.wait_for_function("location.hash==='#parte-10-avancado'")
    quieto(pg)
    ok(pg.evaluate('scrollY') < 5, N + ' vai à parte avançada', end(pg))
    pg.get_by_role('link', name='Voltar ao caminho simples').first.click()
    quieto(pg)
    ok(re.fullmatch(r'#parte-10(-\d+)?', end(pg)), N + ' volta ao caminho simples', end(pg))
    pg.close()
    c.close()

    # só com o teclado: do mapa à segunda tela da história
    c = novo()
    pg, er = abre(c)
    for _ in range(40):
        pg.keyboard.press('Tab')
        if pg.evaluate("(document.activeElement.getAttribute('href')||'').includes('#parte-1')"):
            break
    else:
        ok(False, N + ' Tab chega ao mapa')
    ok(pg.evaluate("document.activeElement.matches(':focus-visible')"), N + ' foco à vista no mapa')
    pg.keyboard.press('Enter')
    pg.locator('.doca .principal').wait_for()
    quieto(pg)
    ok(end(pg) == '#parte-1', N + ' Enter abre a parada', end(pg))
    for _ in range(40):
        pg.keyboard.press('Tab')
        if pg.evaluate("document.activeElement.matches('.doca .principal')"):
            break
    else:
        ok(False, N + ' Tab chega ao Começar')
    pg.keyboard.press('Enter')
    quieto(pg)
    ok(onde(pg) == 1, N + ' Enter em Começar anda um momento', onde(pg))
    pg.close()
    c.close()

    # menos movimento: chega na hora e nada fica se mexendo
    c = novo(reduced_motion='reduce')
    pg, er = abre(c, '#parte-7')
    pg.wait_for_timeout(600)
    pg.locator('.doca .principal').click()
    pg.wait_for_timeout(80)
    ok(onde(pg) == 1, N + ' menos movimento: troca na hora', onde(pg))
    an = pg.evaluate("document.getAnimations().filter(a=>a.playState==='running'&&(a.effect.getComputedTiming().duration||0)>50).length")
    ok(an == 0, N + ' menos movimento: nada se mexe', an)
    pg.close()
    c.close()

    # um pedaço que não carrega não apaga a página
    c = novo()
    c.route('**/CaminhoLei*', lambda r: r.abort())
    pg, er = abre(c, '#parte-6-2-mais')
    pg.locator('#mais-2').wait_for(state='visible')
    pg.wait_for_timeout(600)
    s = pg.locator('#passo-2').inner_text()
    ok(
        'O caminho de uma lei' in s and pg.locator('section[id^=passo-]').count() == len(passos(le(6, False), False)) + 1,
        N + ' joguinho que não carrega vira aviso',
        s[:200],
    )
    pg.close()
    c.close()
    c = novo()
    c.route('**/parte-5*', lambda r: r.abort())
    pg, er = abre(c, '#parte-5')
    s = pg.locator('main').inner_text()
    ok(len(s) > 40 and 'Voltar ao mapa' in s, N + ' parada que não carrega mostra aviso e saída', s[:200])
    pg.get_by_role('link', name='Voltar ao mapa').click()
    pg.wait_for_timeout(500)
    ok(pg.locator('main a[href*="#parte-"]').count() >= 10, N + ' e o mapa continua')
    pg.close()
    c.close()


def axe(b):
    for ap, w, h in (('desk', 1366, 850), ('cel', 390, 844)):
        for tema in ('claro', 'escuro'):
            c = b.new_context(viewport={'width': w, 'height': h}, locale='pt-BR', reduced_motion='reduce')
            c.add_init_script(f"localStorage.setItem('ep-tema','{tema}')")
            for hs in [''] + [f'#parte-{n}{"-avancado" if a else ""}' for n, a in TRILHAS]:
                pg, er = abre(c, hs)
                if re.fullmatch(r'#parte-\d+(-avancado)?', hs) and pg.locator('.historinha').count():
                    pg.evaluate(AXE)
                    r = pg.evaluate("axe.run(document).then(r=>r.violations.map(v=>v.id+' '+v.nodes[0].html.slice(0,160)))")
                    ok(not r, f'[axe {ap} {tema}] {hs} dobrada', r)
                    pg.evaluate(
                        """async()=>{const n=document.querySelectorAll('.detalhes').length;for(let k=1;k<=n;k++){location.hash='HS-'+k+'-mais';await new Promise(r=>setTimeout(r,500))}}""".replace(
                            'HS', hs
                        )
                    )
                    ok(pg.locator('.detalhes:visible').count() == pg.locator('.detalhes').count() > 8, '[axe] detalhes abertos', pg.locator('.detalhes:visible').count())
                if not hs:
                    pg.get_by_role('button', name='Ver em lista').click()
                    pg.wait_for_timeout(300)
                pg.evaluate(
                    "async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=innerHeight){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)}"
                )
                pg.wait_for_timeout(300)
                pg.evaluate(
                    "()=>{const c=[...document.querySelectorAll('main button')];c.filter(b=>/De onde veio/.test(b.textContent)).forEach(b=>b.click());c.filter(b=>/Virar e saber/.test(b.textContent)).filter((_,i)=>i%2).forEach(b=>b.click());document.querySelectorAll('[role=group][aria-label=Respostas]').forEach(g=>g.querySelector('button').click())}"
                )
                pg.wait_for_timeout(700)
                pg.evaluate(AXE)
                r = pg.evaluate(
                    "axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}).then(r=>r.violations.map(v=>v.id+' ×'+v.nodes.length+' '+v.nodes[0].html.slice(0,160)+' || '+(v.nodes[0].any[0]?.message||'').slice(0,160)))"
                )
                ok(not r, f'[axe {ap} {tema}] {hs or "mapa"}', r)
                if hs in ('', '#parte-6'):
                    if hs:
                        pg.get_by_role('button', name='Todas as páginas').click()
                        pg.wait_for_timeout(500)
                        r = pg.evaluate("axe.run(document).then(r=>r.violations.map(v=>v.id+' '+v.nodes[0].html.slice(0,160)))")
                        ok(not r, f'[axe {ap} {tema}] menu', r)
                pg.close()
            c.close()


with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    if 'conteudo' in MODOS:
        for en in (False, True):
            for ap, w, h in (('desk', 1366, 850), ('cel', 390, 844), ('mini', 320, 640)):
                c = b.new_context(viewport={'width': w, 'height': h}, locale='pt-BR', has_touch=ap != 'desk', reduced_motion='reduce')
                confere(c, en, ap)
                c.close()
    if 'comportamento' in MODOS:
        for t in (('desk', 1366, 850), ('cel', 390, 844)):
            comportamento(b, *t)
    if 'axe' in MODOS:
        axe(b)
    b.close()
print(f'{bons} certos, {len(ruins)} errados')
sys.exit(bool(ruins))
