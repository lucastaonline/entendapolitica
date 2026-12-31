"""Grava a historinha do Entenda com três vozes feitas por computador (Kokoro-82M, licença Apache 2.0).

Entrada: falas.json = {"pt": [{"parte": 1, "passo": 1, "frases": ["..."]}], "en": [...]}
Saída:   <site>/audio/<idioma>/<voz>/<parte>-<passo>-<código>.mp3 e <site>/audio/<idioma>/<voz>/parte-<N>.json
         com {"frases": {"texto": ["arquivo.mp3", início, fim]}} (segundos).
Cada frase fica guardada em separado: mudar um texto regrava só aquela frase.

  python gravar.py grava falas.json      grava as frases que faltam
  python gravar.py monta falas.json SITE junta em arquivos por passo
A pasta com o modelo, as vozes e as frases guardadas vem de EP_VOZ.
"""
import hashlib, json, os, re, subprocess, sys, tempfile, time
from pathlib import Path
import numpy as np
import soundfile as sf

BASE = Path(os.environ.get('EP_VOZ', '.'))
GUARDA = BASE / 'frases'
VOZES = {'pt': {'1': 'pf_dora', '2': 'pm_alex', '3': 'pm_santa'}, 'en': {'1': 'af_heart', '2': 'am_michael', '3': 'am_fenrir'}}
LINGUA = {'pt': 'pt-br', 'en': 'en-us'}
AMOSTRA = {'pt': 'Oi! Eu leio a história para você.', 'en': 'Hi! I read the story to you.'}
PAUSA = 0.35
RITMO = 0.95

# "í" e "ú" sozinhos seriam lidos como "i agudo" e "u agudo"
SIGLAS = {
    'pt': {'CPI': 'cê pê i', 'INSS': 'i ene ésse ésse', 'CGU': 'cê gê u', 'TSE': 'tê ésse é', 'QR Code': 'quê érre côde', 'QR code': 'quê érre côde', 'BIOS': 'báios', 'BRANCO': 'Branco', 'Fala.BR': 'Fala bê érre', 'PEC': 'péqui'},
    'en': {'INSS': 'I N S S', 'TSE': 'T S E', 'Fala.BR': 'Fala B R', 'BIOS': 'bios', 'BRANCO': 'Branco'},
}
FEM = r'(?=(?: mil)? (?:cadeiras?|vagas?|pessoas?|cidades?|vias?|vezes|vez|leis?|perguntas?|coisas?|casas?|partes?|horas?|mulheres|regras?|respostas?|propostas?|chapas?)\b)'


def falado(t, l):
    """O texto do jeito que se fala. O que aparece na tela não muda."""
    for s, v in SIGLAS[l].items():
        t = re.sub(rf'(?<!\w){re.escape(s)}(?!\w)', v, t)
    if l == 'pt':
        t = re.sub(r'R\$ ([\d.]+),(\d\d)', r'\1 reais e \2 centavos', t)
        t = re.sub(r'R\$ ([\d.]+)', r'\1 reais', t)
        t = re.sub(r'\b3/5\b', 'três quintos', t)
        t = re.sub(r'\b(\d+)/(\d{4})\b', r'\1 de \2', t)
        t = re.sub(r'\b(\d+)h\b', r'\1 horas', t)
        t = re.sub(r'\bSobraram 2\b', 'Sobraram duas', t)
        t = re.sub(r'(?<![\d.,])1' + FEM, 'uma', t)
        t = re.sub(r'(?<![\d.,])2' + FEM, 'duas', t)
        t = re.sub(r'(?<![\d.,])71' + FEM, 'setenta e uma', t)
        t = re.sub(r'(?<![\d.,])8 horas', 'oito horas', t)
    else:
        t = re.sub(r'R\$ ?([\d,]+)\.(\d\d)', r'\1 reais and \2 cents', t)
        t = re.sub(r'R\$ ?([\d,]+)', r'\1 reais', t)
        t = re.sub(r'\b3/5\b', 'three fifths', t)
        t = re.sub(r'\b(\d+)/(\d{4})\b', r'\1 of \2', t)
    # as letras das respostas: "A: ..." é o nome da letra, não o artigo
    t = re.sub(r'^([A-F]): ', lambda m: {'pt': 'Letra ', 'en': 'Option '}[l] + {'pt': dict(A='Á', B='Bê', C='Cê', D='Dê', E='É', F='Éfe'), 'en': {}}[l].get(m[1], m[1]) + '. ', t)
    return re.sub(r'[“”"()]', '', t)


