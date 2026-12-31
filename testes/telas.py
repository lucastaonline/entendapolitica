"""As telas do site, no computador e no celular: o que cada botão faz, endereços antigos, números contra os dados, teclado, inglês e axe.

Uso: python testes/telas.py [comportamento|axe] [simples|brasil|estado|votos|cargos|ferramentas|fontes|desenhos|desenhos2]
"""

import json, re, sys, traceback
from playwright.sync_api import sync_playwright
from apoio import B, SITE, axe as le_axe

AXE = le_axe()
qual = next((a for a in sys.argv[1:] if a in ('comportamento', 'axe')), '')

NOME_AL = json.load(open(SITE / 'dados/estados/AL.json', encoding='utf-8'))['governador']['nome']
ruins = []
bons = 0


def ok(c, nome, extra=''):
    global bons
    if c:
        bons += 1
    else:
        ruins.append(f'{nome} {extra}')
        print('FALHOU', nome, extra)


def vigia(pg, er):
    pg.on(
        'console',
        lambda m: (
            er.append(m.text[:160]) if m.type in ('error', 'warning') and 'tse.jus.br' not in (m.text + str(m.location)) and 'ERR_BLOCKED_BY_ORB' not in m.text else None
        ),
    )
    pg.on('pageerror', lambda e: er.append('PE ' + str(e)[:160]))


TELAS = {'aparelho': [('desk', 1366, 850), ('cel', 390, 844)]}


def abre(c, u, extra=''):
    pg = c.new_page()
    er = []
    vigia(pg, er)
    a, _, h = u.partition('#')
    pg.goto(B + a + (('&' if '?' in a else '?') + extra.lstrip('&') if extra else '') + ('#' + h if h else ''))
    pg.wait_for_load_state('networkidle')
    pg.wait_for_timeout(400)
    return pg, er


