"""O que as suítes das telas usam em comum.

Antes: `npm ci` e `npm run site` em app/, e `npm run serve-site` (http://127.0.0.1:8797). Outro servidor: EP_B=http://...
"""

import os
import subprocess
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
B = os.environ.get('EP_B', 'http://127.0.0.1:8797').rstrip('/')


def axe() -> str:
    return (SITE / 'app/node_modules/axe-core/axe.min.js').read_text(encoding='utf-8')


def falas() -> Path:
    """Tudo o que o Ouvir pode falar nas histórias, tirado do próprio app."""
    saida = SITE / 'app/node_modules/.falas.json'
    subprocess.run(['node', 'ferramentas/falas.mjs', str(saida)], cwd=SITE / 'app', check=True, capture_output=True)
    return saida
