# Uso: python testes/largura.py [escala=1.5] [l=390,320,1366] [caminho ...]
# O que passa da borda da tela (visível ou cortado) em cada página, com a letra grande. Só é erro quando a página inteira rola para o lado.
import sys
from apoio import B
from playwright.sync_api import sync_playwright

P = [
    '/',
    '/entenda.html',
    '/entenda.html#parte-2',
    '/brasil.html',
    '/brasil.html#senado',
    '/brasil.html#camara',
    '/brasil.html?por=estado#camara',
    '/brasil.html?por=votos#camara',
    '/brasil.html#judiciario',
    '/brasil.html#votacoes',
    '/estado.html',
    '/estado.html?uf=BA',
    '/estado.html?uf=BA#estaduais',
    '/estado.html?uf=BA#senadores',
    '/estado.html?uf=BA#cidade',
    '/estado.html?uf=DF',
    '/cidade.html',
    '/cidade.html?ibge=2927408',
    '/cidade.html?ibge=2403400',
    '/cidade.html?ibge=5300108',
    '/pessoa.html?id=dep-204560',
    '/pessoa.html?id=dep-204560#propostas',
    '/pessoa.html?id=dep-204560#gastos',
    '/pessoa.html?id=stf-edson-fachin',
    '/pessoa.html?id=gov-BA',
    '/votacoes.html',
    '/votacao.html?casa=senado&id=7136',
    '/dados.html',
    '/imparcialidade.html',
    '/nada.html',
    '/brasil.html?ver=sen-5672#senado',
    '/brasil.html?ver=vot:camara:2119881-454#votacoes',
]
esc, ls, ps = '1.5', [390, 320, 1366], []
for a in sys.argv[1:]:
    if a.startswith('escala='):
        esc = a[7:]
    elif a.startswith('l='):
        ls = [int(x) for x in a[2:].split(',')]
    else:
        ps.append(a)
JS = '''()=>{const W=innerWidth,o=[];for(const e of document.querySelectorAll('body *')){if(e.closest('svg')&&e.tagName!='svg')continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.right<=W+1&&r.left>=-1)continue;if(!e.checkVisibility())continue;let p=e.parentElement,rola=false,fixo=false;for(;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowX)&&p.scrollWidth>p.clientWidth){rola=true;break}}if(rola)continue;if([...e.children].some(f=>{const q=f.getBoundingClientRect();return q.right>=r.right-1&&r.right>W+1}))continue;o.push(e.tagName.toLowerCase()+'.'+String(e.className?.baseVal??e.className).slice(0,70)+' «'+(e.textContent||'').trim().slice(0,30)+'» '+Math.round(r.left)+'-'+Math.round(r.right))}return [document.documentElement.scrollWidth-W,o.slice(0,2)]}'''
# botão, aba ou campo cujo texto não cabe dentro dele: fica cortado ou por cima do vizinho
CORTE = '''()=>[...document.querySelectorAll('#root a,#root button,#root select,#root [role=tab],[role=dialog] a,[role=dialog] button')].filter(e=>e.checkVisibility()&&!e.closest('svg')&&e.offsetWidth>2&&!e.classList.contains('sr-only')&&getComputedStyle(e).display!='inline'&&(()=>{const r=e.getBoundingClientRect(),g=document.createRange(),q=[],w=document.createTreeWalker(e,4);while(w.nextNode()){const n=w.currentNode,o=n.parentElement;if(!n.data.trim()||!o.checkVisibility({visibilityProperty:true,opacityProperty:true})||o.closest('.sr-only')||o.closest('.truncate'))continue;let s=o;while(s!==e&&s.clientWidth!==1)s=s.parentElement;if(s!==e)continue;g.selectNodeContents(n);q.push(...[...g.getClientRects()].filter(x=>x.width>2))}return e.tagName=='SELECT'?e.scrollHeight>e.clientHeight+3:q.some(x=>x.left<r.left-3||x.right>r.right+3||x.top<r.top-6||x.bottom>r.bottom+6)})()).map(e=>(e.textContent||e.ariaLabel||'').trim().slice(0,30)+' '+e.tagName).slice(0,5)'''
ruins = 0
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    for w in ls:
        c = b.new_context(viewport={'width': w, 'height': 844}, has_touch=w < 800, locale='pt-BR')
        c.add_init_script('localStorage.setItem("ep-a11y",\'{"escala":%s}\')' % esc)
        pg = c.new_page()
        for u in ps or P:
            pg.goto('about:blank')
            pg.goto(B + u)
            pg.wait_for_timeout(1600)
            s, o = pg.evaluate(JS)
            ruins += s > 0
            if s > 0 or o:
                print(w, u, 'página +%d' % s if s > 0 else '')
                [print('    ', x) for x in o]
            for x in pg.evaluate(CORTE):
                print(w, u, 'CORTE', x)
        c.close()
print(ruins, 'página(s) que rolam para o lado')
sys.exit(bool(ruins))
