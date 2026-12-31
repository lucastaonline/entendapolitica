"""Vãos em branco: python testes/vaos.py pasta-das-imagens [so=nome] [escuro] [larg=1476]
Mede do fim do conteúdo até o rodapé e a sobra no fim de cada faixa azul, em todas as rotas."""

import sys, os
from apoio import B
from playwright.sync_api import sync_playwright

pasta = sys.argv[1]
os.makedirs(pasta, exist_ok=True)
so = [a[3:] for a in sys.argv if a.startswith('so=')]
largs = [int(a[5:]) for a in sys.argv if a.startswith('larg=')]
escuro = 'escuro' in sys.argv
P = {
    'inicio': '/',
    'brasil': '/brasil.html',
    'senado': '/brasil.html#senado',
    'camara': '/brasil.html#camara',
    'stf': '/brasil.html#stf',
    'br2027': '/brasil.html?mandato=2027',
    'br2015': '/brasil.html?mandato=2015',
    'estado': '/estado.html',
    'ba': '/estado.html?uf=BA',
    'df': '/estado.html?uf=DF',
    'ba-fed': '/estado.html?uf=BA#federais',
    'ba-vot': '/estado.html?uf=BA#votacoes',
    'ba-cid': '/estado.html?uf=BA#cidade',
    'uf-errada': '/estado.html?uf=ZZ',
    'ba2027': '/estado.html?uf=BA&mandato=2027',
    'cidade': '/cidade.html',
    'ssa': '/cidade.html?ibge=2927408',
    'equador': '/cidade.html?ibge=2403400',
    'brasilia': '/cidade.html?ibge=5300108',
    'noronha': '/cidade.html?ibge=2605459',
    'cid-errada': '/cidade.html?ibge=9999999',
    'dep': '/pessoa.html?id=dep-204560',
    'dep-votos': '/pessoa.html?id=dep-204560#votos',
    'pref': '/pessoa.html?id=pref-1200013',
    'ver': '/pessoa.html?id=ver-2501807-150002104258',
    'min': '/pessoa.html?id=min-saude',
    'vp': '/pessoa.html?id=vp-alckmin',
    'stf-p': '/pessoa.html?id=stf-edson-fachin',
    'p-errada': '/pessoa.html?id=nada',
    'p-sem': '/pessoa.html',
    'vot': '/votacao.html?casa=camara&id=2119881-454',
    'vot-errada': '/votacao.html?casa=camara&id=nada',
    'vots': '/votacoes.html',
    'vots-vazia': '/votacoes.html?q=zzzzzz',
    'vots-1': '/votacoes.html?q=PEC%2026/2026',
    'entenda': '/entenda.html',
    'parte2': '/entenda.html#parte-2',
    'dados': '/dados.html',
    'regras': '/imparcialidade.html',
    '404': '/nao-existe.html',
}
JS = '''()=>{
const f=document.querySelector('footer'),m=document.querySelector('main')
const fim=(e)=>{let y=e.getBoundingClientRect().top
  for(const x of e.querySelectorAll('*')){
    if(x.matches('.palco,.sr-only')||x.closest('.sr-only')||!x.checkVisibility())continue
    if(!x.matches('svg,img,button,input,select,a')&&![...x.childNodes].some(n=>n.nodeType==3&&n.data.trim()))continue
    const q=x.getBoundingClientRect();if(q.width>1&&q.height>1&&getComputedStyle(x).visibility!='hidden')y=Math.max(y,q.bottom)}
  return y}
const F=f.getBoundingClientRect(),faixas=[...m.querySelectorAll('.palco')]
return {vao:Math.round(F.top-Math.max(fim(m),...faixas.map(p=>p.getBoundingClientRect().bottom))),
  faixas:faixas.map(p=>Math.round(p.getBoundingClientRect().bottom-fim(p))),
  depois:Math.round(document.documentElement.scrollHeight-(scrollY+F.bottom)),rodape:Math.round(F.height),
  altura:document.documentElement.scrollHeight,larga:document.documentElement.scrollWidth-innerWidth}}'''
CLS = "window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__cls+=e.value}).observe({type:'layout-shift',buffered:true})"
ruins = 0
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    for w, h in ((1476, 1309), (1920, 1080), (1440, 800), (390, 844)):
        if largs and w not in largs:
            continue
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 500, is_mobile=w < 500, color_scheme='dark' if escuro else 'light')
        c.route('**/*tse.jus.br/**', lambda r: r.abort())
        c.add_init_script(CLS + (";try{localStorage.setItem('ep-tema','escuro')}catch{}" if escuro else ''))
        pg = c.new_page()
        er = []
        pg.on('pageerror', lambda e: er.append(str(e)[:120]))
        for nome, u in P.items():
            if so and nome not in so:
                continue
            pg.goto('about:blank')
            pg.goto(B + u, wait_until='load')
            try:
                pg.wait_for_load_state('networkidle', timeout=8000)
            except Exception:
                pass
            pg.wait_for_timeout(500)
            cls = round(pg.evaluate('__cls'), 3)
            pg.evaluate('()=>scrollTo(0,document.documentElement.scrollHeight)')
            pg.wait_for_timeout(600)
            r = pg.evaluate(JS)
            # no fim de uma história sobra a altura do cartão, para o último momento parar no lugar de leitura
            ruim = r['vao'] > (240 if nome == 'parte2' else 96) or any(x > 96 for x in r['faixas']) or r['depois'] > 0 or r['larga'] > 0 or er
            ruins += bool(ruim)
            print('RUIM' if ruim else 'ok  ', w, nome, r, 'cls', cls, er or '', flush=True)
            er.clear()
            if ruim or so:
                pg.evaluate('()=>scrollTo(0,0)')
                pg.screenshot(path=f'{pasta}/{nome}-{w}{"-esc" if escuro else ""}.png', full_page=True)
        c.close()
    b.close()
print('ruins', ruins)
sys.exit(bool(ruins))
