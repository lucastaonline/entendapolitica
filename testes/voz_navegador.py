# Uso: python testes/voz_navegador.py   A voz do navegador, com vozes simuladas: qual é escolhida e o que acontece se a voz online falhar.
import sys
from playwright.sync_api import sync_playwright
from apoio import B

certos = falhas = 0


def ok(n, c, x=''):
    global certos, falhas
    if c:
        certos += 1
    else:
        falhas += 1
        print('FALHOU', n, x)


def falso(vozes, modo, tarde=False):
    import json

    return """(()=>{const V=%s,modo=%s;let l=%s?[]:V;const o=[];window.__f=[];let agora;
const S={getVoices:()=>l,addEventListener:(n,f)=>o.push(f),removeEventListener(){},
cancel(){window.__f.push(['CALA']);const a=agora;agora=null;if(a)setTimeout(()=>a.onerror?.({error:'interrupted'}),1)},
speak(u){agora=u;const v=u.voice;window.__f.push([v?v.name:null,u.text,u.lang]);const n=window.__f.filter(x=>x.length>1).length;
 if(v&&!v.localService){if(modo==='mudo')return;if(modo!=='bom'&&(modo[0]!=='2'||n>=2)){setTimeout(()=>{if(modo[0]==='2')u.onstart?.({});agora=null;u.onerror?.({error:modo.replace('2','')})},20);return}}
 setTimeout(()=>{if(agora!==u)return;u.onstart?.({});setTimeout(()=>{if(agora!==u)return;agora=null;u.onend?.({})},15)},5)}};
if(!l.length)setTimeout(()=>{l=V;o.forEach(f=>f())},9e9);window.__chega=()=>{l=V;o.forEach(f=>f())};
Object.defineProperty(window,'speechSynthesis',{value:S,configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t}})()""" % (
        json.dumps(vozes),
        json.dumps(modo),
        'true' if tarde else 'false',
    )