foco = lambda pg: pg.evaluate(
    "(document.activeElement.getAttribute('aria-label')||document.activeElement.textContent||document.activeElement.id||document.activeElement.tagName).trim().slice(0,60)"
)
dobras = lambda pg: (pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"), pg.wait_for_timeout(500))


def filtrar(pg):
    x = pg.get_by_role('button', name=re.compile('^Filtrar'))
    for b in x.all():
        if b.is_visible() and b.get_attribute('aria-expanded') == 'false':
            b.click()
            pg.wait_for_timeout(300)


def comportamento(c, ap):
    n = f'[{ap}]'
    # Brasil: Senado, gaveta pelo clique, Esc, foco, voltar
    pg, er = abre(c, '/brasil.html#senado')
    alvo = pg.locator('main a[href*="pessoa.html?id="]:visible').filter(has_text=re.compile(r'\w')).nth(2)
    nome = alvo.inner_text().strip()
    alvo.click()
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.wait_for_timeout(500)
    ok('ver=' in pg.url, n + ' gaveta no endereço')
    ok(nome in g.inner_text(), n + ' gaveta mostra a pessoa', nome)
    dentro = pg.evaluate("!!document.activeElement.closest('[role=dialog]')")
    ok(dentro, n + ' foco dentro da gaveta')
    for _ in range(25):
        pg.keyboard.press('Tab')
    ok(pg.evaluate("!!document.activeElement.closest('[role=dialog]')"), n + ' Tab não sai da gaveta')
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(600)
    ok(g.count() == 0 and 'ver=' not in pg.url, n + ' Esc fecha a gaveta')
    ok(foco(pg) == nome, n + ' foco volta ao nome', foco(pg))
    alvo.click()
    g.wait_for()
    pg.go_back()
    pg.wait_for_timeout(600)
    ok(g.count() == 0 and '#senado' in pg.url, n + ' Voltar fecha a gaveta')
    alvo.click()
    g.wait_for()
    pg.wait_for_timeout(400)
    g.get_by_role('link', name=re.compile('Ver o perfil completo')).click()
    pg.wait_for_url('**/pessoa.html**')
    pg.wait_for_timeout(500)
    ok(pg.locator('h1').inner_text().strip() == nome, n + ' perfil completo', pg.locator('h1').inner_text())
    pg.go_back()
    pg.wait_for_timeout(600)
    ok('brasil.html' in pg.url, n + ' Voltar do perfil')
    ok(not er, n + ' console senado', str(er[:3]))
    pg.close()
    # Câmara: filtros
    pg, er = abre(c, '/brasil.html#camara')
    corpo = lambda: pg.locator('main').inner_text()
    ok('513' in corpo(), n + ' 513 deputados')
    uf = pg.locator('select[aria-label="Estado"]')
    uf.select_option('AC')
    pg.wait_for_timeout(300)
    ok('8 pessoas' in corpo() or '8 de' in corpo(), n + ' filtro do Acre = 8', re.findall(r'\d+ (?:pessoas|de).{0,20}', corpo())[:2])
    ok('uf=AC' in pg.url, n + ' estado no endereço')
    uf.select_option('')
    pg.wait_for_timeout(200)
    if ap == 'cel':
        pg.locator('select[aria-label="Partido"]').select_option('PSOL')
    else:
        pg.get_by_role('button', name=re.compile(r'^PSOL')).first.click()
    pg.wait_for_timeout(300)
    ok('partido=PSOL' in pg.url, n + ' partido no endereço')
    ok('13' in corpo(), n + ' PSOL = 13')
    cx = pg.locator('input[type=search]:visible').first
    cx.fill('zzzz')
    pg.wait_for_timeout(300)
    ok('Ninguém' in corpo(), n + ' ninguém com esse nome')
    cx.fill('')
    pg.goto(B + '/brasil.html#camara')
    pg.wait_for_load_state('networkidle')
    pg.locator('input[type=search]:visible').first.fill('erika')
    pg.wait_for_timeout(300)
    ok('Erika' in corpo(), n + ' busca por nome')
    ok(not er, n + ' console câmara', str(er[:3]))
    pg.close()
    # plenário pelo teclado
    pg, er = abre(c, '/brasil.html#camara')
    s = pg.get_by_role('slider')
    s.focus()
    a = s.get_attribute('aria-valuetext')
    pg.keyboard.press('ArrowRight')
    b = s.get_attribute('aria-valuetext')
    ok(a != b, n + ' setas no plenário')
    pg.keyboard.press('Enter')
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.wait_for_timeout(500)
    ok(b.split(',')[0] in g.inner_text(), n + ' Enter abre a pessoa', b)
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(500)
    ok(pg.evaluate("document.activeElement.getAttribute('role')") == 'slider', n + ' foco volta ao plenário')
    pg.close()
    # votação na janela
    pg, er = abre(c, '/brasil.html#votacoes')
    pg.locator('main a[href*="votacao.html"]:visible').first.click()
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.wait_for_timeout(900)
    cxg = g.bounding_box()
    vp = pg.viewport_size
    if ap == 'cel':
        ok(cxg['width'] >= 389 and cxg['height'] >= 840, n + ' votação em tela cheia', str(cxg))
    else:
        ok(abs((cxg['x'] + cxg['width'] / 2) - vp['width'] / 2) < 12, n + ' votação no centro', str(cxg))
    g.get_by_role('button', name='Ver quem votou o quê').click()
    pg.wait_for_timeout(600)
    g.get_by_role('tab', name='Por partido').click()
    pg.wait_for_timeout(300)
    ok(g.get_by_role('tabpanel').inner_text().find('MDB') >= 0, n + ' por partido')
    g.get_by_role('tab', name='Por pessoa').click()
    g.locator('input[type=search]').fill('adolfo')
    pg.wait_for_timeout(300)
    ok('Adolfo' in g.inner_text() or 'Ninguém' in g.inner_text(), n + ' procurar na votação')
    g.locator('input[type=search]').fill('')
    g.locator('li a').first.click()
    pg.wait_for_timeout(900)
    ok('ver=vot' not in pg.url and g.count() == 1, n + ' votação abre a pessoa', pg.url)
    pg.go_back()
    pg.wait_for_timeout(900)
    ok('ver=vot' in pg.url and g.count() == 1, n + ' Voltar para a votação', pg.url)
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(600)
    if g.count():
        pg.keyboard.press('Escape')
        pg.wait_for_timeout(600)
    ok(g.count() == 0, n + ' Esc fecha a votação')
    ok(not er, n + ' console votação', str(er[:3]))
    pg.close()
    # busca Ctrl+K
    pg, er = abre(c, '/')
    pg.keyboard.press('Control+k')
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.keyboard.type('equador')
    pg.wait_for_timeout(1500)
    ok('Rio Grande do Norte' in g.inner_text(), n + ' busca acha Equador', g.inner_text()[:80])
    pg.keyboard.press('Enter')
    pg.wait_for_url('**/cidade.html**')
    pg.wait_for_timeout(900)
    tx = pg.locator('main').inner_text()
    ok('Equador' in tx and 'Pedro Neto' in tx and 'interino' in tx and 'Cargo vago' in tx, n + ' Equador: interino e vago')
    ok('Eleição de 2024' in tx and 'cassado' in tx, n + ' Equador: aviso da cassação')
    ok(pg.locator('main a[href*="tse.jus.br"]').count() > 0, n + ' Equador: link do TSE')
    # as fontes agrupadas abrem
    pg.get_by_role('button', name=re.compile(r'^\d+ fontes$')).first.click()
    pg.wait_for_timeout(300)
    ok(pg.locator('[data-slot=popover-content] a').count() > 1, n + ' fontes abrem')
    pg.keyboard.press('Escape')
    # trocar cidade e mandato
    pg.get_by_role('button', name='Trocar cidade').click()
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.keyboard.type('salvador')
    pg.wait_for_timeout(900)
    g.get_by_role('option', name=re.compile('Bahia|BA')).first.click()
    pg.wait_for_timeout(1200)
    ok('2927408' in pg.url and 'Bruno Reis' in pg.locator('main').inner_text(), n + ' troca para Salvador', pg.url)
    pg.locator('select[aria-label="Mandato"]').select_option('2017')
    pg.wait_for_timeout(1500)
    ok('mandato=2017' in pg.url and 'eleito em 2016' in pg.locator('main').inner_text(), n + ' mandato 2017')
    pg.go_back()
    pg.wait_for_timeout(900)
    ok('Equador' in pg.locator('h1').inner_text(), n + ' Voltar para Equador', pg.locator('h1').inner_text())
    ok(not er, n + ' console cidade', str(er[:3]))
    pg.close()
    # perfil: listas longas
    pg, er = abre(c, '/pessoa.html?id=dep-204560')
    pg.get_by_role('tab', name='Votações').click()
    pg.wait_for_timeout(500)
    m = pg.get_by_role('button', name=re.compile('Mostrar mais'))
    q0 = pg.locator('main li').count()
    m.last.click()
    pg.wait_for_timeout(300)
    ok(pg.locator('main li').count() > q0, n + ' mostrar mais')
    ok(pg.locator('input[type=checkbox]:visible').count() == 0, n + ' sem checkbox comum')
    ok(not er, n + ' console perfil', str(er[:3]))
    pg.close()
    # inglês
    pg, er = abre(c, '/brasil.html#senado')
    pg.get_by_role('button', name='Switch to English').click()
    pg.wait_for_timeout(1200)
    ok('lang=en' in pg.url and pg.evaluate('document.documentElement.lang').startswith('en'), n + ' inglês no endereço', pg.url)
    tx = pg.locator('body').inner_text()
    ok('Senate' in tx and 'City' in tx and 'Senado' not in tx.replace('Senado Federal', ''), n + ' textos em inglês')
    pg.get_by_role('button', name='Mudar para português').click()
    pg.wait_for_timeout(500)
    ok('lang=en' not in pg.url, n + ' volta ao português')
    pg.close()
    # endereços curtos e fora do escopo
    for de, para in (('/brasil.html?layout=3', 'brasil.html'), ('/votacao.html?casa=camara&id=2579088-28', '/votacao.html?casa=camara&id=2579088-28')):
        pg, er = abre(c, de)
        ok(para in pg.url.replace('%3A', ':'), n + ' endereço ' + de, pg.url)
        pg.close()
    for ibge, diz in (('3109303', 'suplementar'), ('5300108', 'Distrito Federal'), ('9999999', 'Não encontramos')):
        pg, er = abre(c, '/cidade.html?ibge=' + ibge)
        ok(diz.lower() in pg.locator('main').inner_text().lower(), n + ' cidade ' + ibge)
        pg.close()
    pg, er = abre(c, '/cidade.html?ibge=2703759&mandato=1997')
    ok('ainda não era um município' in pg.locator('main').inner_text(), n + ' cidade que não existia')
    pg.close()


def desenhos(c, ap):
    n = f'[{ap}]'
    corpo = lambda: pg.locator('main').inner_text()
    po = lambda: pg.locator('[data-slot=popover-content]')
    pg = c.new_page()
    er = []
    vigia(pg, er)
    pg.goto(B + '/')
    pg.goto(B + '/brasil.html')
    pg.wait_for_load_state('networkidle')
    pg.wait_for_timeout(500)
    # Governo: 38 blocos, um toque explica, Esc devolve o foco, busca, lista
    b = pg.locator('section[aria-labelledby=ministerios] ul button:visible, section[aria-labelledby=ministerios] ol button:visible')
    ok(b.count() == 38, n + ' 38 ministérios', str(b.count()))
    nomes = [x.split('\n')[0] for x in b.all_inner_texts()]
    b.nth(3).click()
    po().wait_for()
    pg.wait_for_timeout(400)
    tx = po().inner_text()
    ok('Fonte' in tx or 'fontes' in tx, n + ' ministério tem fonte', tx[:80])
    po().get_by_role('button', name=re.compile('fontes')).or_(po().locator('a[href^=http]')).first.is_visible() or ok(False, n + ' ministério tem link')
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(400)
    ok(po().count() == 0 and foco(pg).startswith(nomes[3][:8]), n + ' Esc volta ao bloco', foco(pg) + ' / ' + nomes[3])
    b.nth(4).focus()
    pg.keyboard.press('Enter')
    pg.wait_for_timeout(400)
    ok(po().count() == 1, n + ' Enter abre o bloco')
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(300)
    se = pg.locator('.saiba:visible')
    ok(se.count() >= 1, n + ' setas')
    se.first.click()
    pg.wait_for_timeout(400)
    ok('4 anos' in po().inner_text() and ' fontes' in po().inner_text(), n + ' seta explica e tem fonte')
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(300)
    cx = pg.locator('section[aria-labelledby=ministerios] input')
    cx.fill('saude')
    pg.wait_for_timeout(400)
    ok(
        '1 encontrado' in pg.locator('section[aria-labelledby=ministerios] [role=status]').inner_text().replace('encontrados', 'encontrado'),
        n + ' busca acende a Saúde',
        pg.locator('section[aria-labelledby=ministerios] [role=status]').inner_text(),
    )
    cx.fill('')
    pg.get_by_role('radio', name='Lista').click()
    pg.wait_for_timeout(500)
    ok(
        'modo=lista' in pg.url and pg.locator('section[aria-labelledby=ministerios] a[href*="pessoa.html"], section[aria-labelledby=ministerios] tr').count() > 10,
        n + ' ver em lista',
    )
    pg.get_by_role('radio', name='Desenho').click()
    pg.wait_for_timeout(400)
    ok('modo=' not in pg.url, n + ' volta ao desenho')
    ok(not er, n + ' console governo', str(er[:3]))
    pg.close()
    # plenário: três desenhos
    for casa, tot, q in (('camara', 513, (257, 257, 308)), ('senado', 81, (41, 41, 49))):
        pg, er = abre(c, '/brasil.html#' + casa)
        pg.wait_for_timeout(1500)
        s = pg.get_by_role('slider')
        ok(int(s.get_attribute('aria-valuemax')) == tot, n + f' {casa}: {tot} cadeiras', s.get_attribute('aria-valuemax'))
        s.focus()
        pg.keyboard.press('End')
        pg.wait_for_timeout(100)
        ok(s.get_attribute('aria-valuenow') == str(tot), n + ' End vai à última')
        pg.keyboard.press('Escape')
        pg.get_by_role('radio', name='De que estado?').click()
        pg.wait_for_timeout(1800)
        s = pg.get_by_role('slider')
        ok('por=estado' in pg.url and s.get_attribute('aria-valuemax') == '27', n + f' {casa}: mapa com 27', str(s.get_attribute('aria-valuemax')))
        s.focus()
        pg.keyboard.press('Home')
        pg.keyboard.press('ArrowRight')
        pg.wait_for_timeout(150)
        v = s.get_attribute('aria-valuetext')
        pg.keyboard.press('Enter')
        pg.wait_for_timeout(500)
        ok('uf=AL' in pg.url and 'Alagoas' in v, n + ' Enter filtra o estado', v + ' ' + pg.url)
        ok(
            re.search(r'\b%d (?:pessoas|de)' % (9 if casa == 'camara' else 3), corpo()) is not None,
            n + ' tabela acompanha o mapa',
            str(re.findall(r'\d+ (?:pessoas|de).{0,14}', corpo())[:2]),
        )
        pg.keyboard.press('Enter')
        pg.wait_for_timeout(400)
        ok('uf=' not in pg.url, n + ' Enter de novo tira o filtro')
        # tocar no mapa (Bahia)
        pg.evaluate('scrollTo(0,0)')
        bx = s.bounding_box()
        k = pg.evaluate("1")
        pg.get_by_role('radio', name='Quantos votos precisa?').click()
        pg.wait_for_timeout(1500)
        ok(pg.get_by_role('slider').count() == 0 and pg.locator('main [role=img]').count() >= 1, n + ' votos: vira imagem com texto')
        for nome, x in zip(('Lei comum', 'Lei complementar', 'Mudar a Constituição'), q):
            pg.get_by_role('radio', name=nome).click()
            pg.wait_for_timeout(350)
            al = pg.locator('main [aria-live=polite]').first.inner_text()
            ok(str(x) in al and pg.locator('main [aria-live=polite] a, main [aria-live=polite] button').count() > 0, n + f' {casa}: {nome} = {x}, com fonte', al[:60])
        pg.go_back()
        pg.wait_for_timeout(600)
        ok(not er, n + f' console {casa}', str(er[:3]))
        pg.close()
    pg, er = abre(c, '/brasil.html?mandato=2019#camara')
    pg.wait_for_timeout(1200)
    ok(
        pg.get_by_role('radio', name='Quantos votos precisa?').count() == 0 and pg.get_by_role('slider').count() == 1,
        n + ' mandato passado: desenho sem os votos',
        pg.url,
    )
    ok(not er, n + ' console mandato passado', str(er[:3]))
    pg.close()
    # clicar numa cadeira
    pg, er = abre(c, '/brasil.html#camara')
    pg.wait_for_timeout(1600)
    s = pg.get_by_role('slider')
    pg.evaluate('scrollTo(0,0)')
    bx = s.bounding_box()
    X = bx['x'] + bx['width'] * 0.5
    Y = bx['y'] + bx['height'] * (0.42 if ap == 'desk' else 0.4)
    if ap == 'desk':
        pg.mouse.move(X, Y)
        pg.wait_for_timeout(200)
        nome = s.get_attribute('aria-valuetext').split(',')[0]
        pg.mouse.click(X, Y)
    else:
        pg.touchscreen.tap(X, Y)
        pg.wait_for_timeout(400)
        nome = s.get_attribute('aria-valuetext').split(',')[0]
        ok('ver=' not in pg.url and pg.get_by_role('link', name=nome).count() >= 1, n + ' o primeiro toque mostra a pessoa', nome)
        pg.locator('a[tabindex="-1"]').filter(has_text=nome).first.click()
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.wait_for_timeout(500)
    ok(nome in g.inner_text(), n + ' cadeira abre a pessoa', nome)
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(500)
    if ap == 'desk':
        x = pg.locator('main button[aria-pressed]').filter(has_text=re.compile(r'^PT\s*\d')).first
        x.click()
        pg.wait_for_timeout(400)
        ok('partido=PT' in pg.url and x.get_attribute('aria-pressed') == 'true', n + ' nome do partido no desenho filtra', pg.url)
    ok(not er, n + ' console cadeira', str(er[:3]))
    pg.close()
    # pessoa: cada parte abre a aba já filtrada, e Voltar volta
    pg, er = abre(c, '/pessoa.html?id=dep-204560')
    pg.wait_for_timeout(700)
    P = pg.evaluate("fetch('/dados/pessoas/dep-204560.json').then(r=>r.json())")
    r = (lambda l: {'total': len(l), **{k: sum(x['status'] == k for x in l) for k in ('andando', 'lei')}})(
        [x for x in P['propostas']['lista'] if x['data'] >= '2023-02-01']
    )
    v = P['votacoes']['resumo']
    for nome, k in (('apresentada', 'total'), ('em discussão', 'andando'), ('lei\\.$', 'lei')):
        dobras(pg)
        pg.get_by_role('button', name=re.compile(nome)).first.click()
        pg.wait_for_timeout(700)
        tx = corpo()
        ok('prop-papel=todas' in pg.url and '#propostas' in pg.url, n + ' folhas abrem as propostas', pg.url)
        ok(re.search(r'\b%d propostas?' % r[k], tx) is not None, n + f' {nome} = {r[k]}', str(re.findall(r'\d+ propostas?', tx)))
        pg.go_back()
        pg.wait_for_timeout(700)
        ok(pg.get_by_role('tab', name='Resumo').get_attribute('aria-selected') == 'true' and 'prop-' not in pg.url, n + ' Voltar volta ao resumo', pg.url)
    dobras(pg)
    pg.get_by_role('button', name=re.compile(r'^Não')).first.click()
    pg.wait_for_timeout(700)
    ok('voto=N' in pg.url and str(v['Não']) in corpo(), n + ' cubos abrem as votações', pg.url)
    pg.get_by_role('tab', name='Resumo').click()
    pg.wait_for_timeout(500)
    dobras(pg)
    m = pg.get_by_role('button', name=re.compile(r'^Aluguel de carro'))
    m.scroll_into_view_if_needed()
    m.click()
    pg.wait_for_timeout(400)
    ok('Locação' in po().inner_text() and 'R$' in po().inner_text(), n + ' moedas mostram o nome oficial')
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(300)
    pg.evaluate('scrollTo(0,0)')
    h = pg.locator('section[aria-label="Tempo no cargo"] button')
    ok(h.count() == len(P['mandatosAnteriores']) + 1, n + ' linha do tempo')
    h.first.focus()
    pg.keyboard.press('Enter')
    pg.wait_for_timeout(400)
    ok('2019' in po().inner_text() and po().locator('a').count() > 0, n + ' mandato com data e fonte', po().inner_text()[:80])
    pg.keyboard.press('Escape')
    ok(not er, n + ' console pessoa', str(er[:3]))
    pg.close()
    # total negativo fingido: o número não aparece
    pg = c.new_page()
    er = []
    vigia(pg, er)

    def finge(rt):

        j = rt.fetch().json()
        j['gastos']['total'] = -1234.5
        rt.fulfill(json=j)

    pg.route('**/dados/pessoas/dep-204560.json*', finge)
    pg.goto(B + '/pessoa.html?id=dep-204560')
    pg.wait_for_load_state('networkidle')
    pg.wait_for_timeout(700)
    dobras(pg)
    tx = corpo()
    ok('conferindo' in tx.lower() and not re.search(r'[-−]\s?R\$|R\$\s?[-−]', tx), n + ' gasto negativo escondido')
    ok(pg.locator('main a[href*="camara.leg.br"]').count() > 0, n + ' gasto: link oficial')
    pg.close()
    for id, diz in (('vp-alckmin', 'não apresenta'), ('pres-lula', 'leis assinadas'), ('dep-74090', '1991'), ('dep-220715', '1.690')):
        pg, er = abre(c, '/pessoa.html?id=' + id)
        pg.wait_for_timeout(500)
        dobras(pg)
        ok(diz in corpo(), n + ' ' + id)
        ok(not er, n + ' console ' + id, str(er[:2]))
        pg.close()
    # inglês
    for u in ('/brasil.html', '/brasil.html?por=votos#camara', '/pessoa.html?id=sen-5672'):
        pg, er = abre(c, u, '&lang=en')
        pg.wait_for_timeout(700)
        tx = corpo()
        ok(
            not re.search(r'\b(Votos|Folha|Cada|Fonte|Gastos|Quem|Ministério da)\b', tx),
            n + ' inglês ' + u,
            str(re.findall(r'.{0,25}\b(?:Votos|Folha|Cada|Fonte|Gastos|Quem|Ministério da)\b.{0,25}', tx)[:3]),
        )
        ok(not er, n + ' console en ' + u, str(er[:2]))
        pg.close()
    # alvos de toque
    if ap == 'cel':
        for u in ('/brasil.html', '/brasil.html#camara', '/brasil.html?por=votos#camara', '/pessoa.html?id=dep-204560'):
            pg, er = abre(c, u)
            pg.wait_for_timeout(900)
            r = pg.evaluate(
                r"[...document.querySelectorAll('main button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<44||r.width<24)&&!/^\s*\d+ (fontes|sources)/.test(e.textContent)}).map(e=>(e.getAttribute('aria-label')||e.textContent).slice(0,30)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))"
            )
            ok(not r, n + ' toque de 44 px ' + u, str(r[:6]))
            pg.close()


def desenhos2(c, ap):
    """Telas 4 a 7: Início, Cidade, STF, Votações e a janela da votação."""
    n = f'[{ap}]'
    corpo = lambda: pg.locator('main').inner_text()
    po = lambda: pg.locator('[data-slot=popover-content]')

    def blocos(sel, quais, nome, fonte=True):
        for q in quais:
            b = pg.locator(sel).get_by_role('button', name=q, exact=True).first
            b.focus()
            pg.keyboard.press('Enter')
            pg.wait_for_timeout(450)
            ok(po().count() == 1, n + f' {nome}: Enter abre {q}')
            tx = po().inner_text() if po().count() else ''
            if fonte:
                ok(
                    'onte' in tx and (po().locator('a[href^=http]').count() > 0 or po().get_by_role('button', name=re.compile('fontes')).count() > 0),
                    n + f' {nome}: {q} tem fonte',
                    tx[:90],
                )
            pg.keyboard.press('Escape')
            pg.wait_for_timeout(350)
            ok(foco(pg) == q, n + f' {nome}: foco volta a {q}', foco(pg))

    # Início
    pg, er = abre(c, '/')
    pg.evaluate('localStorage.clear()')
    pg.close()
    pg, er = abre(c, '/')
    b = pg.locator('main ul button.bloco')
    nomes = [b.nth(i).get_attribute('aria-label') for i in range(b.count())]
    ok(b.count() >= 7, n + ' início: blocos dos poderes', str(nomes))
    b.first.click()
    pg.wait_for_timeout(500)
    ok(po().count() == 1 and len(po().inner_text()) > 20, n + ' início: bloco explica')
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(300)
    for k in ('Brasil', 'Cidade'):
        ok(pg.locator('main').get_by_role('link', name=re.compile(k)).count() > 0, n + ' início: leva a ' + k)
    pg.locator('main').locator('a[href*="brasil.html"]').first.click()
    pg.wait_for_timeout(700)
    ok('brasil.html' in pg.url, n + ' início: Brasil abre', pg.url)
    pg.go_back()
    pg.wait_for_timeout(700)
    ok(pg.locator('main ul button.bloco').count() >= 7, n + ' início: Voltar')
    ok(not er, n + ' console início', str(er[:3]))
    pg.close()
    # Cidade: blocos, setas, câmara desenhada
    pg, er = abre(c, '/cidade.html?ibge=2927408')
    pg.wait_for_timeout(600)
    blocos('section[aria-labelledby=cuida]', ('Creches e escolas', 'Polícias Militar e Civil', 'Prefeitura', 'Câmara Municipal'), 'cidade')
    se = pg.locator('.saiba:visible')
    ok(se.count() == 2, n + ' cidade: dois Saber mais', str(se.count()))
    se.first.click()
    pg.wait_for_timeout(400)
    ok('onte' in po().inner_text(), n + ' cidade: seta tem fonte')
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(300)
    s = pg.get_by_role('slider')
    ok(s.get_attribute('aria-valuemax') == '43', n + ' Salvador: 43 cadeiras', s.get_attribute('aria-valuemax'))
    s.focus()
    pg.keyboard.press('ArrowRight')
    v = s.get_attribute('aria-valuetext').split(',')[0]
    pg.keyboard.press('Enter')
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.wait_for_timeout(500)
    ok(v in g.inner_text(), n + ' cidade: Enter abre o vereador', v)
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(500)
    ok(g.count() == 0, n + ' cidade: Esc fecha')
    ok(not er, n + ' console cidade', str(er[:3]))
    pg.close()
    for ibge, q in (('3126307', 7), ('1200013', 9), ('3550308', 55)):
        pg, er = abre(c, '/cidade.html?ibge=' + ibge)
        pg.wait_for_timeout(400)
        s = pg.get_by_role('slider')
        ok(s.count() == 1 and s.get_attribute('aria-valuemax') == str(q), n + f' cidade {ibge}: {q} cadeiras')
        ok(not er, n + ' console ' + ibge, str(er[:2]))
        pg.close()
    for ibge, diz in (('1600303', 'interino'), ('3543006', 'interin'), ('2605459', 'Fernando de Noronha'), ('5300108', 'Distrito Federal')):
        pg, er = abre(c, '/cidade.html?ibge=' + ibge)
        pg.wait_for_timeout(300)
        ok(diz in corpo(), n + f' cidade {ibge}: {diz}')
        ok(not er, n + ' console ' + ibge, str(er[:2]))
        pg.close()
    pg, er = abre(c, '/pessoa.html?id=ver-2501807-150002104258')
    pg.wait_for_timeout(700)
    dobras(pg)
    ok('Mandato terminou em' in corpo() and 'já terminou' in corpo(), n + ' vereadora com mandato encerrado')
    ok(not er, n + ' console vereadora', str(er[:2]))
    pg.close()
    # STF
    pg, er = abre(c, '/brasil.html#judiciario')
    pg.wait_for_timeout(500)
    b = pg.locator('main button[aria-pressed]:visible').filter(has_not_text='Layout')
    S = pg.evaluate("fetch('/dados/stf.json').then(r=>r.json())")
    ok(b.count() == 11, n + ' STF: 11 cadeiras', str(b.count()))
    b.nth(4).focus()
    pg.keyboard.press('Enter')
    pg.wait_for_timeout(400)
    nome = b.nth(4).get_attribute('aria-label')
    ok(b.nth(4).get_attribute('aria-pressed') == 'true' and nome in pg.locator('main [role=status]').first.text_content(), n + ' STF: escolher muda o caminho', nome)
    dobras(pg)
    pg.wait_for_timeout(600)
    for m in S['ministros']:
        ok(m['nome'] in corpo(), n + ' STF: ' + m['nome'] + ' na linha do tempo')
    vz = pg.get_by_role('button', name=re.compile('Cadeira vazia'))
    ok(vz.count() == 1, n + ' STF: cadeira vazia')
    vz.click()
    pg.wait_for_timeout(400)
    tv = corpo()
    i = tv.find('Messias')
    ok('Araújo Messias' in tv and '34' in tv, n + ' STF: indicação rejeitada', tv[max(0, i - 200) : i + 500])
    ok(not er, n + ' console STF', str(er[:3]))
    pg.close()
    # Votações
    pg, er = abre(c, '/brasil.html#votacoes')
    pg.wait_for_timeout(1200)
    ok('Ver quem votou o quê' in corpo(), n + ' votações: a última')
    dobras(pg)
    pg.wait_for_timeout(500)
    q0 = pg.locator('main li a[href*="votacao.html"]').count()
    pg.get_by_role('button', name=re.compile('Mostrar mais')).last.click()
    pg.wait_for_timeout(600)
    ok(pg.locator('main li a[href*="votacao.html"]').count() > q0, n + ' votações: mostrar mais')
    pg.get_by_role('radio', name='Senado').click()
    pg.wait_for_timeout(500)
    hs = pg.eval_on_selector_all('main ul li a[href*="votacao.html"]:not(details *)', 'x=>x.map(a=>a.href)')
    ok(hs and all('senado' in h for h in hs), n + ' votações: só o Senado', str(hs[:2]))
    pq = pg.locator('details').filter(has_text='Por que algumas votações não aparecem?').last.inner_text()
    ok('secreta' in pq and 'simbólica' in pq and 'onte' in pq, n + ' votações: simbólica e secreta')
    pg.get_by_role('radio', name='Lista').click()
    pg.wait_for_timeout(600)
    ok('modo=lista' in pg.url and 'As últimas votações' in corpo(), n + ' votações: lista', pg.url)
    pg.get_by_role('radio', name='Desenho').click()
    pg.wait_for_timeout(500)
    ok('modo=' not in pg.url, n + ' votações: desenho')
    ok(not er, n + ' console votações', str(er[:3]))
    pg.close()

    # janela da votação
    def janela(id, casa='camara'):
        pg, er = abre(c, f'/brasil.html?ver=vot:{casa}:{id}#votacoes')
        g = pg.get_by_role('dialog')
        g.wait_for()
        pg.wait_for_timeout(1500)
        return pg, er, g, None

    for id, casa, diz in (('2119881-454', 'camara', '308'), ('7136', 'senado', '41'), ('2579088-28', 'camara', '257')):
        pg, er, g, _ = janela(id, casa)
        ok(diz in g.inner_text(), n + f' votação {id}: precisava de {diz}')
        ok(not er, n + ' console ' + id, str(er[:3]))
        pg.close()
    pg, er, g, _ = janela('2394478-15')
    dobras(pg)
    pg.wait_for_timeout(1500)
    tx = g.inner_text()
    ok('é um requerimento' in tx, n + ' votação de tipo sem caminho: explica o que é')
    ok('257' not in tx.split('Por pessoa')[0] and '308' not in tx.split('Por pessoa')[0], n + ' sem quórum: não inventa')
    pg.close()
    pg, er, g, _ = janela('2119881-454')
    g.locator('button').filter(has_text=re.compile(r'Não$')).first.click()
    pg.wait_for_timeout(700)
    lin = g.get_by_role('tabpanel').inner_text()
    ok('Não' in lin, n + ' torre filtra as pessoas', lin[:80])
    g.get_by_role('tab', name='Por partido').click()
    pg.wait_for_timeout(500)
    cols = g.get_by_role('tabpanel').locator('li button')
    sg = [x.split('\n')[0] for x in cols.all_inner_texts()]
    ok(len(sg) > 10 and sg == sorted(sg, key=lambda s: s.lower().replace('ã', 'a').replace('ç', 'c')), n + ' partidos de A a Z', str(sg))
    cols.nth(3).focus()
    pg.keyboard.press('Enter')
    pg.wait_for_timeout(600)
    ok(
        g.get_by_role('tab', name='Por pessoa').get_attribute('aria-selected') == 'true' and sg[3] in g.get_by_role('tabpanel').inner_text(),
        n + ' partido abre as pessoas',
        sg[3],
    )
    k = g.locator('a[href*="votacao.html"]')
    if k.count():
        u = pg.url
        k.first.click()
        pg.wait_for_timeout(1500)
        ok(pg.url != u and g.count() == 1, n + ' caminho leva a outra votação', pg.url)
        pg.go_back()
        pg.wait_for_timeout(900)
        ok(pg.url == u, n + ' Voltar à votação anterior', pg.url)
    else:
        print('  (sem outra votação no caminho)')
    ok(not er, n + ' console janela', str(er[:3]))
    pg.close()
    # inglês
    for u in ('/', '/cidade.html?ibge=2927408', '/brasil.html#judiciario', '/brasil.html#votacoes', '/brasil.html?ver=vot:camara:2119881-454#votacoes'):
        pg, er = abre(c, u, '&lang=en')
        pg.wait_for_timeout(1200)
        tx = pg.locator('[role=dialog]').inner_text() if 'ver=' in u else corpo()
        a = re.findall(r'.{0,25}\b(?:Votos|Cada|Fonte|Quem|Toque|Precisava|Prefeito|Vereador(?:es)?|Cadeira|Ver como)\b.{0,25}', tx)
        ok(not a, n + ' inglês ' + u, str(a[:3]))
        ok(not er, n + ' console en ' + u, str(er[:2]))
        pg.close()
    if ap == 'cel':
        for u in ('/', '/cidade.html?ibge=2927408', '/brasil.html#judiciario', '/brasil.html#votacoes', '/brasil.html?ver=vot:camara:2119881-454#votacoes'):
            pg, er = abre(c, u)
            pg.wait_for_timeout(1200)
            r = pg.evaluate(
                r"[...document.querySelectorAll((document.querySelector('[role=dialog]')?'[role=dialog]':'main')+' button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<44||r.width<24)&&!/^\s*\d+ (fontes|sources)/.test(e.textContent)}).map(e=>(e.getAttribute('aria-label')||e.textContent).slice(0,30)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))"
            )
            ok(not r, n + ' toque de 44 px ' + u, str(r[:6]))
            pg.close()
    # sem animação quando a pessoa pede
    c2 = c.browser.new_context(viewport=pg.viewport_size, locale='pt-BR', reduced_motion='reduce')
    for u in ('/', '/cidade.html?ibge=2927408', '/brasil.html#judiciario', '/brasil.html#votacoes', '/brasil.html?ver=vot:camara:2119881-454#votacoes'):
        pg, er = abre(c2, u)
        pg.wait_for_timeout(300)
        r = pg.evaluate(
            "document.getAnimations().filter(a=>a.playState==='running'&&(a.effect.getComputedTiming().duration||0)>20).map(a=>a.animationName||a.transitionProperty)"
        )
        ok(not r, n + ' movimento reduzido ' + u, str(r[:4]))
        pg.close()
    c2.close()


def cargos(c, ap):
    # itens da história que não são eleição (posse no STF e em ministério, quem assumiu, mandato sem candidatura) já deixaram a página em branco
    n = f'[{ap}]'
    for i, diz in (
        ('stf-edson-fachin', 'Tomou posse em 16/06/2015'),
        ('min-saude', 'Ministros não são eleitos'),
        ('pref-1200013', 'Era vice-prefeito e tomou posse'),
        ('pres-lula', 'Exerceu o mandato'),
        ('vp-alckmin', 'Exerceu o mandato'),
        ('dep-73801', 'Exerceu o mandato'),
    ):
        pg, er = abre(c, f'/pessoa.html?id={i}#historico')
        pg.wait_for_timeout(900)
        [x.click() for x in pg.get_by_role('button', name=re.compile('Mostrar os outros')).all()]
        pg.wait_for_timeout(200)
        tx = pg.locator('main').inner_text()
        ok(diz in tx and not er, n + ' história de ' + i, str(er[:2]) + tx[-300:])
        pg.close()
    for v in ('p:dep-204560', 'stf:stf-edson-fachin', 'min:min-saude'):
        pg, er = abre(c, '/brasil.html?ver=' + v)
        g = pg.get_by_role('dialog')
        g.wait_for()
        pg.wait_for_timeout(900)
        ok('não encontrada' not in g.inner_text() and not er, n + ' endereço antigo ver=' + v, g.inner_text()[:80])
        pg.keyboard.press('Escape')
        pg.wait_for_timeout(500)
        ok('ver=' not in pg.url, n + ' fecha ver=' + v)
        pg.close()
    # governadores e deputados estaduais: o nome e o cargo moram em estados/<UF>.json, não em pessoas/<id>.json
    for i, nome, cargo in (
        ('gov-PA', 'Hana Ghassan', 'Governadora'),
        ('gov-AL', NOME_AL, 'Governador'),
        ('vgov-BA', '', 'Vice-governador'),
        ('dest-PB-150001621667', 'Tião Gomes', 'Deputado estadual'),
        ('dest-DF-70001596100', 'Chico Vigilante', 'Deputado distrital'),
    ):
        for u in ('/pessoa.html?id=' + i, '/brasil.html?ver=' + i):
            pg, er = abre(c, u)
            a = pg.get_by_role('dialog') if 'ver=' in u else pg.locator('main')
            a.wait_for()
            pg.wait_for_timeout(900)
            tx = a.inner_text()
            ok(nome in tx and cargo in tx and 'Não deu para carregar' not in tx and not er, n + ' ' + u, str(er[:2]) + tx[:200])
            pg.close()
    pg, er = abre(c, '/pessoa.html')
    pg.wait_for_timeout(500)
    ok('Não encontramos' in pg.locator('h1').inner_text(), n + ' perfil sem id avisa')
    pg.close()


def estado(c, ap):
    """Página do estado: mapa, endereços antigos, partes, filtros, mandatos, gaveta."""
    n = f'[estado {ap}]'
    corpo = lambda: pg.locator('main').inner_text()
    parte = lambda: pg.locator(PARTES + '[aria-current=true]').inner_text().strip()
    pg, er = abre(c, '/estado.html')
    pg.wait_for_timeout(500)
    ufs = pg.locator('svg a[href*="uf="]:not([aria-hidden])')
    ok(ufs.count() == 27, n + ' mapa tem 27 estados', str(ufs.count()))
    ufs.first.focus()
    a = foco(pg)
    pg.keyboard.press('ArrowRight')
    d = foco(pg)
    ok(a != d and d, n + ' setas andam no mapa', a + ' > ' + d)
    pg.keyboard.press('Enter')
    pg.wait_for_url('**uf=*')
    pg.wait_for_timeout(600)
    ok(pg.locator('h1').inner_text().strip()[:3] == d[:3], n + ' Enter abre o estado', d + ' ' + pg.locator('h1').inner_text())
    pg.go_back()
    pg.wait_for_timeout(500)
    pg.locator('main input').first.fill('para')
    pg.wait_for_timeout(300)
    pg.keyboard.press('Enter')
    pg.wait_for_timeout(700)
    ok(pg.locator('h1').inner_text().strip() == 'Pará', n + ' escrever abre o Pará', pg.url)
    ok(not er, n + ' console mapa', str(er[:2]))
    pg.close()
    for h, q in {
        'governo': 'Governo',
        'qa-governo': 'Governo',
        'quem-assume': 'Governo',
        'estaduais': 'Assembleia',
        'qa-assembleia': 'Assembleia',
        'qa-casa-est': 'Assembleia',
        'senadores': 'Em Brasília',
        'federais': 'Em Brasília',
        'qa-casa-fed': 'Em Brasília',
        'votacoes': 'Votações',
        'cidade': 'Cidades',
    }.items():
        pg, er = abre(c, '/estado.html?uf=BA#' + h)
        ok(parte() == q and not er, n + ' #' + h, parte() + str(er[:1]))
        pg.close()
    pg, er = abre(c, '/estado.html?cidade=2927408')
    pg.wait_for_timeout(600)
    ok('cidade.html?ibge=2927408' in pg.url, n + ' ?cidade= leva à cidade', pg.url)
    pg.close()
    pg, er = abre(c, '/estado.html?uf=DF#cidade')
    ok('não é dividido' in corpo() and pg.locator(PARTES).count() == 4, n + ' DF sem cidades')
    pg.close()
    pg, er = abre(c, '/estado.html?uf=BA')
    for x in ('Assembleia', 'Em Brasília', 'Votações', 'Cidades'):
        pg.locator(PARTES, has_text=x).click()
        pg.wait_for_timeout(500)
        ok(parte() == x, n + ' parte ' + x)
    pg.get_by_role('link', name='Ver a capital, Salvador').click()
    pg.wait_for_timeout(700)
    ok('ibge=2927408' in pg.url, n + ' capital')
    pg.go_back()
    pg.wait_for_timeout(500)
    pg.go_back()
    pg.wait_for_timeout(500)
    ok(parte() == 'Votações', n + ' Voltar volta uma parte', parte())
    pg.close()
    pg, er = abre(c, '/estado.html?uf=BA&partido=PSD#estaduais')
    pg.wait_for_timeout(500)
    m = re.search(r'\d+ de \d+', corpo())
    ok(m and '63 pessoas, em' not in corpo(), n + ' filtro de partido no endereço', m and m.group(0))
    alvo = pg.locator('main tbody a').first
    nome = alvo.inner_text().strip()
    alvo.click()
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.wait_for_timeout(800)
    ok(nome in g.inner_text() and 'ver=' in pg.url, n + ' gaveta do deputado', nome)
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(500)
    ok('ver=' not in pg.url and nome in foco(pg), n + ' Esc devolve o foco', foco(pg))
    ok(not er, n + ' console gaveta', str(er[:2]))
    pg.close()
    pg, er = abre(c, '/estado.html?uf=SP&mandato=2027#senadores')
    pg.wait_for_timeout(500)
    pg.get_by_role('link', name='André do Prado').first.click()
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.wait_for_timeout(900)
    ok(
        'André do Prado' in g.inner_text() and 'não encontrada' not in g.inner_text().lower() and not er,
        n + ' senador eleito na gaveta',
        g.inner_text()[:200] + str(er[:2]),
    )
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(500)
    pg.locator('main input').first.fill('telhada')
    pg.wait_for_timeout(500)
    pg.get_by_role('link', name='Coronel Telhada').first.click()
    g.wait_for()
    pg.wait_for_timeout(900)
    ok('Coronel Telhada' in g.inner_text() and 'não encontrada' not in g.inner_text().lower() and not er, n + ' e26 na gaveta', g.inner_text()[:200] + str(er[:2]))
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(500)
    pg.get_by_role('button', name=re.compile('^Trocar')).click()
    pg.get_by_role('dialog').wait_for()
    pg.keyboard.type('acre')
    pg.wait_for_timeout(400)
    pg.keyboard.press('Enter')
    pg.wait_for_timeout(900)
    ok('uf=AC' in pg.url and 'mandato=2027' in pg.url and parte() == 'Em Brasília', n + ' trocar de estado guarda mandato e parte', pg.url)
    pg.get_by_role('link', name='Voltar para hoje').click()
    pg.wait_for_timeout(700)
    ok('mandato' not in pg.url and parte() == 'Em Brasília', n + ' voltar para hoje', pg.url)
    pg.close()
    pg, er = abre(c, '/estado.html?uf=RN#votacoes')
    pg.wait_for_timeout(700)
    ok('Ainda não dá' not in corpo() and not er, n + ' votações do RN', str(er[:2]))
    pg.close()
    pg, er = abre(c, '/estado.html?uf=BA&lang=en')
    ok('Governor' in corpo() and 'Governador' not in corpo(), n + ' inglês')
    pg.close()


def selo2026(c, ap):
    """A mesma regra para todos: o selo de 2026 no cartão de quem está no cargo é o do arquivo (ou nenhum, se não há)."""
    ler = lambda a: json.loads((SITE / 'dados' / a).read_text(encoding='utf-8'))
    ini = {'reeleito': 'Reeleit', 'nao-eleito': 'Não eleit', 'suplente': 'Suplente em'}
    casos = {'/brasil.html': [ler('executivo.json')[k] for k in ('presidente', 'vice')]}
    for f in sorted((SITE / 'dados/estados').glob('*.json')):
        d = ler(f'estados/{f.name}')
        casos[f'/estado.html?uf={f.stem}'] = [d[k] for k in ('governador', 'vice') if (d.get(k) or {}).get('nome')]
    casos['/estado.html?uf=PE#senadores'] = [x for x in ler('senado.json')['membros'] if x['uf'] == 'PE']
    casos['/cidade.html?ibge=2403103'] = [ler('cidades/RN/2403103.json')['vice']]
    pg, er = abre(c, '/')
    for u, gente in casos.items():
        pg.goto(B + u)
        for p in gente:
            e = p.get('eleicao2026') or {}
            s = e.get('situacao')
            quer = '' if s in (None, 'nao-concorreu') else e['txt'] if s == 'eleito' else ini[s]
            cartao = pg.locator('main .group:has([data-slot=badge], a)').filter(has=pg.get_by_role('link', name=p['nome'])).first
            try:
                cartao.wait_for()
                l = cartao.locator('[data-slot=badge]')
                tem = l.first.inner_text() if l.count() and l.first.is_visible() else ''
            except Exception as x:
                tem = 'sem cartão ' + str(x)[:80]
            ok(tem.startswith(quer) and bool(tem) == bool(quer), f'[selo2026 {ap}] {u} {p["nome"]}', f'{quer!r} na tela: {tem!r}')
    ok(not er, f'[selo2026 {ap}] console', str(er[:2]))
    pg.close()


def votos(c, ap):
    '''votacoes.html, votacao.html, votos das Assembleias e Câmaras Municipais, orientações, filtros no endereço.'''
    n = f'[votos {ap}]'
    corpo = lambda: pg.locator('main').inner_text()
    res = lambda: pg.locator('main [role=status]').inner_text()
    pg, er = abre(c, '/votacoes.html')
    L = pg.locator('#todas ul > li')
    L.first.wait_for()
    t0 = res()
    ok(L.count() == 30 and 'Mostrando 30 de 1.' in t0, n + ' começa com 30', t0)
    pg.get_by_role('button', name='Mostrar mais 30').click()
    pg.wait_for_timeout(300)
    ok(L.count() == 60, n + ' mostra mais 30')
    pg.get_by_role('button', name=re.compile('^2024')).click()
    pg.wait_for_timeout(300)
    a = res()
    ok('ano=2024' in pg.url and a != t0 and L.count() == 30 and pg.locator('select[aria-label="Ano"]').input_value() == '2024', n + ' tocar num ano filtra', a)
    pg.get_by_role('button', name=re.compile('^Mudança no texto')).click()
    pg.wait_for_timeout(300)
    ok('cat=mudanca' in pg.url and all('Mudança no texto' in x for x in L.all_inner_texts()), n + ' tocar num tipo filtra')
    filtrar(pg)
    pg.locator('select[aria-label="Casa"]').select_option('senado')
    pg.locator('select[aria-label="Resultado"]').select_option('rejeitado')
    pg.wait_for_timeout(300)
    ok(L.count() > 0 and all('Senado' in x and '2024' in x for x in L.all_inner_texts()), n + ' quatro filtros juntos', res())
    pg.get_by_role('button', name='Limpar').click()
    pg.wait_for_timeout(300)
    ok('?' not in pg.url and res() == t0, n + ' limpar', pg.url)
    cx = pg.locator('#todas input[type=search]')
    cx.fill('pec 45')
    pg.wait_for_timeout(500)
    ok(
        'q=pec+45' in pg.url and L.count() > 0 and all(re.search(r'(PEC|Constituição)\D{0,12}45\b', x) for x in L.all_inner_texts()),
        n + ' procura PEC 45',
        res() + ' ' + pg.url,
    )
    cx.fill('zzzz')
    pg.wait_for_timeout(500)
    ok('Nenhuma votação' in res() and L.count() == 0, n + ' nada encontrado')
    cx.fill('pec 45')
    pg.wait_for_timeout(500)
    nome = L.first.locator('a').inner_text()
    L.first.locator('a').click()
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.wait_for_timeout(1200)
    ok('q=pec' in pg.url and 'ver=vot' in pg.url.replace('%3A', ':') and nome in g.inner_text(), n + ' linha abre a janela sem perder o filtro', pg.url)
    # filtros da lista de votos: ficam no endereço e somem ao fechar
    g.get_by_role('button', name='Ver quem votou o quê').click()
    pg.wait_for_timeout(600)
    g.locator('select').nth(1).select_option('PT')
    pg.wait_for_timeout(300)
    ok('quem-partido=PT' in pg.url and re.search(r'Mostrando|pessoas', g.inner_text()), n + ' filtro de partido no endereço', pg.url)
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(700)
    ok(
        g.count() == 0 and 'quem-' not in pg.url and 'q=pec' in pg.url and foco(pg) == nome,
        n + ' fechar limpa só os filtros da janela e devolve o foco',
        pg.url + ' ' + foco(pg),
    )
    pg.goto(B + '/votacoes.html?casa=camara&ano=2025&cat=principal&res=aprovado&lixo=1&ano2=x')
    L.first.wait_for()
    ok(
        pg.locator('select[aria-label="Tipo de votação"]').input_value() == 'principal' and all('Câmara' in x and '2025' in x for x in L.all_inner_texts()),
        n + ' endereço com filtros',
    )
    pg.goto(B + '/votacoes.html?casa=zebra&ano=1800')
    L.first.wait_for()
    ok(res() == t0, n + ' filtro que não existe é ignorado', res())
    for h in ('nominal', 'categorias', 'fontes', 'todas'):
        q2, _ = abre(c, '/votacoes.html#' + h)
        q2.locator('#todas li').first.wait_for()
        q2.wait_for_timeout(600)
        y = q2.evaluate(f"document.getElementById('{h}').getBoundingClientRect().top")
        ok(-20 < y < 600 and (h == 'fontes' or y < 200), n + ' âncora #' + h, str(y))
        q2.close()
    ok(not er, n + ' console votacoes', str(er[:3]))
    pg.close()
    # página da votação
    pg, er = abre(c, '/votacao.html?casa=camara&id=2119881-454&quem-voto=Não#quem')
    pg.wait_for_timeout(1500)
    dobras(pg)
    tp = pg.get_by_role('tabpanel').inner_text()
    ok('121' in tp and 'Não' in tp, n + ' filtro antigo quem-voto', tp[:120])
    ok(pg.locator('h1').count() == 1 and 'PEC 26/2026' in pg.locator('h1').inner_text(), n + ' título da página: o número do registro', pg.locator('h1').inner_text())
    ok('guarda esta votação na página da PEC 287/2016' in corpo() or 'andaram no mesmo processo' in corpo(), n + ' diz em que página a votação está')
    ok(pg.locator('main img').count() > 20, n + ' rostos na lista')
    for h, txt in (
        ('partidos', 'AVANTE'),
        ('orientacoes', 'O que cada liderança pediu?'),
        ('resultado', 'Precisava de 308'),
        ('fontes', 'De onde vêm estes dados?'),
        ('o-que', 'PEC 26/2026'),
    ):
        pg.goto(B + '/votacao.html?casa=camara&id=2119881-454#' + h)
        pg.reload()
        pg.wait_for_timeout(1800)
        r = pg.evaluate("h=>{const e=document.getElementById(h);return e&&[e.getBoundingClientRect().top,e.innerText.slice(0,4000)]}", h)
        ok(r and r[0] < 450 and txt in r[1], n + ' âncora da votação #' + h, str(r and r[0]))
    pg.goto(B + '/votacao.html?casa=camara&id=2119881-454#orientacoes')
    pg.reload()
    pg.wait_for_timeout(1500)
    tx = corpo()
    ok('Governo' in tx and 'Oposição' in tx and 'Fdr PT-PCdoB-PV' in tx, n + ' orientação do governo e dos blocos')
    pg.get_by_role('link', name='Todas as votações').first.click()
    pg.wait_for_timeout(700)
    ok('/votacoes.html' in pg.url, n + ' volta para todas')
    ok(not er, n + ' console votacao', str(er[:3]))
    pg.close()
    pg, er = abre(c, '/votacao.html?casa=camara&id=2345378-38')
    pg.wait_for_timeout(900)
    dobras(pg)
    ok('Sim 327' in corpo() and 'Sim 337' in corpo(), n + ' aviso de placar diferente')
    pg.close()
    pg, er = abre(c, '/votacao.html?casa=senado&id=7136')
    pg.wait_for_timeout(900)
    dobras(pg)
    ok('Quem presidia a sessão: Davi Alcolumbre' in corpo() and 'Não compareceu' in corpo(), n + ' Senado: quem presidia e os motivos')
    pg.close()
    pg, er = abre(c, '/votacao.html?casa=senado&id=6704#partidos')
    pg.wait_for_timeout(1500)
    ok('não publicou orientações' in corpo(), n + ' sem orientação: diz')
    pg.close()
    for u in ('/votacao.html', '/votacao.html?casa=camara&id=nao-existe', '/votacao.html?casa=zebra&id=1'):
        pg, er = abre(c, u)
        ok('Não encontramos essa votação' in corpo() or 'Faltou dizer qual votação' in corpo(), n + ' votação que não existe ' + u)
        pg.close()
    # Assembleia e Câmara Municipal
    for u, lugar in (('/estado.html?uf=RN#votacoes', 'Assembleia Legislativa'), ('/cidade.html?ibge=1100015', 'Câmara Municipal de Alta Floresta')):
        pg, er = abre(c, u)
        pg.wait_for_timeout(900)
        dobras(pg)
        a = pg.locator('main a[href*="vl%3A"], main a[href*="vl:"]')
        a = a.locator('visible=true')
        a.first.wait_for()
        a.first.focus()
        pg.keyboard.press('Enter')
        g = pg.get_by_role('dialog')
        g.wait_for()
        pg.wait_for_timeout(1200)
        tx = g.inner_text()
        ok('ver=vl:' in pg.url.replace('%3A', ':') and lugar in tx and 'Quem votou o quê?' in tx, n + ' votação local ' + lugar, pg.url)
        g.get_by_role('button', name='Ver quem votou o quê').click()
        pg.wait_for_timeout(600)
        g.get_by_role('tab', name='Por partido').click()
        pg.wait_for_timeout(500)
        g.get_by_role('tabpanel').locator('li button').first.click()
        pg.wait_for_timeout(500)
        ok('quem-partido=' in pg.url and g.get_by_role('tab', name='Por pessoa').get_attribute('aria-selected') == 'true', n + ' local: partido abre as pessoas')
        g.get_by_role('tabpanel').locator('li a').first.click()
        pg.wait_for_timeout(1200)
        ok('ver=vl' not in pg.url and g.count() == 1 and 'perfil completo' in g.inner_text().lower(), n + ' local: abre a pessoa', pg.url)
        pg.go_back()
        pg.wait_for_timeout(900)
        ok('ver=vl' in pg.url and g.count() == 1, n + ' local: Voltar')
        pg.keyboard.press('Escape')
        pg.wait_for_timeout(700)
        ok(g.count() == 0, n + ' local: Esc')
        ok(not er, n + ' console local ' + lugar, str(er[:3]))
        pg.close()
    pg, er = abre(c, '/estado.html?uf=RN&ver=vl:nao-existe#votacoes')
    ok('Não encontramos essa votação' in pg.get_by_role('dialog').inner_text(), n + ' local que não existe')
    pg.close()
    for u in ('/votacoes.html', '/votacao.html?casa=senado&id=7136', '/votacao.html?casa=camara&id=2119881-454#orientacoes', '/estado.html?uf=RN#votacoes'):
        pg, er = abre(c, u, '&lang=en')
        pg.wait_for_timeout(900)
        tx = pg.evaluate("()=>{const m=document.querySelector('main').cloneNode(true);m.querySelectorAll('[lang=pt-BR]').forEach(e=>e.remove());return m.innerText}")
        tx = tx.replace('Votação nominal no portal', '')
        a = re.findall(r'.{0,25}\b(?:Votos|Cada|Quem|Toque|Todos|Todas|Mostrando|Sim|Não|Orientação|Partido|Votação)\b.{0,20}', tx)
        ok(not a, n + ' inglês ' + u, str(a[:4]))
        pg.close()


def brasil(b, ap, w, h):
    '''outro mandato e 2027 no Brasil, cadeira vazia, ministério de antes, STF em partes, cidade em partes.'''
    n = f'[brasil {ap}]'

    def vai(u, extra='', relogio=None):
        c = limpo(b, ap, w, h)
        er = []
        pg = c.new_page()
        vigia(pg, er)
        if relogio:
            pg.clock.set_fixed_time(relogio)
        pg.goto(B + u)
        pg.locator('h1').first.wait_for()
        pg.wait_for_timeout(1500)
        return c, pg, er, pg.locator('main').inner_text()

    def topo(pg, i):
        return pg.evaluate("i=>{const e=document.getElementById(i);return e?e.getBoundingClientRect().top:null}", i)

    # endereços antigos do Brasil
    for h_, aba in (
        ('executivo', 'Governo'),
        ('senado', 'Senado'),
        ('camara', 'Câmara'),
        ('judiciario', 'STF'),
        ('votacoes', 'Votações'),
        ('qa-presidente', 'Governo'),
        ('qa-senado', 'Senado'),
        ('qa-casa-sen', 'Senado'),
        ('qa-camara', 'Câmara'),
        ('qa-casa-cam', 'Câmara'),
        ('stf-turmas', 'STF'),
    ):
        c, pg, er, tx = vai('/brasil.html#' + h_)
        a = pg.locator('main a[aria-current]:visible', has_text=aba)
        ok(a.count() >= 1 and not er, n + ' #' + h_, pg.url + str(er[:2]))
        if h_.startswith('qa-'):
            ok('mandato=2027' in pg.url, n + ' #' + h_ + ' leva a 2027', pg.url)
        c.close()
    for h_ in ('stf-como', 'stf-turmas', 'stf-ministros', 'stf-trabalho'):
        c, pg, er, tx = vai('/brasil.html#' + h_)
        y = topo(pg, h_)
        ok(y is not None and -40 < y < h * 0.6 and not er, n + ' âncora #' + h_, str(y) + str(er[:2]))
        c.close()
    c, pg, er, tx = vai('/brasil.html#procurar')
    ok(pg.get_by_role('dialog').count() == 1, n + ' #procurar abre a busca')
    c.close()
    # STF
    c, pg, er, tx = vai('/brasil.html#judiciario')
    ok('tribunal mais alto' in tx and 'não são eleitos' in tx, n + ' STF: o que é', tx[:200])
    dobras(pg)
    pg.wait_for_timeout(600)
    tx = pg.locator('main').inner_text()
    ok('CCJ' in tx and '20 Sim e 7 Não' in tx, n + ' STF: votação na CCJ')
    ok('1ª Turma' in tx and '2ª Turma' in tx, n + ' STF: turmas')
    c.close()
    c, pg, er, tx = vai('/brasil.html?ver=stf:vaga-0#judiciario')
    g = pg.get_by_role('dialog')
    g.wait_for()
    ok('Barroso' in g.inner_text() and 'Messias' in g.inner_text() and not er, n + ' cadeira vazia na gaveta', g.inner_text()[:200])
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(600)
    ok(g.count() == 0 and 'ver=' not in pg.url, n + ' cadeira vazia fecha')
    c.close()
    # outro mandato
    c, pg, er, tx = vai('/brasil.html?mandato=2015#executivo')
    ok('O que mudou durante o mandato' in tx and 'Ministros de Dilma Rousseff' in tx and 'Ministros de Michel Temer' in tx, n + ' 2015: dois governos')
    ok('2015 a 2018' in tx.replace('de 2015', '2015') or '2015' in tx, n + ' 2015: diz o mandato')
    x = pg.locator('#os-ministros button.bloco').first
    x.click()
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.wait_for_timeout(600)
    ok('minh' in pg.url and re.search(r'\d{4}', g.inner_text()) and re.search(r'fonte', g.inner_text(), re.I), n + ' 2015: ministério abre com datas e fonte', pg.url)
    u = pg.url
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(600)
    ok(g.count() == 0, n + ' 2015: fecha')
    ok(not er, n + ' 2015 console', str(er[:2]))
    c.close()
    c, pg, er, tx = vai(u.replace(B, ''))
    ok(pg.get_by_role('dialog').count() == 1 and not er, n + ' ministério pelo endereço')
    c.close()
    c, pg, er, tx = vai('/brasil.html?mandato=2015&ver=minh:9.99#executivo')
    ok(pg.get_by_role('dialog').count() == 1 and not er, n + ' ministério que não existe não quebra', str(er[:2]))
    c.close()
    for h_ in ('judiciario', 'votacoes'):
        c, pg, er, tx = vai('/brasil.html?mandato=2019#' + h_)
        ok(re.search('hoje|agora', tx) and not er, n + ' 2019 em #' + h_ + ' avisa que é de hoje')
        c.close()
    # 2027
    for h_, txt in (('executivo', 'toma'), ('senado', '2027'), ('camara', '2027')):
        c, pg, er, tx = vai('/brasil.html?mandato=2027#' + h_)
        ok(txt in tx and 'TSE' in tx and not er, n + ' 2027 #' + h_, tx[:150] + str(er[:2]))
        c.close()
    c, pg, er, tx = vai('/brasil.html?mandato=2027', relogio='2027-01-10T12:00:00-03:00')
    ok(not er and len(tx) > 300, n + ' relógio em 10/1/2027: Brasil 2027', str(er[:2]) + tx[:200])
    c.close()
    c, pg, er, tx = vai('/brasil.html', relogio='2027-01-10T12:00:00-03:00')
    ok(not er and len(tx) > 300, n + ' relógio em 10/1/2027: Brasil hoje', str(er[:2]))
    ls = pg.locator('select[aria-label="Mandato"]').first.locator('option').all_inner_texts()
    ok(ls[:2] == ['2027 a 2030 (quem ainda vai assumir)', '2027 a 2030 (agora)'], n + ' 10/1/2027: quem assume em fevereiro tem nome próprio na lista', str(ls[:3]))
    c.close()
    c, pg, er, tx = vai('/brasil.html', relogio='2027-02-10T12:00:00-03:00')
    ls = pg.locator('select[aria-label="Mandato"]').first.locator('option').all_inner_texts()
    ok(ls[:2] == ['2027 a 2030 (agora)', '2023 a 2026'] and not er, n + ' 10/2/2027: 2027 é o mandato de agora e 2023 vira passado', str(ls[:3]) + str(er[:2]))
    c.close()
    c, pg, er, tx = vai('/brasil.html?mandato=2023', relogio='2027-02-10T12:00:00-03:00')
    er = [x for x in er if '404' not in x]  # a lista de ministros desse mandato ainda não existe
    ok('Você está vendo o passado' in tx and 'Lula' in tx and not er, n + ' 10/2/2027: o mandato de 2023 mostra quem foi eleito', tx[:200] + str(er[:2]))
    ok('Não deu para carregar' not in tx, n + ' 10/2/2027: sem lista de ministros, a página diz isso sem parecer erro', tx[:900])
    c.close()
    c, pg, er, tx = vai('/estado.html?uf=DF', relogio='2027-01-10T12:00:00-03:00')
    ok(not er and len(tx) > 300, n + ' relógio em 10/1/2027: DF', str(er[:2]))
    c.close()
    # o que é um partido, em qualquer lista
    c, pg, er, tx = vai('/brasil.html?modo=lista#senado')
    q = pg.get_by_role('button', name='O que é um partido?').first
    q.click()
    pg.wait_for_timeout(600)
    ok('grupo de pessoas' in pg.locator('body').inner_text(), n + ' o que é um partido')
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(300)
    ok(foco(pg).startswith('O que é um partido'), n + ' o que é um partido: foco volta', foco(pg))
    c.close()
    # cidade
    for h_ in ('proxima-eleicao', 'papeis'):
        for u in ('/cidade.html?ibge=2927408', '/cidade.html?ibge=5107800&mandato=2009'):
            c, pg, er, tx = vai(u + '#' + h_)
            y = topo(pg, h_)
            ok(y is not None and -60 < y < h and not er, n + ' cidade #' + h_ + ' ' + u, str(y) + str(er[:2]))
            c.close()
    c, pg, er, tx = vai('/cidade.html?ibge=5107800&mandato=2009#proxima-eleicao')
    dobras(pg)
    tx = pg.locator('main').inner_text()
    ok('E depois?' in tx and '2013 a 2016' in tx, n + ' cidade no passado: e depois')
    pg.get_by_role('link', name='Ver o mandato de 2013 a 2016').first.click()
    pg.wait_for_timeout(1200)
    ok('mandato=2013' in pg.url, n + ' cidade no passado: segue', pg.url)
    c.close()
    c, pg, er, tx = vai('/cidade.html?ibge=2927408#proxima-eleicao')
    dobras(pg)
    tx = pg.locator('main').inner_text()
    ok('E depois?' not in tx and '2028' in tx, n + ' cidade hoje: próxima eleição')
    ok('Diário Oficial' in tx, n + ' cidade: onde conferir')
    c.close()
    for u, txt in (
        ('/cidade.html?ibge=1504505', 'suplementar'),
        ('/cidade.html?ibge=2403400', 'suplementar|nova eleição|cassa'),
        ('/cidade.html?ibge=1100205', '2026'),
        ('/cidade.html?ibge=2700805&mandato=1997', 'TSE'),
        ('/cidade.html?ibge=2707503&mandato=2021', 'TSE'),
        ('/cidade.html?ibge=1301506&mandato=2001', 'TSE'),
        ('/cidade.html?ibge=3301009&mandato=1997', 'TSE'),
        ('/cidade.html?ibge=2917201&mandato=2009', 'TSE'),
    ):
        c, pg, er, tx = vai(u)
        ok(re.search(txt, tx, re.I) and not er, n + ' cidade com caso especial ' + u, str(er[:2]) + tx[:150])
        ok(not re.search(r'\b1 (?:votos|fontes|cadeiras|vereadores|pessoas)\b|undefined|NaN|\[object', tx), n + ' texto limpo ' + u)
        c.close()
    # observação do mandato na gaveta
    c, pg, er, tx = vai('/cidade.html?ibge=2501807&ver=ver-2501807-150002104258')
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.wait_for_timeout(1500)
    ok(
        re.search('mandato', g.inner_text()) and re.search('fim|terminou|acabou|renunci|cassa|deixou|suplente', g.inner_text(), re.I),
        n + ' observação do mandato na gaveta',
        g.inner_text()[:300],
    )
    c.close()
    # inglês
    for u in (
        '/brasil.html?mandato=2015&lang=en',
        '/brasil.html?lang=en#judiciario',
        '/brasil.html?mandato=2027&lang=en',
        '/cidade.html?ibge=2927408&lang=en',
        '/cidade.html?ibge=5107800&mandato=2009&lang=en',
    ):
        c, pg, er, _ = vai(u)
        tx = pg.evaluate("()=>{const m=document.querySelector('main').cloneNode(true);m.querySelectorAll('[lang=pt-BR]').forEach(e=>e.remove());return m.innerText}")
        a = re.findall(r'.{0,25}\b(?:Quem|Cada|Este mandato|Ver o|eleito|cadeira|tomou|mandato de|Toque|foram|ministros)\b.{0,25}', tx)
        ok(not a and not er, n + ' inglês ' + u, str(a[:4]) + str(er[:2]))
        c.close()


PARTES = 'main nav:not([aria-label="Antes e depois"]):not([aria-label="Você está aqui"]) a'


def fontes(b, ap, w, h):
    '''dados.html, imparcialidade.html e a página de endereço que não existe.'''
    n = f'[fontes {ap}]'

    def vai(u, larg=w):
        c = limpo(b, ap, larg, h)
        er = []
        pg = c.new_page()
        vigia(pg, er)
        r = pg.goto(B + u)
        pg.locator('h1').first.wait_for()
        pg.wait_for_timeout(1300)
        return c, pg, er, r

    for arq, ids in (
        ('/dados.html', ('fontes', 'situacao', 'autor', 'limites', 'atualizacao', 'publicos')),
        ('/imparcialidade.html', ('promessa', 'regras', 'nao-faz', 'ia', 'avisar')),
    ):
        for i in ids:
            c, pg, er, r = vai(arq + '#' + i)
            y = pg.evaluate("i=>document.getElementById(i)?.getBoundingClientRect().top??null", i)
            fundo = pg.evaluate("scrollY+innerHeight>=document.documentElement.scrollHeight-4")
            ok(y is not None and (-40 < y < h * 0.6 or fundo and y < h) and not er, n + f' {arq}#{i}', str(y) + str(er[:2]))
            c.close()
        for u in (arq, arq + '?lang=en'):
            c, pg, er, r = vai(u, 320)
            sw = pg.evaluate('document.documentElement.scrollWidth')
            ok(sw <= 320 and r.status == 200 and not er, n + ' 320 ' + u, f'{sw} {r.status} {er[:2]}')
            vazios = pg.evaluate("[...document.querySelectorAll('main a')].filter(a=>!a.getAttribute('href')||a.getAttribute('href')=='#').length")
            ok(not vazios, n + ' link vazio ' + u)
            if 'en' in u:
                tx = pg.evaluate(
                    "()=>{const m=document.querySelector('main').cloneNode(true);m.querySelectorAll('[lang=pt-BR]').forEach(e=>e.remove());return m.innerText}"
                )
                a = re.findall(r'.{0,25}\b(?:Quem|Cada|Nenhum|são|não|Todos|dados|fonte)\b.{0,25}', tx)
                ok(not a, n + ' inglês ' + u, str(a[:4]))
            c.close()
    c, pg, er, r = vai('/dados.html')
    d = pg.locator('main details')
    if d.count():
        d.first.locator('summary').click()
        ok(d.first.get_attribute('open') is not None, n + ' abre o detalhe')
    c.close()
    c, pg, er, r = vai('/isto-nao-existe.html')
    ok(r.status == 404, n + ' status 404', str(r.status))
    ok(pg.locator('meta[name=robots]').get_attribute('content').startswith('noindex'), n + ' 404 noindex')
    ok(pg.locator('main li a[href*=".html"]').count() == 4, n + ' 404 mostra os quatro caminhos')
    c.close()
    for u, t_ in (
        ('/', 'Entenda Política'),
        ('/brasil.html', 'Brasil'),
        ('/estado.html?uf=BA', 'Bahia'),
        ('/cidade.html?ibge=2927408', 'Salvador'),
        ('/pessoa.html?id=dep-204560', 'Adolfo Viana'),
        ('/votacoes.html', 'Votações'),
        ('/votacao.html?casa=senado&id=7136', '2026'),
        ('/entenda.html', 'Entenda'),
        ('/dados.html', 'dados'),
        ('/imparcialidade.html', 'imparcial'),
    ):
        c, pg, er, r = vai(u)
        ti = pg.title()
        de = pg.locator('meta[name=description]').get_attribute('content')
        ca = pg.locator('link[rel=canonical]').get_attribute('href')
        og = pg.locator('meta[property="og:image"]').get_attribute('content')
        ok(
            t_.lower() in ti.lower() and len(de) > 50 and ca.endswith(u) and og.startswith('https://') and pg.locator('meta[name=robots][content*=noindex]').count() == 0,
            n + ' cabeça ' + u,
            f'{ti} | {de} | {ca} | {og}',
        )
        c.close()


def ferramentas(b, ap, w, h):
    '''letra e leitura, ouvir, Libras, compartilhar, trilha, vizinhas, busca, aviso de idioma e contagem.'''
    n = f'[ferramentas {ap}]'
    FALSOS = """window.__ditos=[];window.__ev=[];window.__copiado='';window.gtag=(...a)=>window.__ev.push(a);
Object.defineProperty(Navigator.prototype,'share',{value:undefined,configurable:true});
Object.defineProperty(Navigator.prototype,'clipboard',{value:{writeText:async x=>{window.__copiado=x}},configurable:true});
Object.defineProperty(window,'speechSynthesis',{value:{speak(u){window.__ditos.push([u.text,u.lang]);if(window.__anda)setTimeout(()=>u.onend&&u.onend({}),5)},cancel(){window.__calou=1},getVoices:()=>[{name:'x',lang:'pt-BR',localService:true}],addEventListener(){},removeEventListener(){},resume(){},pause(){}},configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t};"""

    def vai(u, loc='pt-BR'):
        c = b.new_context(viewport={'width': w, 'height': h}, locale=loc, has_touch=ap == 'cel', color_scheme='light', reduced_motion='no-preference')
        c.set_default_timeout(12000)
        c.add_init_script(FALSOS)
        er = []
        pg = c.new_page()
        vigia(pg, er)
        pg.goto(B + u)
        pg.locator('h1').first.wait_for()
        pg.wait_for_timeout(1300)
        return c, pg, er

    painel = lambda pg: (pg.locator('header button[aria-label*=eitura]:visible').click(), pg.locator('[data-painel]').wait_for(), pg.wait_for_timeout(300))
    # letra e leitura: vale na hora, fica guardado e vale na próxima página antes de desenhar
    c, pg, er = vai('/')
    painel(pg)
    pg.locator('[data-painel]').get_by_text('Enorme').click()
    pg.wait_for_timeout(200)
    ok(pg.evaluate("getComputedStyle(document.documentElement).fontSize") == '24px', n + ' letra enorme')
    for nome, cl in (('Alto contraste', 'alto-contraste'), ('Menos movimento', 'sem-movimento'), ('Mais espaço no texto', 'espacado')):
        pg.get_by_role('switch', name=nome).click()
        ok(pg.evaluate("c=>document.documentElement.classList.contains(c)", cl), n + ' ' + nome)
    pg.goto(B + '/brasil.html')
    ok(
        pg.evaluate("document.documentElement.className").count('alto-contraste') == 1 and pg.evaluate("getComputedStyle(document.documentElement).fontSize") == '24px',
        n + ' guardado na outra página',
    )
    pg.wait_for_timeout(1200)
    dur = pg.evaluate("[...document.querySelectorAll('main .sobe')].filter(e=>parseFloat(getComputedStyle(e).animationDuration)>0.01).length")
    ok(dur == 0, n + ' menos movimento desliga as animações', str(dur))
    painel(pg)
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(300)
    ok('eitura' in foco(pg), n + ' foco volta ao botão da letra', foco(pg))
    ok(not er, n + ' console letra', str(er[:3]))
    c.close()
    # ouvir
    c, pg, er = vai('/brasil.html')
    pg.evaluate('window.__anda=0')
    bt = pg.locator('header button[aria-label*="Ouvir"]:visible')
    bt.click()
    pg.wait_for_timeout(300)
    d = pg.evaluate('window.__ditos')
    ok(len(d) >= 1 and d[0][1] == 'pt-BR', n + ' ouvir fala em português', str(d[:2]))
    ok(pg.locator('header button[aria-label*="Parar"]:visible').count() == 1, n + ' vira parar')
    pg.locator('header button[aria-label*="Parar"]:visible').click()
    ok(pg.evaluate('window.__calou') == 1 and bt.count() == 1, n + ' para de ler')
    pg.evaluate("window.__ditos=[];window.__anda=1")
    bt.click()
    pg.wait_for_timeout(1500)
    tudo = ' '.join(x[0] for x in pg.evaluate('window.__ditos'))
    ok('Lula' in tudo and 'Educação' in tudo, n + ' lê a página toda', tudo[:200])
    c.close()
    c, pg, er = vai('/brasil.html?ver=sen-5672#senado')
    g = pg.get_by_role('dialog')
    g.locator('button[aria-label*="Ouvir"]').click()
    pg.evaluate("window.__anda=1")
    pg.wait_for_timeout(400)
    d = pg.evaluate('window.__ditos')
    ok(d and 'Alan Rick' in ' '.join(x[0] for x in d), n + ' na gaveta lê a gaveta', str(d[:2]))
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(600)
    ok(pg.locator('header button[aria-label*="Parar"]').count() == 0, n + ' fechar a gaveta cala')
    c.close()
    # Libras: nada antes do toque; erro avisado; com o tradutor, abre
    c, pg, er = vai('/')
    pedidos = []
    pg.on('request', lambda r: pedidos.append(r.url) if 'vlibras' in r.url else None)
    pg.route('**/vlibras.gov.br/**', lambda r: r.abort())
    painel(pg)
    ok(not pedidos, n + ' Libras só quando pede')
    pg.get_by_role('button', name='Libras').click()
    pg.get_by_role('alert').wait_for()
    ok(pedidos, n + ' Libras pede o tradutor')
    pg.unroute('**/vlibras.gov.br/**')
    pg.route(
        '**/vlibras.gov.br/**',
        lambda r: r.fulfill(
            content_type='text/javascript',
            body="window.VLibras={Widget:class{constructor(){document.querySelector('[vw-access-button]').onclick=()=>{window.__libras=1}}}}",
        ),
    )
    pg.get_by_role('button', name='Libras').click()
    pg.wait_for_timeout(2000)
    ok(pg.evaluate('window.__libras') == 1, n + ' Libras abre')
    c.close()
    # compartilhar
    c, pg, er = vai('/pessoa.html?id=dep-204560')
    painel(pg)
    pg.get_by_role('button', name='Compartilhar esta página').click()
    g = pg.get_by_role('dialog', name='Compartilhar esta página')
    g.wait_for()
    hs = g.locator('a').evaluate_all('l=>l.map(a=>decodeURIComponent(a.href))')
    ok(len(hs) == 3 and all('pessoa.html?id=dep-204560' in x and 'utm_medium=compartilhar' in x for x in hs), n + ' links de compartilhar', str(hs))
    g.get_by_role('button', name='Copiar o endereço').click()
    pg.wait_for_timeout(200)
    ok(
        'id=dep-204560' in pg.evaluate('window.__copiado') and g.get_by_role('button', name='Endereço copiado').count() == 1,
        n + ' copia',
        pg.evaluate('window.__copiado'),
    )
    ok(any(x[1] == 'compartilhar_abriu' for x in pg.evaluate('window.__ev')), n + ' conta o compartilhar')
    ok(not er, n + ' console compartilhar', str(er[:2]))
    c.close()
    # trilha, voltar para a lista e foco
    c, pg, er = vai('/pessoa.html?id=dep-204560')
    ok(pg.get_by_role('button', name='Voltar para a lista').count() == 0, n + ' sem lista, sem voltar')
    tr = pg.get_by_role('navigation', name='Você está aqui')
    ok(tr.locator('a:visible').count() >= 1, n + ' trilha da pessoa')
    c.close()
    c, pg, er = vai('/cidade.html?ibge=2927408')
    pg.locator('main a[href*="pessoa.html"]:visible').first.click()
    pg.wait_for_timeout(900)
    g = pg.get_by_role('dialog')
    if g.count():
        g.get_by_role('link', name=re.compile('Ver o perfil completo')).click()
    pg.wait_for_url('**/pessoa.html**')
    pg.wait_for_timeout(900)
    v = pg.get_by_role('button', name='Voltar para a lista')
    ok(v.count() == 1, n + ' botão voltar')
    if ap == 'desk':
        ok('Salvador' in pg.get_by_role('navigation', name='Você está aqui').inner_text(), n + ' trilha cidade > pessoa')
    pg.locator('main [role=tab]').last.click()
    pg.wait_for_timeout(500)
    v = pg.get_by_role('button', name='Voltar para a lista')
    v.click()
    pg.wait_for_timeout(1500)
    ok('cidade.html?ibge=2927408' in pg.url, n + ' voltar passa por cima das abas', pg.url)
    c.close()
    # antes e depois
    c, pg, er = vai('/brasil.html')
    nav = pg.get_by_role('navigation', name='Antes e depois')
    nav.get_by_role('link', name=re.compile('Próxima')).click()
    pg.wait_for_timeout(900)
    ok('#senado' in pg.url and pg.evaluate('scrollY') == 0, n + ' próxima parte começa no alto', pg.url + str(pg.evaluate('scrollY')))
    c.close()
    # busca
    c, pg, er = vai('/brasil.html')
    if ap == 'desk':
        pg.locator('h1').click()
        pg.keyboard.press('/')
    else:
        pg.locator('header button[aria-label*="rocurar"]:visible').first.click()
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.keyboard.type('sao paulo')
    pg.wait_for_timeout(1800)
    tx = g.inner_text()
    ok('São Paulo' in tx, n + ' busca sem acento')
    m = g.locator('[role=option][aria-selected=true]')
    ok(m.count() == 1 and m.inner_text() == g.get_by_role('option').first.inner_text(), n + ' a primeira linha vem marcada')
    pg.keyboard.press('ArrowDown')
    pg.wait_for_timeout(200)
    ok(g.get_by_role('option').nth(1).get_attribute('aria-selected') == 'true', n + ' seta desce')
    pg.keyboard.press('ArrowUp')
    pg.keyboard.press('Enter')
    pg.wait_for_url('**/estado.html?uf=SP**')
    ok(True, n + ' Enter abre')
    c.close()
    c, pg, er = vai('/?q=lula')
    g = pg.get_by_role('dialog')
    g.wait_for()
    pg.wait_for_timeout(1200)
    op = g.get_by_role('option')
    ok('Lula' in op.first.inner_text(), n + ' /?q= procura', op.first.inner_text())
    ok(pg.evaluate('scrollY') == 0, n + ' /?q= fica no alto')
    c.close()
    # aviso de idioma
    c, pg, er = vai('/', 'en-US')
    r = pg.get_by_role('region', name='Language')
    ok(r.count() == 1, n + ' aviso para quem não lê português')
    r.get_by_role('button', name='Read in English').click()
    pg.wait_for_timeout(500)
    ok(pg.evaluate('document.documentElement.lang') == 'en' and r.count() == 0, n + ' troca para inglês')
    c.close()
    c, pg, er = vai('/')
    ok(pg.get_by_role('region', name='Language').count() == 0, n + ' sem aviso em português')
    c.close()
    # contagem no Entenda
    c, pg, er = vai('/entenda.html#parte-2')
    ev = pg.evaluate('window.__ev')
    ok(any('entenda_parada_2' in str(x) for x in ev), n + ' conta a parada', str(ev[:3]))
    c.close()


def axe(c, ap, tema):
    V = {
        'todas': '/votacoes.html',
        'todas-f': '/votacoes.html?ano=2024&cat=mudanca&q=pec',
        'todas-en': '/votacoes.html?lang=en',
        'voto-pag': '/votacao.html?casa=camara&id=2119881-454',
        'voto-or': '/votacao.html?casa=camara&id=2119881-454&lang=pt#orientacoes',
        'voto-sen': '/votacao.html?casa=senado&id=7136',
        'voto-erro': '/votacao.html',
        'local-est': '/estado.html?uf=CE#votacoes',
        'local-cid': '/cidade.html?ibge=1100015&ver=vl:cm1100015-vot:484',
        'local-ce': '/estado.html?uf=CE&ver=vl:alece-vot:YvrWlX5LCYL1eyavy7vUeYYqZR4fytmz7p1fEYqT#votacoes',
    }
    E = {
        'mapa': '/estado.html',
        'est-governo': '/estado.html?uf=BA',
        'est-casa': '/estado.html?uf=BA#estaduais',
        'est-brasilia': '/estado.html?uf=SP&mandato=2027#senadores',
        'est-votos': '/estado.html?uf=RN#votacoes',
        'est-sem-votos': '/estado.html?uf=BA#votacoes',
        'est-cidades': '/estado.html?uf=BA#cidade',
        'est-df': '/estado.html?uf=DF',
        'est-1995': '/estado.html?uf=AC&mandato=1995',
        'est-casa-27': '/estado.html?uf=AC&mandato=2027#estaduais',
        'p-gov': '/pessoa.html?id=gov-BA',
        'p-gov-hist': '/pessoa.html?id=gov-BA#historico',
        'p-e26': '/pessoa.html?id=e26-SP-250002532353',
        'p-pref': '/pessoa.html?id=pref-2927408',
        'p-dest': '/pessoa.html?id=dest-PB-150001621667#propostas',
        'p-min': '/pessoa.html?id=min-saude#historico',
        'p-stf': '/pessoa.html?id=stf-edson-fachin#historico',
    }
    U = {
        'inicio': '/',
        'governo': '/brasil.html',
        'senado': '/brasil.html#senado',
        'camara': '/brasil.html#camara',
        'stf': '/brasil.html#judiciario',
        'votacoes': '/brasil.html#votacoes',
        'perfil': '/pessoa.html?id=dep-204560',
        'perfil-sen': '/pessoa.html?id=sen-5672',
        'salvador': '/cidade.html?ibge=2927408',
        'equador': '/cidade.html?ibge=2403400',
        'com-votos': '/cidade.html?ibge=1100015',
        'cidade': '/cidade.html',
        'antes': '/cidade.html?ibge=2927408&mandato=2021',
        'brasilia': '/cidade.html?ibge=5300108',
        'fora': '/entenda.html',
        'gaveta': '/brasil.html?ver=sen-5672#senado',
        'votacao': '/brasil.html?ver=vot:camara:2579088-28#votacoes',
        'filtrada': '/brasil.html?partido=PSOL#camara',
    }
    U.update(
        {
            'camara-estado': '/brasil.html?por=estado&uf=BA#camara',
            'senado-estado': '/brasil.html?por=estado#senado',
            'camara-votos': '/brasil.html?por=votos#camara',
            'governo-lista': '/brasil.html?modo=lista',
            'passado': '/brasil.html?mandato=2019#camara',
            'pres': '/pessoa.html?id=pres-lula',
            'vice': '/pessoa.html?id=vp-alckmin',
            'ministro': '/pessoa.html?id=min-saude',
            'ministro-stf': '/pessoa.html?id=stf-edson-fachin',
            'governador': '/pessoa.html?id=gov-AL',
            'estadual': '/pessoa.html?id=dest-PB-150001621667',
            'gaveta-estadual': '/brasil.html?ver=dest-DF-70001596100',
            'vice-historia': '/pessoa.html?id=vp-alckmin#historico',
            'antigo': '/pessoa.html?id=dep-74090',
            'ingles': '/pessoa.html?id=dep-204560&lang=en',
            'noronha': '/cidade.html?ibge=2605459',
            'saopaulo': '/cidade.html?ibge=3550308',
            'macapa': '/cidade.html?ibge=1600303',
            'vereadora': '/pessoa.html?id=ver-2501807-150002104258',
            'votacoes-lista': '/brasil.html?modo=lista#votacoes',
            'pec': '/brasil.html?ver=vot:camara:2119881-454#votacoes',
            'plp-sen': '/brasil.html?ver=vot:senado:7136#votacoes',
            'req': '/brasil.html?ver=vot:camara:2394478-15#votacoes',
            'mpv': '/brasil.html?ver=vot:camara:2647154-30#votacoes',
        }
    )
    P5 = {
        'stf-turmas': '/brasil.html#stf-turmas',
        'stf-vaga': '/brasil.html?ver=stf:vaga-0#judiciario',
        'gov-2015': '/brasil.html?mandato=2015',
        'gov-2015-lista': '/brasil.html?mandato=2015&modo=lista',
        'minh': '/brasil.html?mandato=2019&ver=minh:0.2#executivo',
        'gov-2027': '/brasil.html?mandato=2027',
        'sen-2027': '/brasil.html?mandato=2027#senado',
        'cam-2027': '/brasil.html?mandato=2027#camara',
        'cid-2009': '/cidade.html?ibge=5107800&mandato=2009',
        'cid-1997': '/cidade.html?ibge=2700805&mandato=1997',
        'cid-melgaco': '/cidade.html?ibge=1504505',
        'cid-porto-velho': '/cidade.html?ibge=1100205',
        'brasilia-5': '/cidade.html?ibge=5300108',
    }
    P6 = {'dados': '/dados.html', 'dados-en': '/dados.html?lang=en', 'regras': '/imparcialidade.html', '404': '/nada.html'}
    P7 = {
        'p7-inicio': '/?lang=pt',
        'p7-pessoa': '/pessoa.html?id=dep-204560&lang=pt',
        'p7-entenda': '/entenda.html?lang=pt#parte-2',
        'p7-estado': '/estado.html?uf=BA&lang=pt',
    }
    if 'estado' in sys.argv:
        U = E
    elif 'votos' in sys.argv:
        U = V
    elif 'brasil' in sys.argv:
        U = P5
    elif 'fontes' in sys.argv:
        U = P6
    elif 'ferramentas' in sys.argv:
        U = P7
    else:
        U.update(E)
        U.update(V)
        U.update(P5)
        U.update(P6)
        U.update(P7)

    def roda(pg, nome):
        if pg.locator('details:not([open])').count():
            dobras(pg)
        r = pg.evaluate(
            AXE
            + ";axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.map(v=>v.id+' x'+v.nodes.length+' '+v.nodes.slice(0,2).map(n=>n.target.join(' ')+' | '+(n.any[0]?.message||'')).join(' ;; ')))"
        )
        ok(not r, f'[axe {ap} {tema}] {nome}', str(r)[:700])
        sw = pg.evaluate('document.documentElement.scrollWidth')
        ok(sw <= pg.viewport_size['width'], f'[largura {ap}] {nome}', str(sw))

    if tema == 'dark':
        pg, er = abre(c, '/')
        ok(pg.evaluate("document.documentElement.classList.contains('dark')"), f'[{ap}] tema escuro ligado')
        pg.close()
    for k, u in U.items():
        pg, er = abre(c, u)
        if k in ('votacao', 'pec'):
            pg.get_by_role('button', name='Ver quem votou o quê').wait_for()
        pg.wait_for_timeout(500)
        roda(pg, k)
        er = [e for e in er if k != '404' or 'status of 404' not in e]
        ok(not er, f'[console {ap}] {k}', str(er[:2]))
        if k == 'perfil':
            for a in ('Propostas', 'Votações', 'Gastos', 'Histórico'):
                pg.get_by_role('tab', name=a).click()
                pg.wait_for_timeout(400)
                roda(pg, k + ' ' + a)
        if k in ('governo', 'perfil', 'camara-votos', 'inicio', 'salvador', 'stf', 'votacoes'):
            for nome, q in {
                'governo': (('ministério', 'section[aria-labelledby=ministerios] ul button, section[aria-labelledby=ministerios] ol button'), ('seta', '.saiba:visible')),
                'perfil': (('mandato', 'section[aria-label="Tempo no cargo"] button'),),
                'camara-votos': (),
                'inicio': (('bloco', 'main ul button.bloco'),),
                'salvador': (('bloco', 'section[aria-labelledby=cuida] button.bloco'), ('seta', '.saiba:visible')),
                'stf': (('vaga', 'main button[aria-label^="Cadeira vazia"]'),),
                'votacoes': (('simbólica', 'main details:not(:has(details)):has-text("Por que algumas") > summary'),),
            }[k]:
                if k == 'perfil':
                    pg.get_by_role('tab', name='Resumo').click()
                    pg.wait_for_timeout(500)
                if nome == 'simbólica':
                    pg.evaluate("document.querySelectorAll('main details:has(details)').forEach(d=>d.open=true)")
                try:
                    pg.locator(q).first.click()
                except Exception:
                    ok(False, f'[{ap} {tema}] {k} {nome} não apareceu', pg.url + ' ' + str(er[:3]) + ' ' + pg.locator('body').inner_text()[:600])
                    continue
                pg.wait_for_timeout(500)
                roda(pg, k + ' ' + nome + ' aberto')
                pg.keyboard.press('Escape')
                pg.wait_for_timeout(300)
        if k in ('votacao', 'pec'):
            quem = pg.get_by_role('button', name='Ver quem votou o quê')
            quem.click()
            pg.wait_for_timeout(600)
            pg.get_by_role('tab', name='Por partido').click()
            pg.wait_for_timeout(300)
            roda(pg, k + ' por partido')
        if k in ('p7-inicio', 'p7-pessoa'):
            pg.evaluate("Object.defineProperty(Navigator.prototype,'share',{value:undefined,configurable:true})")
            pg.locator('header button[aria-label*=eitura]:visible').click()
            pg.locator('[data-painel]').wait_for()
            pg.wait_for_timeout(400)
            roda(pg, k + ' painel')
            pg.get_by_role('button', name='Compartilhar esta página').click()
            pg.get_by_role('dialog', name='Compartilhar esta página').wait_for()
            pg.wait_for_timeout(400)
            roda(pg, k + ' compartilhar')
            pg.keyboard.press('Escape')
        if k.startswith('p7-'):
            for nome, js in (
                ('contraste', "document.documentElement.classList.add('alto-contraste')"),
                ('letra enorme', "epLetra(1.5)"),
                ('espaço', "document.documentElement.classList.add('espacado')"),
            ):
                pg.evaluate(js)
                pg.wait_for_timeout(400)
                roda(pg, k + ' ' + nome)
        if k == 'inicio':
            pg.keyboard.press('Control+k')
            pg.get_by_role('dialog').wait_for()
            pg.keyboard.type('mar')
            pg.wait_for_timeout(1500)
            roda(pg, 'busca')
        if k == 'equador':
            pg.get_by_role('button', name=re.compile(r'^\d+ fontes$')).first.click()
            pg.wait_for_timeout(400)
            roda(pg, k + ' fontes')
            pg.keyboard.press('Escape')
            pg.wait_for_timeout(300)
            pg.get_by_role('button', name='Trocar cidade').click()
            pg.wait_for_timeout(500)
            pg.keyboard.type('bom jesus')
            pg.wait_for_timeout(800)
            roda(pg, 'trocar cidade')
        # o inglês fica guardado: as telas seguintes voltam ao português
        pg.evaluate("localStorage.removeItem('ep-lang')")
        pg.close()


def simples(c, ap):
    """Simplificação: frase, desenho, um botão; o resto em dobras que abrem pelo toque, pelo teclado e pelo endereço."""
    n = f'[simples {ap}]'
    corpo = lambda pg: pg.locator('main').inner_text().replace('\xa0', ' ')
    aberta = lambda pg, t: pg.evaluate(
        "t=>{const d=[...document.querySelectorAll('details')].find(d=>d.querySelector('summary').innerText.includes(t));return d?d.open:null}", t
    )
    # perfis: a frase do cargo no alto, dobras fechadas, e um botão só
    for id, diz, botao in (
        ('dep-204560', 'O trabalho de um deputado federal é fazer leis para o país todo', 'Ver as propostas'),
        ('sen-5672', 'O trabalho de um', 'Ver as propostas'),
        ('gov-BA', 'O trabalho de um governador é cuidar do estado', 'Ver as leis e propostas'),
        ('pres-lula', 'O trabalho do presidente da República é governar o país', 'Ver as leis e propostas'),
        ('vp-alckmin', 'ficar no lugar do presidente', 'Ver quem governa o Brasil'),
        ('min-saude', 'cuidar de uma área do governo federal', 'Ver quem governa o Brasil'),
        ('dest-PB-150001621667', 'fazer as leis do estado', None),
        ('dest-DF-70001596100', 'fazer as leis do Distrito Federal', None),
        ('ver-2501807-150002104258', 'O trabalho de uma vereadora é fazer as leis da cidade', None),
        ('pref-2927408', 'cuidar da cidade', None),
    ):
        pg, er = abre(c, '/pessoa.html?id=' + id)
        pg.wait_for_timeout(600)
        tx = corpo(pg)
        ok(diz in tx, n + ' ' + id + ' frase', tx[:200])
        b = pg.locator('main [data-slot=button].bg-primary:visible, main .bg-destaque:is(a,button):visible')
        y = [x.strip() for x in b.all_inner_texts()]
        ok(not botao or botao in y, n + ' ' + id + ' botão', str(y))
        ok(len(y) == 1, n + ' ' + id + ' um botão só', str(y))
        ok(pg.locator('details').count() >= 3 and 'Todas as fontes' in tx, n + ' ' + id + ' dobras')
        ok(not er, n + ' ' + id + ' console', str(er[:2]))
        pg.close()
    # teclado e toque na dobra
    pg, er = abre(c, '/pessoa.html?id=dep-204560')
    pg.wait_for_timeout(500)
    s = pg.locator('summary').filter(has_text='Como votou?')
    ok(aberta(pg, 'Como votou?') is False, n + ' começa fechada')
    s.focus()
    pg.keyboard.press('Enter')
    pg.wait_for_timeout(400)
    ok(aberta(pg, 'Como votou?') is True and 'Cada cubo é uma votação' in corpo(pg), n + ' Enter abre a dobra')
    bb = s.bounding_box()
    ok(bb['height'] >= 44, n + ' dobra com 44 px', str(bb))
    pg.get_by_role('button', name='Ver as propostas').locator('visible=true').click()
    pg.wait_for_timeout(600)
    ok('#propostas' in pg.url, n + ' botão leva às propostas', pg.url)
    pg.close()
    for u, t, h in (('/pessoa.html?id=dep-204560', 'Todas as fontes', 'fontes'), ('/pessoa.html?id=dest-DF-70001596100', 'Todas as fontes', 'fontes')):
        pg, er = abre(c, u + '#' + h)
        pg.wait_for_timeout(1800)
        r = pg.evaluate("h=>document.getElementById(h)?.getBoundingClientRect().top", h)
        ok(aberta(pg, t) is True and r is not None and r < 700, n + ' #' + h + ' abre a dobra', str(r))
        pg.close()
    # janela de votação: a frase diz o que foi votado
    V = '/votacao.html?casa=camara&id='
    for id, diz in (
        (
            '2119881-454',
            (
                'A Câmara votou uma mudança na Constituição.',
                'Foi aprovada na 2ª das duas votações da Câmara: 362 votos a favor e 121 contra.',
                'Precisava de 308 a favor.',
            ),
        ),
        ('2119881-412', ('na 1ª das duas votações',)),
        ('2119881-410', ('pedido', 'O “Sim” era para o pedido, não para a proposta.')),
        ('2408125-7', ('pedido de urgência', 'Os dados oficiais não dizem de quantos votos')),
        ('2119881-433', ('pedaço',)),
    ):
        pg, er = abre(c, V + id)
        pg.wait_for_timeout(700)
        tx = corpo(pg)
        for d in diz:
            ok(d in tx, n + f' votação {id}: {d}', tx[:400])
        ok(aberta(pg, 'Quem votou o quê?') is False, n + ' lista começa fechada ' + id)
        pg.get_by_role('button', name='Ver quem votou o quê').click()
        pg.wait_for_timeout(700)
        ok(aberta(pg, 'Quem votou o quê?') is True and pg.evaluate("document.activeElement.tagName") == 'SUMMARY', n + ' botão abre a lista e leva o foco ' + id)
        pg.get_by_role('button', name='Ver o texto oficial').click()
        pg.wait_for_timeout(500)
        ok(aberta(pg, 'texto oficial') is True, n + ' texto oficial a um toque ' + id)
        ok(not er, n + ' console ' + id, str(er[:2]))
        pg.close()
    for h, t in (('quem', 'Quem votou o quê?'), ('partidos', 'Quem votou o quê?'), ('orientacoes', 'Quem votou o quê?')):
        pg, er = abre(c, V + '2119881-454#' + h)
        pg.wait_for_timeout(1500)
        ok(aberta(pg, t) is True, n + ' votação #' + h + ' abre a dobra')
        pg.close()
    pg, er = abre(c, V + '2119881-454&quem-partido=PT')
    pg.wait_for_timeout(1500)
    ok(aberta(pg, 'Quem votou o quê?') is True, n + ' filtro no endereço abre a lista')
    pg.close()
    # votações das Casas do estado e da cidade: nunca além do que foi publicado
    for u, diz, nao in (
        ('/estado.html?uf=CE&ver=vl:alece-vot:YvrWlX5LCYL1eyavy7vUeYYqZR4fytmz7p1fEYqT#votacoes', 'Resultado publicado pela Casa: “Matérias”', 'aprovado'),
        ('/estado.html?uf=RO&ver=vl:alero-vot:16761#votacoes', 'O veto foi derrubado', 'aprovad'),
        ('/estado.html?uf=PB&ver=vl:alpb-vot:58336#votacoes', 'Resultado publicado pela Casa: “Rejeitada”', 'derrubado:'),
        ('/cidade.html?ibge=1100015&ver=vl:cm1100015-vot:484', 'A Câmara Municipal votou um projeto de lei', 'Precisava'),
    ):
        pg, er = abre(c, u)
        g = pg.get_by_role('dialog')
        g.wait_for()
        pg.wait_for_timeout(900)
        tx = g.inner_text().replace('\xa0', ' ')
        ok(diz in tx and nao not in tx, n + ' local: ' + diz, tx[:300])
        ok(not er, n + ' console local', str(er[:2]))
        pg.close()


def limpo(b, ap, w, h):
    # os testes de comportamento deixam o idioma em inglês guardado no contexto: quem procura texto em português começa em um limpo
    c = b.new_context(viewport={'width': w, 'height': h}, locale='pt-BR', has_touch=ap == 'cel', color_scheme='light', reduced_motion='no-preference')
    c.set_default_timeout(12000)
    return c


with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    # o servidor de fotos do TSE às vezes não responde e segurava a página até o tempo acabar
    novo_ctx = b.new_context

    def sem_tse(**k):
        c = novo_ctx(**k)
        c.route(re.compile(r'tse\.jus\.br/.*(img|foto)'), lambda r: r.abort())
        return c

    b.new_context = sem_tse
    for ap, w, h in TELAS['aparelho']:
        for tema in ('light', 'dark'):
            c = b.new_context(
                viewport={'width': w, 'height': h},
                locale='pt-BR',
                has_touch=ap == 'cel',
                is_mobile=False,
                color_scheme=tema,
                reduced_motion='reduce' if tema == 'dark' else 'no-preference',
            )
            c.set_default_timeout(12000)
            if tema == 'dark':
                c.add_init_script("localStorage.setItem('ep-tema','escuro')")
            if qual != 'axe' and tema == 'light':
                so = next(
                    (x for x in ('simples', 'brasil', 'estado', 'votos', 'cargos', 'ferramentas', 'fontes', 'desenhos', 'desenhos2', 'geral') if x in sys.argv), None
                )

                # cada parte roda sozinha: se uma parar, as outras continuam
                def parte(nome, f):
                    if so and so != nome:
                        return
                    try:
                        f()
                    except Exception as e:
                        onde = [x.lineno for x in traceback.extract_tb(e.__traceback__) if x.filename.endswith('telas.py')]
                        ok(False, f'[{ap}] PAROU em {nome}, linhas {onde}', str(e)[:500])

                def em(f):
                    q = limpo(b, ap, w, h)
                    try:
                        f(q)
                    finally:
                        q.close()

                parte('simples', lambda: em(lambda q: simples(q, ap)))
                parte('fontes', lambda: fontes(b, ap, w, h))
                parte('ferramentas', lambda: ferramentas(b, ap, w, h))
                parte('brasil', lambda: brasil(b, ap, w, h))
                parte('votos', lambda: em(lambda q: votos(q, ap)))
                parte('estado', lambda: em(lambda q: (selo2026(q, ap), estado(q, ap))))
                parte('geral', lambda: comportamento(c, ap))
                parte('desenhos', lambda: desenhos(c, ap))
                parte('desenhos2', lambda: desenhos2(c, ap))
                parte('cargos', lambda: em(lambda q: cargos(q, ap)))
            if qual != 'comportamento':
                if qual != 'axe' and tema == 'light':
                    c.close()
                    c = limpo(b, ap, w, h)
                axe(c, ap, tema)
            c.close()
print(f'{bons} certos, {len(ruins)} falhas')
sys.exit(bool(ruins))