def arquivo(t, l, v):
    return GUARDA / f"{l}-{v}-{hashlib.sha1(f'{falado(t, l)}|{VOZES[l][v]}|{RITMO}'.encode()).hexdigest()[:16]}.flac"


def todas(falas):
    for v in '123':
        for l in ('pt', 'en'):
            for t in dict.fromkeys([AMOSTRA[l], *(f for p in falas[l] for f in p['frases'])]):
                if re.search(r'\w', t):
                    yield t, l, v


def grava(falas):
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    GUARDA.mkdir(parents=True, exist_ok=True)
    faltam = [x for x in todas(falas) if not arquivo(*x).exists()]
    print(f'{len(faltam)} frases a gravar', flush=True)
    if not faltam:
        return
    o = ort.SessionOptions()
    o.intra_op_num_threads = int(os.environ.get('EP_VOZ_NUCLEOS', '6'))
    k = Kokoro.from_session(ort.InferenceSession(str(BASE / 'kokoro.onnx'), o, providers=['CPUExecutionProvider']), str(BASE / 'voices.bin'))
    ini = time.time()
    seg = 0.0
    for n, (t, l, v) in enumerate(faltam, 1):
        a, sr = k.create(falado(t, l), voice=VOZES[l][v], speed=RITMO, lang=LINGUA[l])
        seg += len(a) / sr
        alvo = arquivo(t, l, v)
        prov = alvo.with_suffix('.novo')
        sf.write(prov, a, sr, format='FLAC')
        prov.replace(alvo)
        if n % 25 == 0 or n == len(faltam):
            g = time.time() - ini
            print(f'{n}/{len(faltam)}  {seg / 60:.1f} min de áudio em {g / 60:.1f} min, faltam uns {g / n * (len(faltam) - n) / 60:.0f} min', flush=True)


def mp3(frases, l, v, alvo):
    """Junta as frases num só arquivo e devolve onde cada uma começa e acaba."""
    pedacos, onde, em = [], {}, 0.0
    for t in dict.fromkeys(frases):
        if not re.search(r'\w', t):
            continue
        a, sr = sf.read(arquivo(t, l, v), dtype='float32')
        onde[t] = [round(em, 3), round(em + len(a) / sr, 3)]
        pedacos += [a, np.zeros(int(sr * PAUSA), dtype='float32')]
        em += len(a) / sr + int(sr * PAUSA) / sr
    if not pedacos:
        return None
    audio = np.concatenate(pedacos)
    audio *= min(10 ** (-20 / 20) / max(1e-6, float(np.sqrt(np.mean(audio[np.abs(audio) > .01] ** 2)))), .97 / float(np.abs(audio).max()))
    with tempfile.TemporaryDirectory() as tmp:
        w = Path(tmp) / 'a.wav'
        sf.write(w, audio, sr)
        nome = f'{alvo}-{hashlib.sha1(w.read_bytes()).hexdigest()[:8]}.mp3'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-ac', '1', '-b:a', '40k', '-map_metadata', '-1', Path(tmp) / 'a.mp3'], check=True)
        return nome, (Path(tmp) / 'a.mp3').read_bytes(), onde


def monta(falas, site):
    feitos, peso = set(), 0
    for l in ('pt', 'en'):
        for v in '123':
            pasta = Path(site) / 'audio' / l / v
            pasta.mkdir(parents=True, exist_ok=True)
            partes = {}
            for p in [{'parte': 0, 'passo': 0, 'frases': [AMOSTRA[l]]}, *falas[l]]:
                r = mp3(p['frases'], l, v, f"{p['parte']}-{p['passo']}")
                if not r:
                    continue
                nome, dados, onde = r
                (pasta / nome).write_bytes(dados)
                feitos.add(pasta / nome)
                peso += len(dados)
                partes.setdefault(p['parte'], {}).update({t: [nome, *x] for t, x in onde.items()})
            for n, frases in partes.items():
                f = pasta / f'parte-{n}.json'
                f.write_text(json.dumps({'frases': frases}, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8', newline='\n')
                feitos.add(f)
            for velho in pasta.iterdir():
                if velho not in feitos:
                    velho.unlink()
    print(f'{len(feitos)} arquivos, {peso / 1e6:.1f} MB')


if __name__ == '__main__':
    falas = json.loads(Path(sys.argv[2]).read_text(encoding='utf-8'))
    grava(falas)
    if sys.argv[1] == 'monta':
        monta(falas, sys.argv[3])