v = lambda n, l, loc: {'name': n, 'lang': l, 'localService': loc}
MARIA = v('Microsoft Maria - Portuguese (Brazil)', 'pt-BR', True)
FRAN = v('Microsoft Francisca Online (Natural) - Portuguese (Brazil)', 'pt-BR', False)
GOO = v('Google português do Brasil', 'pt-BR', False)
OUTRA = v('Voz da nuvem', 'pt-BR', False)
PT = v('Microsoft Raquel Online (Natural)', 'pt-PT', False)
DAVID = v('Microsoft David - English (United States)', 'en-US', True)
ARIA = v('Microsoft Aria Online (Natural) - English (United States)', 'en-US', False)
EDDY = v('Eddy (Português (Brasil))', 'pt_BR', True)
LUC = v('Luciana', 'pt-BR', True)
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)

    def roda(nome, vozes, modo, tarde=False, espera=1500, u='/cidade.html', lang='pt-BR'):
        c = b.new_context(viewport={'width': 1280, 'height': 800}, locale=lang)
        pg = c.new_page()
        erros = []
        pg.on('pageerror', lambda e: erros.append(str(e)))
        c.route('**/audio/**', lambda r: r.abort())
        pg.add_init_script(falso(vozes, modo, tarde))
        pg.goto(B + u)
        pg.wait_for_timeout(1500)
        pg.get_by_role('button', name='Ouvir esta página' if lang == 'pt-BR' else 'Listen to this page').first.click()
        if tarde:
            pg.wait_for_timeout(150)
            ok(nome + ': espera a lista', not [x for x in pg.evaluate('__f') if len(x) > 1])
            pg.evaluate('__chega()')
        pg.wait_for_timeout(espera)
        f = [x for x in pg.evaluate('__f') if len(x) > 1]
        mudo = pg.get_by_text('não tem uma voz').count()
        ok(nome + ': sem erro', not erros, erros)
        return f, mudo, pg, c

    f, m, _, c = roda('natural', [MARIA, OUTRA, GOO, PT, FRAN], 'bom')
    ok('natural escolhida', f and all(x[0] == FRAN['name'] for x in f), f[:3])
    ok('natural lê tudo uma vez', len({x[1] for x in f}) > 3 and all(f[i][1] != f[i + 1][1] for i in range(len(f) - 1)), f)
    c.close()
    f, m, _, c = roda('google', [MARIA, OUTRA, GOO], 'bom')
    ok('google antes das outras', f[0][0] == GOO['name'], f[:2])
    c.close()
    f, m, _, c = roda('nuvem', [MARIA, OUTRA, PT], 'bom')
    ok('nuvem antes da local; pt-PT não vence pt-BR', f[0][0] == OUTRA['name'], f[:2])
    c.close()
    f, m, _, c = roda('só local', [DAVID, EDDY, LUC, MARIA], 'bom')
    ok('local', f and all(x[0] == 'Luciana' for x in f) and not m, f[:2])
    c.close()
    for e in ('network', 'voice-unavailable', 'synthesis-failed'):
        f, m, _, c = roda(e, [MARIA, FRAN], e)
        ok(
            e + ': repete com a local e segue',
            f[0][0] == FRAN['name'] and f[1][0] == MARIA['name'] and f[0][1] == f[1][1] and len(f) > 4 and all(x[0] == MARIA['name'] for x in f[1:]) and not m,
            f[:4],
        )
        c.close()
    f, m, _, c = roda('cai no meio', [MARIA, FRAN], '2network')
    ok('cai na 2ª: repete a 2ª', [x[0] == FRAN['name'] for x in f[:4]] == [True, True, False, False] and f[1][1] == f[2][1] and f[2][1] != f[3][1], f[:4])
    c.close()
    f, m, _, c = roda('não começa', [MARIA, FRAN], 'mudo', espera=2400)
    ok('ainda espera aos 2,4 s', len(f) == 1, f)
    _.wait_for_timeout(1600)
    f = [x for x in _.evaluate('__f') if len(x) > 1]
    ok('troca depois de 3 s', len(f) > 4 and f[1][0] == MARIA['name'] and f[0][1] == f[1][1], f[:3])
    c.close()
    f, m, pg, c = roda('parar na espera', [MARIA, FRAN], 'mudo', espera=500)
    pg.get_by_role('button', name='Parar de ler').first.click()
    pg.wait_for_timeout(3500)
    ok('parou de vez', len([x for x in pg.evaluate('__f') if len(x) > 1]) == 1 and pg.get_by_role('button', name='Ouvir esta página').count() > 0)
    c.close()
    f, m, _, c = roda('sem reserva', [FRAN], 'network', espera=3000)
    ok('avisa quando não há nenhuma voz', m == 1, m)
    c.close()
    f, m, _, c = roda('lista tarde', [MARIA, FRAN], 'bom', tarde=True)
    ok('lista tarde usa a natural', f[0][0] == FRAN['name'], f[:2])
    c.close()
    f, m, _, c = roda('inglês', [MARIA, FRAN, DAVID, ARIA], 'bom', u='/cidade.html?lang=en', lang='en-US')
    ok('inglês com Aria', f[0][0] == ARIA['name'], f[:2])
    c.close()
    f, m, pg, c = roda('Entenda', [MARIA, FRAN], 'network', u='/entenda.html#parte-3')
    ok('Entenda também troca', len(f) >= 2 and f[1][0] == MARIA['name'] and f[0][1] == f[1][1], f[:3])
    c.close()
    f, m, _, c = roda('números', [FRAN], 'bom', u='/cidade.html?ibge=2927408', espera=4000)
    print([x[1] for x in f][:30])
    ok('número não quebra', not any(x[1].rstrip().endswith(tuple(f'{n}.' for n in range(1, 10))) and len(x[1]) < 4 for x in f))
    c.close()
    b.close()
print(certos, 'certos,', falhas, 'falhas')
sys.exit(bool(falhas))
