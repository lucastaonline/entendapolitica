# Entenda Política

Site que explica como a política brasileira funciona, de um jeito que **uma criança de 10 anos entenda**, e mostra **quem está no mandato hoje**, com tudo o que cada pessoa propôs, o que foi aprovado e o que virou lei. **Tudo com fonte. Tudo imparcial.**

As telas são um app em **React + TypeScript + Tailwind CSS + shadcn/ui** (pasta `app/`), montado pela Vercel em cada publicação. Os dados são arquivos JSON em `dados/`, que os robôs atualizam; o app só lê. Não há servidor nem banco de dados.

## As 4 portas

1. **Entenda** (`entenda.html`): um mapa 3D com 10 paradas (o que é política, os Três Poderes, país/estado/cidade, os cargos, o Congresso, como nasce uma lei, eleições, quem julga e fiscaliza, como participar e a urna eletrônica por dentro). Cada parada é uma **historinha em 3D**: um gesto (rolar, arrastar, tecla ou **Continuar**) anda **um momento**, e a câmera acompanha. Em cada passo, **Saber mais** abre o texto completo, o glossário e as fontes. No fim: estrela no mapa e a próxima parada. A parada 10 tem uma trilha avançada, com a parte técnica da urna. **Ouvir** lê a história com vozes gravadas (três opções, feitas por computador). O progresso fica só no aparelho.
2. **Brasil** (`brasil.html`): presidente, vice e ministros; os 81 senadores; os 513 deputados federais; o STF (como alguém chega lá, quem preside, quem indicou cada ministro, as Turmas, a aposentadoria aos 75 anos); e as votações.
3. **Estado** (`estado.html?uf=BA`): a pessoa escolhe no mapa (malha do IBGE) ou digitando. Governador e vice, Assembleia, senadores e deputados federais do estado, votações e cidades.
4. **Cidade** (`cidade.html?ibge=2927408`): as 5.569 cidades. Prefeito e vice (com os casos especiais: interino, cargo vago, afastamento, eleição suplementar), vereadores, votações onde a Câmara publica, a próxima eleição e os sites oficiais. Brasília e Fernando de Noronha têm explicação própria. Os endereços antigos `estado.html?uf=XX&cidade=<IBGE>` levam para lá.

**Pessoa** (`pessoa.html?id=...`): resumo, propostas (com o texto oficial e a situação de cada uma), votações, gastos e histórico. O histórico traz todas as candidaturas desde 1994 (cargo, lugar, partido da época, votos, resultado e fonte), os mandatos na Câmara (desde 1987) e no Senado e o que propôs em cada um. O seletor de mandato mostra a mesma tela só com aquele período (`pessoa.html?id=pres-lula&mandato=dep-1987#propostas`). Ministros do STF têm `id=stf-<slug>`.

**Votações** (`votacoes.html` e `votacao.html?casa=camara&id=...`): todas as votações nominais do Plenário da Câmara e do Senado desde fevereiro de 2023, com o que foi votado, o placar, o voto de cada pessoa e de cada partido, a orientação das lideranças e a regra para aprovar, quando ela é clara. Nas páginas do estado e da cidade, as votações recentes da Casa, onde ela publica o voto de cada um. Onde o texto votado é outro que o da página da Câmara (propostas que andam juntas) ou o número mudou, a tela diz (`votada` e `numeroNaVotacao`; veja "Votações" mais abaixo).

**Outros mandatos**: o seletor no alto de Brasil, estado e cidade mostra quem foi **eleito** em cada mandato anterior, segundo o TSE (desde 1995 no Brasil e nos estados, desde 1997 nas cidades), nas mesmas abas de hoje (`brasil.html?mandato=2019#senado`). Onde o site não tem o dado daquele período, a aba diz isso. Até as posses, `?mandato=2027` mostra quem foi eleito em 2026: o presidente toma posse em 5/1/2027, os governadores em 6/1, o Congresso e quase todas as Assembleias em 1/2, e cada cargo sai do "vai começar" no seu dia. Quem foi eleito e não tem cargo hoje tem um perfil provisório (`pessoa.html?id=e26-<UF>-<SQ_CANDIDATO>`; `BR` para presidente e vice), com os dados do TSE; depois da posse, esse endereço leva à busca. No passado, os nomes não levam a um perfil (os dados antigos do TSE não trazem um jeito seguro de ligar a pessoa a um perfil de hoje).

## Navegação e visual

- **Uma casca só**: no computador, menu lateral com as 4 portas numeradas; no celular, as 4 portas numa barra embaixo. As partes de uma página são abas com endereço próprio (`brasil.html#senado`), sem repetir o menu.
- **Desenho antes de texto**: cada tela começa pelo que se vê (o plenário em que cada peça é uma pessoa, o quarteirão de quem cuida de quê, os ministérios). Quem faz o quê é dito numa **frase curta e completa** ao lado do desenho ("O presidente escolhe os ministros."), nunca só por uma seta. Sequências usam passos numerados. **Saber mais** abre a explicação e a fonte. Todo desenho tem a versão em lista (`?modo=lista`).
- **Busca** em qualquer página: **Ctrl+K** (⌘K), **/** ou o botão. Os arquivos da busca só são baixados quando ela abre.
- **Gaveta**: tocar numa pessoa abre o resumo ao lado, sem sair da lista (`?ver=dep-178866`). **Votação** abre numa janela no meio (tela cheia no celular; `?ver=vot:camara:<id>`, ou `?ver=vl:<id>` no estado e na cidade). Os endereços com `p:`, `stf:` e `min:`, do site antigo, continuam valendo. O Voltar do navegador fecha, e a lista reaparece como estava. Ctrl/⌘ + clique abre a página inteira.
- **Cores**: azul `#1f3a5f` e amarelo `#f2b705`; tema claro e escuro. Os partidos aparecem em ordem alfabética, nos mesmos dois tons, sem as cores deles. Os votos têm cor e também palavra.
- **3D**: as cenas do Entenda usam `three` e só são baixadas ali. Os outros desenhos são SVG. Com "menos movimento" ligado (no aparelho ou no site), nada desliza: a troca é na hora.
- **Nada de fora**: letra (Nunito), ícones e imagens são do próprio site. Só as fotos oficiais e o VLibras (quando a pessoa liga) vêm de outro endereço.
- O que fica guardado, só no aparelho: idioma, leitura, tema, voz, cidade escolhida e paradas feitas (chaves `ep-...`).

## Idiomas

Português e inglês na mesma página, com `?lang=en` (ou pelo botão). No código, `t('texto', 'text')`; nos dados, o campo `x_en` ao lado do `x` (`campo(x, x_en)`). Textos oficiais ficam em português, marcados com `lang="pt-BR"` para o leitor de tela. Os títulos de fontes, situações e tipos que se repetem são traduzidos por `js/traducoes.js`, o único arquivo da pasta `js/` que o app usa.

## Acessibilidade

- Meta: 0 problemas no axe-core (WCAG 2.2 AA), em todas as telas, nos temas claro e escuro.
- Tudo funciona pelo teclado; toque de no mínimo 44 px; nada estoura em 320 px nem com a letra a 200%.
- **Leitura** (botão Aa): tamanho da letra, mais espaço, alto contraste, menos movimento, Ouvir, voz e Libras (VLibras).
- Cor nunca é a única pista, e todo desenho tem o mesmo conteúdo em texto.

## Componentes

shadcn/ui no próprio código, em `app/src/components/ui/`. Para pôr mais um: `npx shadcn add <nome>` dentro de `app/`. Os componentes do site ficam em `app/src/componentes/`. Versões fixas no `package.json`.

## Fases combinadas

1. **Fase 1:** federal completo (presidente, vice, ministros, senadores, deputados federais) + ficha básica (TSE) de governadores, deputados estaduais, prefeitos e vereadores. **Feita**, com as votações da Câmara e do Senado e os mandatos anteriores.
2. **Fase 2:** propostas dos deputados estaduais, Assembleia por Assembleia. **Feita em 21 das 27** (lista oficial nas 27; votações em 10; gastos em 14): ver "Assembleias Legislativas".
3. **Fase 3:** vereadores das capitais e das Câmaras com dados abertos (ex.: SAPL/Interlegis). **Capitais feitas** (lista oficial em 19 de 26, propostas em 8) e 804 Câmaras com SAPL no site; as outras 14 da lista entram aos poucos pelo robô das cidades (ver "Câmaras Municipais").

Mandatos: o site mostra **quem está no cargo hoje** e marca quem foi **eleito/reeleito em 2026**. As listas trocam sozinhas no dia da posse de quem foi eleito (presidente em 5/1/2027 e governadores em 6/1/2027, pela Emenda Constitucional 111/2021; Congresso em 1º/2/2027; prefeitos e vereadores em 1º/1/2029). Qual é o mandato de hoje sai das datas de posse (`scripts/mandatos.py`, a mesma regra para os coletores e para o navegador), nunca de um ano escrito no código. Os mandatos anteriores (quem foi eleito em cada um, segundo o TSE) ficam no campo **Ver outro mandato**.

## Regras de imparcialidade (valem para tudo)

1. **Mesma régua para todos.** Os mesmos campos, calculados do mesmo jeito, para todo mundo.
2. **Fonte em tudo.** Todo bloco de informação tem `fonte` (órgão oficial: Câmara, Senado, TSE, IBGE, Planalto, Diário Oficial; ou imprensa quando não houver fonte oficial).
3. **Ordem neutra.** Listas em ordem alfabética, ou na ordem oficial da própria instituição quando ela existe (os ministros do STF aparecem como o STF os lista: o presidente, o vice e os outros por antiguidade, nunca agrupados por quem os indicou). Nada de ranking de "melhor" ou "pior".
4. **Sem cores de partido.** Nenhum partido tem cor própria. No plenário, cada fatia é um partido e as fatias alternam dois tons neutros de azul só para separar uma da vizinha (do maior partido para o menor; na página do Brasil, em ordem alfabética); o partido em destaque acende em amarelo.
5. **Linguagem neutra.** Sem adjetivos de valor ("bom", "ruim", "polêmico", "importante"). As propostas aparecem com o texto oficial, sem comentário; se um dia houver explicações simples, elas dizem **o que a proposta faz**, nunca se é boa.
6. **Quem fez de verdade.** Separar **autor(a) principal** de **coautor(a)** (quem só assinou junto).
7. **Contexto nos números.** Ex.: "propor muitos projetos não quer dizer trabalhar mais ou melhor".
8. **Canal para corrigir.** Formulário "Viu algo errado ou que parece puxar para um lado?".

## Estrutura

```
app/                  o app (React 19, Vite, TypeScript, Tailwind CSS 4, shadcn/ui, three)
  src/paginas/        uma pasta por tela: inicio, brasil, estado, cidade, pessoa, votacao, votacoes, entenda, info (dados, imparcialidade e 404)
  src/componentes/    peças do site (moldura, busca, gaveta, janela da votação, filtros, leitura, ouvir)
  src/components/ui/  shadcn/ui
  src/diagramas/      os desenhos em SVG (plenário, quarteirão, ministérios, STF, votação, linha do tempo)
  src/cena3d/         as cenas em 3D do Entenda: roteiro.ts (câmera, pessoas e peças por momento) e cenas/parteN.ts
  src/lib/            leitura dos dados, idioma, endereços, busca, histórico, voz e textos que se repetem
  ferramentas/        monta-site.mjs (junta o que vai para o ar), serve-site.mjs (imita a Vercel no computador) e falas.mjs (as frases das vozes)
  *.html              uma entrada por endereço, com título, descrição e imagem de compartilhamento
  site/               a saída montada (não vai para o repositório)
conteudo/entenda/     o texto das 10 paradas (parte-N.json), em inglês (en/) e o roteiro das historinhas (historia/)
audio/                as vozes gravadas do Entenda, por idioma e voz; feitas por scripts/voz/gravar.py
dados/                tudo o que os scripts geram (JSON); não edite à mão, exceto dados/manual/. dados/historico/ é feito por scripts/historico.py e dados/trajetoria/ por scripts/trajetoria.py, que rodam à mão
img/                  fotos e a imagem de compartilhamento
js/traducoes.js       a tradução de títulos de fontes, situações e tipos; é do site antigo, e o app ainda usa
scripts/              coletores em Python (só biblioteca padrão + Pillow):
  camara.py, senado.py, executivo.py, tse.py   Câmara, Senado, presidente e vice, TSE e IBGE (todo dia; os arquivos de 2024 do TSE, toda semana; ibge.py: se a API do IBGE não responder, vale a lista guardada em .cache/ibge ou a cópia scripts/ibge_localidades.json; o DivulgaCandContas recusa o robô: vale o que ficou guardado em dados/tse/divulga_2024.json)
  votacoes.py         categoria, placar, quórum e orientações de cada votação; grava dados/votacoes/<casa>/<id>.json (chamado pelo camara.py e pelo senado.py)
  votos_casas.py      as votações recentes de cada Assembleia e Câmara Municipal com o voto de cada pessoa (dados/votacoes/assembleias/<UF>.json e dados/votacoes/camaras/<IBGE>.json), a partir dos perfis e dos arquivos das cidades; roda no fim do montar.py
  legislativos.py     roda os coletores das Assembleias (scripts/assembleias/<uf>.py) e das Câmaras Municipais (scripts/camaras/c<IBGE>.py nas capitais; as Câmaras com SAPL de scripts/camaras/sapl_cidades.json)
  regional.py         ajudas comuns desses coletores (formato dos arquivos, casar cada pessoa com o TSE)
  mandatos.py         datas de posse e qual mandato está em curso em cada data (a regra da "virada" de mandato)
  simplificar.py, montar.py   explicações simples (IA; só com OPENAI_API_KEY, hoje não gera nada) e a junção final (todo dia)
  historico.py, mapa.py       mandatos anteriores e mapa do Brasil (à mão)
  conferir_manual.py          avisa quando a pesquisa à mão de quem está no cargo (dados/manual/) ficou velha (todo dia; só avisa, não muda nada)
  trajetoria.py               a história de cada pessoa (candidaturas desde 1994, mandatos na Câmara e no Senado e o que propôs em cada um), por enquanto à mão, depois do montar.py (e sempre que mudar quem está num cargo em dados/manual/)
  stf.py                      ministros do STF (sites do STF e Dados Abertos do Senado): roda no robô diário, mas só lê uma vez por semana
  eleitos.py                  quem foi eleito em 2026, até a posse (TSE): grava dados/eleitos/; roda no robô diário, depois do montar.py (que roda de novo em seguida)
  municipios/mapear.py        mapa das Câmaras Municipais e prefeituras (sites oficiais, sistema de propostas, Diário Oficial, pedido de informação)
  municipios/diarios.py       leis e vetos de cada prefeitura (Diários Oficiais e páginas oficiais de leis), só onde a contagem é segura
  atualizar_do_brasil.py      à mão, num computador no Brasil: lê de novo as Casas que os robôs do GitHub não conseguem ler, renova as respostas do DivulgaCandContas e publica
.github/workflows/    atualizar.yml (robô diário) e cidades.yml (robô das cidades: o mapa das Câmaras e prefeituras e as leis e vetos das prefeituras, um grupo de estados por dia, e as Câmaras com SAPL, as cidades do dia da semana)
.vercelignore         o que vai para o repositório mas não para o site (scripts, testes e arquivos de trabalho dos coletores); o monta-site.mjs segue a mesma lista
vercel.json           como a Vercel monta o site, o cache e quando publica
testes/               ver "Testes"
```

As páginas `.html` da raiz, `css/`, `vendor/` e o resto de `js/` são do site antigo e não vão para o ar. Dá para apagar depois que o site novo estiver publicado e conferido, menos `js/traducoes.js`.

Para ver no computador (Node 22.22 ou mais novo):

```
cd app
npm ci
npm run dev                      # http://127.0.0.1:8791, lendo ../dados
npm run site                     # monta em app/site o mesmo que a Vercel publica
npm run serve-site               # http://127.0.0.1:8797: serve app/site com os mesmos endereços e cabeçalhos da Vercel
```

## Testes

Precisam do Python com o Playwright e o Edge, e do `npm ci` (o axe-core vem do `app/node_modules`). O endereço testado é o de `EP_B` (padrão: http://127.0.0.1:8797, o `serve-site`); o navegador abre sem janela. Os testes de tela saem com erro quando algo falha.

| Suíte | O que confere |
|---|---|
| `telas.py [comportamento\|axe] [parte]` | cada tela no computador e no celular: botões, abas, filtros, gaveta, votação, busca, teclado, Voltar, endereços antigos, outros mandatos, o relógio adiantado para as posses de 2027, STF, eleitos, inglês, 320 px; `axe` nos dois temas |
| `numeros.py [--tudo] [ids]` | pessoas sorteadas de cada Assembleia, Câmara Municipal, prefeitura, governo, Congresso, STF e eleitos: os números da tela contra `dados/`, em cada aba |
| `prefeitos.py` | quem governa hoje as cidades em que o prefeito saiu, eleições suplementares, vice vago ou afastado e a ficha automática (com `.cache/tse`) |
| `varre_estados.py`, `largura.py`, `vaos.py` | os 27 estados; nada estoura para o lado, também com letra grande (`largura.py escala=2`; as linhas CORTE são só aviso de texto apertado num botão); nenhum vão em branco |
| `entenda.py [conteudo\|comportamento\|axe]` | cada passo das 10 paradas contra `conteudo/entenda` (pt e en), o jeito de andar, recarregar, Voltar, endereços antigos, simuladores, quiz e a urna |
| `entenda_gestos.py` | um gesto = um momento: roda, touchpad, dedo, pinça, teclas, letra a 200%, menos movimento; também no Firefox e no WebKit |
| `voz_gravada.py`, `voz_arquivos.py`, `voz_navegador.py` | o Ouvir: as vozes gravadas, a troca de voz, arquivo que falha e a voz do navegador |
| `publicacao.py` | o site montado: páginas, cabeçalhos, cache, sitemap, ícones, compartilhamento, nada de outro servidor e o peso; com `EP_B=https://entendapolitica.vercel.app`, o site no ar |
| `verifica_texto.py "pagina.html?lang=en" ...` | "undefined", "null" e português solto nas páginas pedidas |

As que dependem do tempo (`entenda.py comportamento`, `entenda_gestos.py` e as de voz) devem rodar sem outro navegador de teste aberto. As fotos do TSE não carregam no navegador sem janela (o firewall do TSE barra); num navegador normal, carregam.

Dos robôs, sem servidor e sem rede:

| Suíte | O que confere |
|---|---|
| `virada_robo.py`, `publicar_robo.py`, `posse_robo.py` | a troca de mandato em cada posse, os dias de publicar e quem sai do arquivo dos eleitos (o último usa os arquivos do TSE em `.cache/tse` e baixa os que faltarem) |
| `eleitos_robo.py`, `stf_robo.py`, `prefeitos_robo.py`, `conferir_manual_robo.py` | o que acontece quando um site cai, não responde ou muda: os dados de antes ficam |
| `camara_robo.py`, `lista_camara_robo.py`, `votada_robo.py`, `votos_casas_robo.py` | a Câmara dos Deputados, a lista dos vereadores, a proposta que foi votada de verdade e as votações das Casas |
| `trajetoria_robo.py` | a ligação entre eleições (homônimos não se juntam) e a parte de cada id, igual no Python e no app |
| `diarios_titulos.py`, `diarios_falhas.py`, `diarios_robo.py`, `mapa_diario.py`, `limpa_fontes.py` | leis e vetos nos Diários Oficiais e a limpeza das fontes |

`gerar_imagens.py` gera os ícones e a imagem de compartilhamento (`testes/og.html` → `img/compartilhar.jpg`).

As suítes do site antigo (`interacao*.py`, `acessibilidade.py`, `captura.py`, `trajetoria.py`) saíram junto com as telas que elas testavam. O que cada uma cobria agora está em:

| Antes | Agora |
|---|---|
| `acessibilidade.py` | `telas.py axe`, `entenda.py axe` |
| `interacao.py`, `_casca`, `_navegacao`, `_abas`, `ajuda_abas.py`, `captura.py` | `telas.py`, `largura.py`, `vaos.py`, `publicacao.py` |
| `_d`, `_d_regional`, `_mandatos_layout`, `_historico`, `_stf`, `_votacoes` | `telas.py` (brasil, estado, votos, cargos), `varre_estados.py` |
| `_eleitos` | `telas.py` (brasil, estado), `numeros.py`, `posse_robo.py` |
| `_perfil_mandato`, `trajetoria.py` | `telas.py`, `numeros.py` |
| `_prefeitos`, `_prefeituras` | `prefeitos.py`, `numeros.py` |
| `_camaras`, `_capitais_a/b/c`, `_ale_sse`, `_assembleias_nco`, `_assembleias_votos` | `numeros.py`, `telas.py` (estado, cargos, fontes) |
| `_urna` | `entenda.py`, `entenda_gestos.py` |

## Como os dados são atualizados

**Ler todo dia, publicar 1 vez por mês.** Os robôs (`atualizar.yml` e `cidades.yml`) leem as fontes todo dia e guardam o que leram no repositório, mas o site só é publicado na Vercel no **dia 1º de cada mês**, nos **dias de posse** (o site troca de mandato nesse dia; as datas vêm de `scripts/mandatos.py`) e **quando alguém pede**: rodar um robô à mão marcando "publicar" (aba Actions > Run workflow), a atualização do Brasil (`scripts/atualizar_do_brasil.py`) ou um commit com `[publicar]` na mensagem. Quem decide é o `scripts/publicar_hoje.py` (o robô diário põe `[publicar]` na mensagem do commit nesses dias, e faz o commit mesmo sem mudança na rodada), e o `vercel.json` (`ignoreCommand`) faz a Vercel ignorar todo commit sem `[publicar]` no título (a primeira linha da mensagem). Motivo: cada publicação guarda uma cópia inteira do site na Vercel (uns 13 mil arquivos, 580 MB, com as vozes gravadas); com duas publicações por dia, o espaço de publicações da Vercel chegou a 11 GB em 4/11/2026. A leitura continua diária porque as Câmaras e Assembleias são lidas aos poucos, um pedaço por dia. A Vercel também apaga sozinha as publicações antigas (política de retenção, nas configurações do projeto).

`.github/workflows/atualizar.yml` roda todo dia às 6h (Brasília), nesta ordem:
1. `scripts/camara.py` (Câmara), `scripts/senado.py` (Senado), `scripts/executivo.py` (presidente e vice), `scripts/stf.py` (ministros do STF; lê os sites uma vez por semana), `scripts/tse.py` (TSE e IBGE: estados, cidades, eleições, bens, busca) e `scripts/legislativos.py` (Assembleias Legislativas e Câmaras Municipais com dados abertos; se o site de uma Casa estiver fora do ar, fica a lista da última rodada que deu certo). O `camara.py` e o `senado.py` também gravam um arquivo por votação em `dados/votacoes/<casa>/` (com `scripts/votacoes.py`; para refazer só as votações a partir do que já foi baixado: `python scripts/votacoes.py --cache` e depois `python scripts/montar.py`);
2. `scripts/simplificar.py`: escreveria, com IA, a explicação simples (português e inglês) das propostas, a partir da ementa oficial. **Hoje não gera nada, e o site mostra só o texto oficial (a ementa) de cada proposta, com o link da Casa** (decisão do Lucas, 5/11/2026: uma IA paga custaria demais para as ~267 mil propostas). O GitHub Models, que o robô usava, foi desligado pelo GitHub em 30/07/2026 (o endereço responde "OK" em texto a qualquer pedido) e nunca chegou a gerar explicações. O passo continua no robô e só gera algo se houver o segredo `OPENAI_API_KEY`; sem ele, avisa no log e sai na hora (rodado à mão, o script também aceita `SIMPLIFICAR_PROVEDOR=copilot`, o GitHub Copilot CLI, que gasta os créditos de IA do plano Copilot). Se o provedor recusar (chave errada, sem permissão, cota esgotada, resposta que não é da API) ou falhar 3 vezes seguidas, para e mostra no log o status e o começo da resposta. No máximo 60 minutos por dia (`MINUTOS`). As explicações ficam em `dados/simples/` (no repositório, gravadas a cada 10 pedidos, no fim e se o passo for interrompido). Ordem: rodízio por pessoa (a cada rodada, cada político ganha a explicação da sua proposta mais nova que ainda falta), sem prioridade para quem governa. Um programa confere cada explicação antes de publicar (no máximo 35 palavras em português e 45 em inglês, palavras de opinião proibidas — menos nomes próprios e termos copiados da ementa, como "Boa Vista" e "ensino fundamental" —, números e trechos entre aspas que precisam existir na ementa, português que não seja inglês); a que for recusada 2 vezes fica só com o texto oficial (`dados/simples-recusadas.json`). Para testar sem gravar: `python scripts/simplificar.py --teste 20 --sem-salvar`. Se um dia houver explicações, o perfil e as votações já as mostram (com o rótulo "feita por IA" e a nota da IA no perfil); aí, a seção `imparcialidade.html#ia` (hoje "O texto oficial das propostas") precisa voltar a descrever as regras da IA;
3. `scripts/montar.py`: junta tudo (TSE nos perfis, explicações simples nos perfis e nas votações, textos em inglês da eleição de 2026, listas oficiais das Assembleias e Câmaras nas páginas do estado e da cidade, os ministros do STF, os perfis e26- e os vereadores eleitos em 2026 na busca, as votações recentes de cada Assembleia e Câmara Municipal com o voto de cada pessoa (`scripts/votos_casas.py`), sitemap); depois, `scripts/tse.py --so-2026` (os selos "eleito/reeleito em 2026" de todos os que estão na lista oficial de cada Assembleia, inclusive os suplentes que assumiram: o `tse.py` completo só conhece os eleitos de 2022), `scripts/eleitos.py` (quem foi eleito em 2026, até a posse) e o `montar.py` de novo: o `eleitos.py` liga os eleitos a quem tem cargo hoje pelas fichas das cidades e dos estados, e é o `montar.py` que põe nelas as listas oficiais das Câmaras e Assembleias;
4. faz commit só do que mudou de verdade (datas de consulta não contam) e a Vercel publica sozinha. Os caches (`.cache/`) são guardados no fim, mesmo se alguma etapa falhar ou o tempo acabar, para o que já foi baixado não se perder.

O robô das cidades (`.github/workflows/cidades.yml`, todo dia de madrugada, antes do diário; os dois nunca rodam ao mesmo tempo) atualiza, para o grupo de estados do dia, o mapa das Câmaras e prefeituras (`scripts/municipios/mapear.py --rodizio`) e as leis e vetos das prefeituras (`scripts/municipios/diarios.py --rodizio --minutos 40`), e as Câmaras com SAPL: as cidades do dia da semana e as que ainda não terminaram a primeira carga (`python scripts/legislativos.py sapl --parte hoje --pendentes --paralelo 40 --minutos 150`), com o cache `.cache/camaras` guardado entre as rodadas (o mesmo do passo das capitais no robô diário).

**Do Brasil, à mão.** Os robôs rodam no GitHub, fora do Brasil, e alguns sites oficiais de Assembleias e Câmaras Municipais não aceitam esse acesso (recusam, não respondem ou mandam regras que proíbem a leitura): essas Casas ficam com os dados da última leitura completa, e o site mostra essa data ("Última atualização dos dados", no quadro da Casa nas páginas do estado e da cidade, e "Dados da Assembleia/Câmara atualizados em" no topo do perfil; em amarelo quando tem mais de 8 dias). A data é o `conferido` de cada Casa em `dados/legislativos.json` (o dia da última leitura completa que deu certo, gravado pelo `scripts/legislativos.py`), que o `montar.py` leva para `infoCasa.conferido`. Para atualizar essas Casas, num computador no Brasil: `python scripts/atualizar_do_brasil.py --so-ver` (o que está atrasado e por quê) e `python scripts/atualizar_do_brasil.py --publicar` (lê de novo só as atrasadas, roda o `montar.py` e faz o commit e o push só dos dados; não roda com um robô do GitHub rodando). Toda rodada também renova as respostas do DivulgaCandContas que o robô usa (`dados/tse/divulga_2024.json`; veja "Quando o DivulgaCandContas recusa o robô"). Opções: `--todas` (todas as Assembleias e capitais), `--casas BA RN 2111300`, `--mapa` (o mapa das cidades) e `--diarios` (as leis das prefeituras). Não há rotina automática: roda quando alguém pede (a skill `entendapolitica-atualizar` do Copilot, no computador do Lucas, faz isso).

**Troca de mandato.** Ninguém precisa mexer no código quando um mandato acaba: `scripts/mandatos.py` sabe a data de posse de cada cargo (presidente em 5/1 e governadores em 6/1 a partir de 2027, pela EC 111/2021; Congresso em 1º/2; prefeitos e vereadores em 1º/1) e os coletores perguntam a ele qual mandato está em curso. No dia da posse, presidente, vice, governadores, deputados estaduais e as legislaturas da Câmara e do Senado trocam sozinhos, e os selos "Eleito em 2026" saem. As pesquisas à mão dizem de qual mandato são (`"eleicao": 2022` em `governadores.json`, `"eleicao": 2024` em `prefeitos.json`, `"mandatoInicio"` em `ministros.json`): quando um mandato novo começa, a de governadores deixa de valer (o site mostra quem ganhou, com "aConfirmar") e a de ministros ganha um aviso, até serem refeitas. Para as eleições municipais de 2028, `tse.py` ainda precisa aprender o ano novo (`ORDINARIAS`, `ID_DIVULGA` e a leitura de 2024).

**Ministros do STF.** `scripts/stf.py` (no robô diário, antes de juntar tudo) lê os sites do STF (a página "O STF", as Pastas dos Ministros da Biblioteca do STF, as Turmas, a lista de presidentes e a de ministros por antiguidade) e a API de Dados Abertos do Senado (a mensagem de cada indicação, a CCJ e o Plenário) e grava `dados/stf.json` e as fotos `img/pessoas/stf-<slug>.jpg`. Roda todo dia, mas só lê os sites uma vez por semana: se o `conferido` do arquivo tem menos de 7 dias, sai sem pedir nada. Se um site estiver fora do ar ou a leitura vier incompleta (menos de 8 ministros, ou alguém sem nascimento, sem posse, sem quem indicou ou sem o placar do Senado), fica o arquivo de antes; se só o Senado cair, cada ministro fica com o bloco do Senado de antes; sem a foto nova, fica a de antes. Quando a composição muda (aposentadoria, posse, presidência, Turmas, indicação nova no Senado, cadeira vazia), o log mostra `⚠️ STF: ...` e o resumo do Actions ganha um aviso. Ninguém precisa mexer no código quando um ministro se aposenta ou toma posse: quem entra ganha o id `stf-<slug>`, e quem sai deixa a seção, a busca e o sitemap na mesma rodada (o `montar.py` refaz as entradas `stf-`). Para ler já: `python scripts/stf.py --agora`; para refazer o arquivo só com o que está no cache (`.cache/stf/`), sem rede: `python scripts/stf.py --cache` (a data `conferido` continua a da última leitura de verdade). O cache entra no cache "outros" do robô.

**Depois de um 2º turno.** Os dados abertos de candidaturas do TSE (`consulta_cand`) levam alguns dias para trazer a situação depois do 2º turno (até lá, a linha do 2º turno vem com `#NULO`). Enquanto isso, o `tse.py` (`Base2026._completar_2turno`) lê a totalização final de cada 2º turno de presidente e de governador no sistema de resultados do TSE (`resultados.tse.jus.br/oficial/ele<ano>/<eleição do 2º turno>/dados/<uf>/<uf>-c<cargo>-e<eleição>-u.json`, só quando `"tf": "s"`) e põe esse arquivo como fonte junto com a candidatura. Quando os dados abertos chegam, eles passam a valer sozinhos. Depois do resultado final, rode `python scripts/historico.py` (o mandato seguinte entra no histórico).

**Quem assume (eleitos de 2026).** `scripts/eleitos.py` (no robô diário, depois do `montar.py`, que roda de novo em seguida; só biblioteca padrão) junta as candidaturas de 2026 (`tse.Base2026`, com a situação depois do 2º turno), os bens declarados, a votação por município e zona e quem tem cargo hoje (as listas do site), e grava `dados/eleitos/BR.json`, `dados/eleitos/<UF>.json` (um por estado) e `dados/eleitos/municipal.json`. As pessoas são ligadas pelo CPF (sem CPF, nome civil + nascimento; nunca só pelo nome), e o CPF não vai para os arquivos. Quem o site ainda mostra como presidente, governador ou prefeito, mas foi eleito para outro cargo, deixou o cargo 6 meses antes da eleição (Constituição, art. 14, § 6º): conta como "sem cargo eletivo hoje", e o link vai para o perfil que já existe. A votação por município e zona (~460 MB) é baixada para `.cache/eleitos/` no máximo uma vez a cada 7 dias, somada por candidatura e apagada (ficam só as somas, em `votos_2026.json`). As eleições suplementares vêm do DivulgaCandContas do TSE (um pedido por vez, 1,2 s entre pedidos, cache em `.cache/eleitos/divulga/`; com 2 falhas seguidas, ele para de pedir naquela rodada e fica o que estava publicado). Se o TSE não responder, ficam os arquivos de antes. Cada cargo sai dos arquivos no dia da posse (`mandatos.antes_da_posse`: Roraima em 1º/1/2027, presidência em 5/1, governos e a Câmara Legislativa do DF em 6/1, Rio Grande do Sul em 31/1, Congresso e as outras Assembleias em 1º/2); o arquivo que fica vazio é apagado e o mandato 2027 some do campo "Ver outro mandato" depois da última posse (fica só o `municipal.json`, com a próxima eleição municipal). Para ver o que acontece em outra data: `python scripts/eleitos.py --hoje 2027-01-07 --saida <pasta>`. O `montar.py` põe os perfis `e26-` e os vereadores eleitos em 2026 na busca, os `e26-` no sitemap e o selo "Eleito em 2026" nas fichas das cidades (`eleitos.busca_e_selos` e `eleitos.urls_sitemap`). A data da próxima eleição municipal sai da regra da Constituição (1º domingo de outubro; 2º turno no último domingo; posse em 1º de janeiro), conferida no quadro das Emendas Constitucionais do Planalto em 29/10/2026 (até a EC 141; `EC_CONFERIDA` no script): se uma emenda mudar a data, mude o script. Para as eleições de 2030, o script precisa aprender o ano novo (`ANO`), como o `tse.py`.

**Quando o IBGE não responde.** De 26 a 28/10/2026 a API do IBGE não respondeu ao robô do GitHub (tempo esgotado), e o `tse.py` parava ali, sem refazer estados, cidades e busca (o passo segue com erro, então o resto do robô rodava e ninguém via). Agora o `ibge.py` tenta 2 vezes, com 60 s, e, sem resposta, usa a lista guardada no cache e, sem ela, a cópia reduzida que vai no repositório (`scripts/ibge_localidades.json`: código e nome de cada município, sigla e nome de cada estado; `python scripts/ibge.py`, de um computador que alcança o IBGE, atualiza a cópia).

**Quando o DivulgaCandContas recusa o robô.** O DivulgaCandContas, do TSE, recusa o robô do GitHub (HTTP 403, fora do Brasil). O `tse.py` usa ele para 2 coisas que os dados abertos não trazem: o resultado de 2024 das cidades que aparecem "sem definição" nos dados abertos (prefeito, vice e vereadores; em 29/10/2026, 31 cidades) e o código das eleições suplementares (vai no endereço da foto de quem foi eleito numa delas). Em 29/10/2026, a primeira rodada do robô que chegou às cidades estragou 63 delas (8 ficaram sem prefeito, 21 com menos vereadores e as outras sem as fotos de prefeito e vice); os dados foram refeitos no mesmo dia. Agora o que ele responde numa rodada que deu certo fica guardado em `dados/tse/divulga_2024.json` (no repositório, não no site: `.vercelignore`) e vale quando ele recusar; o que o robô pediu e não tinha guardado fica em `_faltam`. Cada resposta guarda o dia em que ele respondeu (`_datas`), e é esse dia que aparece na fonte das fichas feitas com ela (no robô, nunca o dia da rodada); uma resposta mais antiga (ex.: `--cache` com um cache velho) não troca uma guardada mais nova. O `scripts/atualizar_do_brasil.py` (de um computador no Brasil) pede tudo de novo a cada rodada (`python scripts/tse.py --so-divulga`: uns 60 pedidos, segundos, sem os arquivos grandes do TSE), e o robô diário seguinte refaz as cidades com as respostas novas. Quem aparece como eleito só pelo DivulgaCandContas fica sem número de votos (nos dados abertos, os votos de quem concorreu sub judice aparecem como "Anulado sub judice", 0 válidos).

**Cidades sem prefeito eleito (cassação ou registro negado).** Quando o TSE não mostra ninguém eleito prefeito em 2024 numa cidade (nem numa eleição suplementar), o `tse.py` procura nos votos por município e zona (dados abertos; o arquivo semanal de 2024) quem teve mais votos para prefeito, contando os anulados (`QT_VOTOS_NOMINAIS`), e por quê os votos dele não valem: `DS_SITUACAO_CASSACAO` ("CASSADO", "CASSADO COM RECURSO") ou `DS_SITUACAO_JULGAMENTO` ("INDEFERIDO..."), com o destino dos votos ("Anulado", "Anulado sub judice"). Isso vem dos dados abertos e funciona no robô do GitHub. O número do processo de cassação, a situação dele e os motivos registrados vêm da página da candidatura no DivulgaCandContas (`candidatura/buscar`, guardada em `divulga_2024.json` como `candidato/<UE>/<SQ>`; resposta vazia ou de outra candidatura vale como recusa: fica a guardada); o link do processo é a consulta pública unificada do PJe (`consultaunificadapje.tse.jus.br`, o mesmo que o DivulgaCandContas abre na aba Processos; pede um clique em "Sou humano"). A ficha ganha `maisVotado2024`, e a página da cidade mostra o quadro "Eleição de 2024" com a fonte ao lado do texto. Em 5/11/2026: Equador/RN, São Miguel do Gostoso/RN, Sarutaiá/SP e Narandiba/SP (cassação) e Mercês/MG e Tucuruí/PA (registro negado, com recurso). Quem governa no lugar (em geral, o presidente da Câmara, interino) não está em nenhum dado aberto: é pesquisa à mão em `dados/manual/prefeitos.json`, com `"interino": true` e fontes oficiais quando houver (Diário Oficial, site da prefeitura ou da Câmara).

**Prefeitos que concorrem a outro cargo e eleições suplementares.** Pela Constituição (art. 14, § 6º), o prefeito que concorre a outro cargo deixa a prefeitura até 6 meses antes da eleição. Todo dia, o `tse.py` confere se quem a ficha da cidade mostra como prefeito(a) pediu registro de candidatura na eleição geral (ligação pelo CPF; sem CPF, nome civil + data de nascimento — os dados abertos de 2024 trazem o CPF como "-4", não divulgado —; nunca só o nome). Se pediu e não há pesquisa à mão feita depois do prazo, a ficha deixa de mostrar a pessoa como prefeita: diz o que ela fez na eleição (com a candidatura no TSE e a Constituição como fontes), que quem governa hoje não foi conferido e leva ao site oficial da prefeitura; o log mostra `⚠️ Prefeitos: ...` com as cidades para a pesquisa à mão em `dados/manual/prefeitos.json`, e o resumo do Actions ganha um aviso. Nomes quase iguais (mesma data de nascimento e mesma UF) só vão para o log, para conferir à mão. As candidaturas e os votos da eleição municipal do mandato em curso (2024, até a posse de 1º/1/2029) são baixados de novo uma vez por semana (o dia do último download fica em `.cache/tse/semanais.json`, e o nome do cache do Actions, `tse.chave_cache()`, muda com a semana), porque o TSE põe neles as eleições suplementares; se o TSE não responder, fica o arquivo de antes. Para refazer as fichas só com o que está no cache, sem rede: `python scripts/tse.py --cache` e depois `python scripts/montar.py`. Quem deixou a prefeitura e foi eleito em 2026 ganha o perfil `e26-` no `eleitos.py` ("Era prefeito(a) em ..."), e o `montar.py` não liga ao perfil de quem governa hoje os dados a mais (leis, projetos) contados antes do dia em que essa pessoa assumiu.

O mapa do Brasil da página do estado (`dados/mapa-brasil.json`: o contorno real de cada estado, da malha oficial do IBGE, já desenhado, e o lugar da sigla) é feito por `scripts/mapa.py`. O contorno dos estados quase nunca muda, então ele não roda todo dia: rode à mão se o IBGE mudar a malha.

Os mandatos anteriores (`dados/historico/`) são feitos por `scripts/historico.py`, a partir dos dados abertos do TSE (candidaturas de 1994 a 2026 e o resultado de 1990, para o Senado de 1995 a 1998) e, para os ministros, de `dados/manual/ministros-anteriores.json`. O passado não muda, então ele **não roda todo dia**: rode à mão (`python scripts/historico.py`, uns 40 s com o cache; na primeira vez baixa uns 650 MB para `.cache/tse/`; só os ministros: `python scripts/historico.py --ministros`, sem baixar nada). Rode de novo quando o resultado de uma eleição fechar: o mandato novo entra sozinho no índice e, no dia da posse, o de antes vira passado (até lá, ele não aparece no campo "Ver outro mandato"). Enquanto os dados abertos ainda não trazem o 2º turno, o `historico.py` usa a mesma totalização final do sistema de resultados do TSE que o `tse.py` (`completar_2turno`), com a fonte na ficha de quem venceu. O mandato 2027–2030 entrou em 26/10/2026, depois do 2º turno de 2026.

**A história de cada pessoa (`dados/trajetoria/`).** `scripts/trajetoria.py` (por enquanto à mão, depois do `montar.py`; a primeira rodada sem cache baixa ~2 GB do TSE) junta, para cada pessoa com perfil no site, todas as candidaturas nos dados abertos do TSE desde 1994 (ordinárias e suplementares), com o resultado e os votos (a soma da votação por município e zona), os mandatos na Câmara (API e arquivos anuais de proposições desde 1987: quem exerceu cada legislatura, inclusive suplentes, e as propostas de cada um) e no Senado (mandatos, exercícios e processos de autoria) e, das fichas do site, o vice que assumiu e o suplente em exercício. **Ligação entre eleições, nunca só pelo nome:** CPF; senão o título de eleitor (com o nascimento batendo, ou o nome batendo e o nascimento com um só algarismo diferente); senão nome civil + data de nascimento exatos, só quando ninguém mais tem o mesmo nome e nascimento com outro CPF ou título. Em 1994 e 1996 o TSE não tem CPF nem título, e em 1996 falta o nascimento de muitos candidatos: o perfil avisa quando pode faltar uma candidatura desses anos. CPF e título ficam só no cache. As 256 partes (`dados/trajetoria/<00-ff>.json`; o balde é a conta FNV-1a do id, a mesma do `app/src/lib/trajetoria.ts`) evitam um arquivo por pessoa. O índice das candidaturas e os votos ficam em `.cache/trajetoria/` (~280 MB; na primeira vez, baixa ~2 GB do TSE e apaga depois de resumir). Se a rodada achar menos de 97% do que está publicado (cache faltando, Câmara ou Senado fora do ar), nada é gravado (`--forcar` grava mesmo assim). Quando os dados abertos e o DivulgaCandContas dão resultados diferentes, vale o dos dados abertos. Os casos duvidosos vão para `.cache/trajetoria/conferir.txt`. Ministros de Estado ficam sem as eleições: a lista oficial não traz nome completo nem nascimento. Para ver uma pessoa sem gravar: `python scripts/trajetoria.py --id dep-204379`. Para o perfil por mandato, o mesmo script guarda, de quem já foi deputado(a) federal ou senador(a) e hoje não tem perfil na Casa, a lista do que propôs em cada mandato (`dados/trajetoria/propostas/`, 64 partes; balde = conta FNV-1a de "<casa>-<id>"), com a mesma régua de autoria e situação do `camara.py` e do `senado.py`, a partir dos arquivos anuais da Câmara (que o `camara.py` já baixa) e dos processos de autoria do Senado (que a trajetória já pedia). Quando a pessoa tem perfil de hoje na Casa, o mandato só aponta para ele (`pf`), e a página filtra a lista pelas datas. Quem ganhou perfil depois da última rodada fica sem a aba História (ou só com "Mandatos anteriores no mesmo cargo") até a próxima.

Correções à mão (sempre com fonte): `dados/manual/governadores.json`, `dados/manual/ministros.json`, `dados/manual/prefeitos.json` (quando quem está no cargo hoje não é quem o TSE mostra: morte, renúncia, cassação, o prefeito que deixou o cargo para concorrer a outro, o presidente da Câmara que governa até a posse de quem vai ser ou foi eleito numa eleição suplementar; cada cidade tem `"conferido"`, o dia da pesquisa, e pode ter `"ate"`, o último dia em que ela vale — por exemplo, o dia marcado para a posse dos eleitos numa suplementar —; a pesquisa deixa de valer depois do `ate` ou se o TSE mostrar uma eleição suplementar feita depois do `conferido`: a ficha volta a mostrar o que vem do TSE e o log do robô pede para rever a entrada. Quando não se acha quem governa, a entrada usa `"vago": true` com a nota e as fontes, como em Buritis/MG; o presidente da Câmara que governa de forma temporária leva `"interino": true`) `dados/manual/presidentes.json` (presidente e vice dos mandatos anteriores: só o que o TSE não tem, como o vice de 1994 e 1998 e o 2º turno de 2006, e o que mudou durante um mandato, como em 2016) e `dados/manual/ministros-anteriores.json` (ministros dos governos de 1995 a 2022: transcrito das listas da Biblioteca da Presidência e dos decretos do Diário Oficial, cada pessoa com a sua fonte; para corrigir, mude aqui e rode `python scripts/historico.py --ministros`).

### Câmaras Municipais

As Câmaras Municipais entram de dois jeitos, sempre lendo só o sistema oficial de cada Câmara:

- **Capitais** (`python scripts/legislativos.py camaras --paralelo 26 --minutos 60`, no robô diário: todas ao mesmo tempo,
  cada uma no seu servidor): um coletor por Câmara (`scripts/camaras/c<IBGE>.py`).
  19 das 26 capitais têm a **lista oficial de quem está no cargo** (inclusive suplentes que assumiram), com o partido de
  hoje, a foto oficial (reduzida para 240 px em `img/pessoas/ver-*.jpg`) e a página oficial de cada pessoa; Recife,
  Maceió, Campo Grande, Florianópolis, Macapá, Aracaju e Palmas continuam com a lista de eleitos do TSE (os motivos
  estão nas notas de cada uma). **Propostas desde 1º/1/2025** em 17 capitais, e o que a **prefeitura** mandou à Câmara
  em 16 delas (em Belém, as páginas do Executivo no site da Câmara estão vazias):
  - pelo SAPL: Fortaleza, Manaus, Natal, João Pessoa, Porto Velho, Rio Branco e Boa Vista; pelo SPLegis: São Paulo;
  - pelo SAGL (API JSON, `@@materias`, com a autoria e o andamento de cada matéria): Recife, nos perfis dos eleitos em
    2024 (como as votações);
  - pelo Processo Legislativo Eletrônico da Ágape, o "Câmara sem Papel" (`scripts/camaras/_agape.py`): Vitória, Teresina
    e Cuiabá, lidos como uma pessoa lê o sistema — a planilha da consulta de cada tipo e ano e a página de cada
    proposição, com a tramitação de onde sai a situação (regras de cada Câmara, conferidas à mão); em Cuiabá, cuja
    página de proposição é muito pesada, a situação vem primeiro da norma ligada no módulo de Legislação e da fase da
    lista;
  - por páginas do site da Câmara: **Rio de Janeiro** (o sistema de proposições em Lotus Notes,
    aplicnt.camara.rj.gov.br, entrega as listas e a tramitação em JSON; a situação vem do documento mais novo que decide
    e a lei tem o link do texto, contlei.nsf), **Porto Alegre** (o CSV da busca e a página de cada processo, com o
    documento da lei e o veto), **Belo Horizonte** (a pesquisa de proposições do portal, com os 10 s entre pedidos do
    robots.txt), **Salvador** (o sistema legislativo, um ScriptCase em páginas HTML: a lista de cada ano e modalidade e
    a janela de tramitação de cada proposição; o link de cada proposta é o PDF do texto) e **Belém** (as listas e a
    página de cada projeto, com os autores; o site quase nunca mostra o andamento, e a situação fica "não classificada",
    com uma nota no perfil).

  Ficam sem propostas Curitiba (o sistema de proposições, SPL, pede um código de imagem, CAPTCHA, para entrar, e o site
  não contorna CAPTCHA), Goiânia (as proposições estão só no SUAP, cujo robots.txt pede que robôs não leiam nada) e São
  Luís (o robots.txt do site da Câmara passou a fechar a leitura para robôs, visto em 26/10/2026, e o coletor respeita:
  fica a lista da última leitura, de 23/10/2026, com uma nota que explica isso, até a Câmara voltar a permitir a
  leitura). **Votações nominais**: São Paulo (arquivo XML anual da Câmara), Porto Alegre (sistema de votações da
  Câmara), Recife (SAGL) e, pelo SAPL, Porto Velho e Rio Branco. **Gastos do mandato**: São Paulo (Auxílio-Encargos
  Gerais de Gabinete, pelo SisGV), Porto Alegre (a cota mensal de cada gabinete, QBM, do Portal Transparência, pela API
  pública que a própria página usa, com a mesma conta da página, "Valores utilizados"), Goiânia (a cota parlamentar,
  CEAP, com os tipos de despesa, pelo Portal da Transparência, NúcleoGov), Teresina (a verba de atividade parlamentar,
  pela data do pagamento) e João Pessoa (a verba indenizatória da tabela do site da Câmara); nessas duas, só os totais,
  porque a Câmara não divide os gastos por tipo. Os gastos não entram no Recife (o sistema da verba pede o teste "não
  sou robô" a cada pesquisa), em Salvador (a tabela de despesas não liga com segurança cada pagamento a cada vereador e
  mês), no Rio (a cota fica em partes separadas — combustível, alimentação e carros blindados —, sem os gastos de cada
  vereador mês a mês), em Belo Horizonte (verba indenizatória extinta em 2015), em Curitiba (só subsídio), em Vitória
  (sem cotas desde 2023), em Cuiabá (valor fixo por lei) e em Belém (declarações mensais de que não houve cotas).

  Ajudas: `scripts/camaras/_capitais.py` (robots.txt, pausa, redirecionamento só para onde o robots.txt deixa, fim da
  rodada e o bloco dos gastos), `_paginas.py` (comum ao Rio, a Belo Horizonte e a Porto Alegre), `_cmrj.py`, `_cmbh.py`,
  `_cmpa.py`, `_capitais_c.py` (comum ao Recife, a Salvador e a Belém), `_scriptcase.py` (sessão de sistemas ScriptCase,
  como o de Salvador) e `_jp_gastos.py`; o estado de cada carga fica em `.cache/camaras/<IBGE>/`. As capitais lidas em
  páginas seguem o `Crawl-delay` de cada robots.txt (Belo Horizonte 10 s, Belém 5 s) ou esperam de 1,5 a 2 s (o servidor
  do SAGL do Recife respondeu "503" com 1 s); a primeira carga leva de 1 a 8 rodadas do robô (Belo Horizonte, a mais
  longa: umas 4 horas de pedidos) e, até terminar, fica publicado o de antes (o resumo marca `pendente` e a `etapa`).
  Vitória, Teresina, Cuiabá, Curitiba, Porto Alegre e São Luís não aceitam o robô do GitHub e são atualizadas pelo
  `scripts/atualizar_do_brasil.py`.
- **As outras Câmaras com SAPL** (`python scripts/legislativos.py sapl`, no robô das cidades): uma linha por cidade em
  `scripts/camaras/sapl_cidades.json` (818 cidades; feita por `python scripts/descobrir_sapl.py --lista`, que testa
  `sapl.<cidade>.<uf>.leg.br` e os endereços que o mapa das cidades achou), sem um arquivo .py por cidade
  (`scripts/camaras/_lista.py`). O nome, a sigla e o site da Câmara vêm do próprio SAPL.

O que cada Câmara com SAPL dá (`scripts/camaras/_sapl.py`, só a API pública `<endereço>/api/` do Interlegis):
1. **quem está no cargo hoje** (legislatura atual, mandatos e o campo "ativo"), ligado ao candidato do TSE de 2024 pelo nome
   (`ver-<IBGE>-<SQ>`). Conferência: o número de vereadores ativos tem de ser igual ao de vagas (eleitos em 2024) e pelo
   menos 70% deles têm de ser achados no TSE; se não bater, fica a última lista que passou nesta legislatura, com a data
   dela na página (`listaDe` no arquivo da Câmara); sem nenhuma, a página continua com a lista do TSE. As propostas entram só
   para quem foi ligado sem dúvida (teste: `python testes/lista_camara_robo.py`);
2. as **propostas desde 1º/1/2025** (projetos de lei, de lei complementar, de emenda à Lei Orgânica, de decreto legislativo e
   de resolução), com autor ou coautor e a situação (a da última tramitação e a norma ligada: "virou lei");
3. o **prefeito** (`pref-<IBGE>`): os projetos que a prefeitura mandou à Câmara desde a posse (ou desde que assumiu, se era
   vice) e o quadro "Leis sancionadas e vetos": as leis ordinárias e complementares cadastradas no SAPL (cada lei uma vez),
   só quando a numeração das leis do período está quase completa — começa logo depois da última lei de antes do mandato,
   chega até perto de hoje (a que falta no fim é estimada pelo ritmo de leis), faltam no máximo 15% dos números e nenhum
   buraco de mais de 5 números seguidos (a mesma régua da contagem pelos Diários Oficiais) — e os projetos vetados (pelo
   andamento, ou pelas mensagens de veto). O que não dá para contar com segurança fica fora, com o motivo em "Como contamos"
   e nas notas da Câmara. No arquivo, `executivo.notaLeis` e `executivo.notaVetos` explicam cada número em separado
   (`nota` = as duas juntas): quando o SAPL só tem um dos dois números e o Diário Oficial tem o outro, o perfil junta as
   duas contas, cada uma com a explicação e a fonte de onde veio;
4. as **votações nominais** desde 1º/1/2025, quando a Câmara registra no SAPL o voto de cada vereador
   (`sessao/registrovotacao` e `sessao/votoparlamentar`): as de projetos, das emendas, substitutivos e redações finais deles e
   de vetos que decidiram a matéria (resultado de natureza "aprovado" ou "rejeitado"); requerimentos, indicações, moções,
   outros documentos e votações de adiamento ou pedido de vista ficam fora. O placar é o publicado no registro (se a soma dos
   votos for diferente, vai junto um `aviso`, e o perfil diz isso), e cada votação leva à página de transparência dela no SAPL.
   O que foi votado fica num catálogo dentro do arquivo da cidade (`dados/camaras/extras/<IBGE>.json` → `votacoes`); o perfil
   guarda só `[chave, voto]`, como no Congresso. A primeira leitura de uma Câmara com muitas votações leva várias rodadas;
   enquanto isso, a cidade é publicada com as votações de antes (ou sem elas) e fica na fila diária até terminar. "De antes" =
   as da última leitura completa guardada no cache ou, se ela não existe (no robô, que começa com o cache vazio) ou se a
   rodada acabou antes dos tipos de resultado que o catálogo usa, as que já estão publicadas no arquivo da cidade, e também a
   nota da Câmara sobre as votações ("não entram... e por quê"): nada some porque uma leitura parou no meio. Os gastos do
   mandato não estão no SAPL (nota da Câmara). As notas das capitais sem dados abertos dizem o formato em que cada uma publica
   votações e gastos (PDF, consulta de página, CAPTCHA) ou que a verba não existe (Belo Horizonte, Curitiba, Belém, Vitória).

**Um arquivo por cidade** (limite de arquivos da Vercel): `dados/camaras/<IBGE>.json` (a lista oficial, a cobertura e as
notas) e `dados/camaras/extras/<IBGE>.json` (o que a Câmara publica a mais sobre cada vereador e sobre o prefeito). O
`montar.py` marca `"extras": "cidade"` na página da cidade e o perfil busca esse arquivo. Fotos: só as capitais guardam a foto
reduzida; nas outras cidades vale a foto do TSE (os suplentes que assumiram ganham a foto da candidatura deles no TSE).

**Educado com os servidores** (robots.txt): cada servidor tem o robots.txt lido uma vez por rodada; o do SAPL pede **60 s
entre pedidos** (`Crawl-delay`), e o coletor espera isso entre um pedido e outro ao mesmo endereço (cidades diferentes ao
mesmo tempo: `--paralelo`). Cada cidade faz **no máximo 60 pedidos por rodada** (`SAPL_PEDIDOS`) e nada começa depois do
limite de tempo (`--minutos`). Por isso a **primeira carga** de uma cidade grande leva alguns dias: o que foi lido fica em
`.cache/camaras/<IBGE>/estado.json` (outra pasta: `CAMARAS_CACHE`), a rodada seguinte continua dali e, enquanto a carga não
termina, fica publicado o que já estava (nada pela metade). Depois disso, cada rodada pede só o que mudou (4 a 9 pedidos na
maioria das cidades). **Rodízio:** `--parte hoje` roda as cidades do dia da semana (cada cidade uma vez por semana, sempre no
mesmo dia: `int(IBGE) % 7 + 1`) e `--pendentes` junta as que ainda não terminaram a primeira carga (uma cidade que falha 3
dias seguidos sai dessa fila e volta no dia dela).

**Cobertura (27/10/2026):** 838 Câmaras com dados no site (791 com a lista oficial), 7.123 vereadores com
propostas, 772 prefeitos com os projetos que mandaram à Câmara e 536 com leis ou vetos; **votações nominais em
522 Câmaras** (75.472 votações e 5.733 vereadores; 519 com SAPL, mais São Paulo, Porto Alegre e Recife) e
**gastos do mandato** em São Paulo, Teresina, Goiânia, Porto Alegre e João Pessoa (180 vereadores). Todas as cidades da lista
terminaram a primeira carga; em 3 Câmaras com SAPL a leitura das votações não terminou (o robô continua). Por estado: ver
`dados/legislativos.json` (`camaras.<IBGE>`) e as notas de cada `dados/camaras/<IBGE>.json`.

- **Situação das propostas numa Câmara de uma casa só**: o "aprovado" da votação final vai para a sanção do prefeito
  (`aprovada`); sancionado, promulgado ou com norma ligada = `lei`; "veto rejeitado" quer dizer que a Câmara derrubou o veto;
  "veto acatado/mantido" = a Câmara manteve o veto; aprovação em 1º turno e pareceres = `andando`. As regras estão em
  `scripts/camaras/_base.py` (`REGRAS`). Câmara que não registra o andamento: "A Câmara não registrou o andamento desta
  proposta no SAPL".
- `python scripts/descobrir_sapl.py --lista` (não roda todo dia) refaz a lista das Câmaras com SAPL sem apagar os ajustes
  feitos à mão (`tipos`, `regras`, `tse_manual`, `incluir`, `excluir`, `vagas`, `notas`, `ativo`).
- **Testes:** `python testes/numeros.py` (os números dos perfis contra os dados, em pessoas sorteadas de cada Câmara) e `python testes/telas.py comportamento cargos`.

### Mapa das Câmaras Municipais e prefeituras (`dados/municipios/<UF>.json`)

`python scripts/municipios/mapear.py [UF ...]` confere, nas 5.569 cidades, o site oficial da Câmara Municipal e da prefeitura, o sistema de proposições da Câmara e se as proposições estão na internet (quando não estão, por quê), a página de pedido de informação (e-SIC), o portal da transparência e o Diário Oficial da prefeitura. É o que o quadro **"Onde ver mais"** dos perfis de vereadores e prefeitos mostra (o `montar.py` leva cada cidade para o campo `onde` de `dados/cidades/<UF>/<IBGE>.json`; nas cidades com coletor próprio da Câmara, `dados/camaras/<IBGE>.json`, o que o coletor leu vale mais que o palpite do mapa: sai o motivo do mapa, as notas da Câmara dizem o que falta e por quê, e o site da Câmara vem do coletor quando o mapa não o achou). As pistas vêm de listas oficiais — a do Interlegis (domínio .leg.br, SAPL e Portal Modelo de cada Câmara), a descoberta do SAPL (`scripts/descobrir_sapl.py`), as listas de municípios dos Diários Oficiais das associações de municípios (SIGPub, em www.diariomunicipal.com.br, e Assomasul) e a do Ciga (SC) —, mas tudo é conferido no próprio site oficial (título, nome do site, texto). Só entram sites .leg.br e .gov.br; o Diário Oficial pode estar na plataforma que o site da prefeitura indica (ou na da associação em que a cidade publicou nos últimos 6 meses). O cadastro do Interlegis às vezes traz o e-mail ou o domínio de outra Câmara (a da capital ou a vizinha; em 29/10/2026 eram 12 Câmaras com o site de outra cidade, como São José do Rio Preto com o da Câmara de Nova Aliança): por isso, um endereço tirado do e-mail cadastrado só vale se a página falar da cidade ou se o endereço tiver o nome dela, e um endereço com o nome de outra cidade do estado (`alheio`) só vale se a página disser no topo o nome desta.

- **No robô:** `.github/workflows/cidades.yml` roda `mapear.py --rodizio` todo dia (um grupo de estados por dia: cada estado é conferido uma vez por semana) e junta tudo com o `montar.py`.
- **Educado:** respeita o robots.txt de cada site (e o `Crawl-delay`; o do SAPL pede 60 s); 1 s entre pedidos ao mesmo site; poucos pedidos ao mesmo tempo para o mesmo servidor; até 16 cidades em paralelo (sites diferentes); um servidor que para de responder é deixado em paz pelo resto da rodada. O que foi visto fica em `.cache/municipios/`; cada cidade só é refeita depois de 6 dias e, se um site não abrir, vale o que foi conferido até 45 dias antes. O robô do GitHub roda fora do Brasil, e muitos sites de prefeituras e Câmaras bloqueiam esse acesso: por isso, um bloco já publicado (Câmara ou prefeitura) só é trocado quando a rodada nova acha pelo menos o mesmo tanto de informação, quando o site muda de endereço (e o novo é lido), quando o endereço publicado deixa de existir ou quando ele é de outra cidade; senão fica o bloco publicado, com a data em que foi conferido, por até 90 dias (`manter_publicado`). Quando a rodada não consegue abrir o site da Câmara e só acha o SAPL dela, ela põe o endereço do SAPL como site: aí o site e o pedido de informação publicados continuam, e só as proposições passam a ser as do SAPL, se ele tiver a legislatura atual e o publicado não tiver proposições na internet (`_com_sapl`; antes disso, em 27 e 28/10/2026, 17 Câmaras perderam o link do pedido de informação). A lista do Interlegis demora uns 25 s para começar a chegar (é gerada na hora): as listas oficiais têm até 180 s (`TEMPO_LISTAS`), e uma lista que não abrir continua citada nas fontes do estado. Em 26/10/2026, uma rodada no robô achou bem menos que a rodada feita no Brasil (350 prefeituras de MG sem leitura, contra 220): de vez em quando, vale rodar o mapa num computador no Brasil (`python scripts/municipios/mapear.py`).
- **Formato:** `{uf, atualizado, fontes, nota, cidades: {<IBGE>: {camara: {site, sistema, api, propostas, propostasOnline, sic, conferido, motivo, motivo_en, plataforma?}, prefeitura: {site, transparencia, sic, diarioOficial: {nome, url, plataforma, entidade?, confirmado?}, conferido, lido?}}}}`. `sistema`: `sapl`, `sagl`, `nopaper` (SPL da Ágape, "Câmara sem Papel"), `outro` ou `null`. `propostasOnline`: `true` (conferido que estão na internet), `false` (conferido que não estão onde deviam) ou `null` (não deu para conferir); `motivo`/`motivo_en` dizem por quê, em frases curtas que qualquer pessoa confere abrindo o site. `propostas` é a página pública das proposições (no SAPL, a busca de matérias).
- **Conferir:** `python scripts/municipios/resumo.py` (tabela por estado e plataformas de Diário Oficial) e `python scripts/municipios/resumo.py --conferir` (formato); `python scripts/municipios/mapear.py --ibge <código>` mostra o que foi achado numa cidade.
- **Limites:** domínios fora do padrão (abreviações, .com.br) ficam sem site ("Não achamos..."); sites que pedem no robots.txt para não serem lidos, ou que só funcionam com JavaScript, ficam com o endereço e o motivo; o DOM/SC fecha para robôs (em SC, sem link no site da prefeitura, a ligação ao DOM/SC vem da adesão ao Ciga: `"confirmado": false`).
- Os canais de pedido de informação conferidos à mão (`dados/manual/canais-lai.json`) completam o mapa nas capitais em que ele não achou.

### O que cada prefeitura fez: leis e vetos pelos Diários Oficiais (`dados/prefeituras/<UF>.json`)

`python scripts/municipios/diarios.py [UF ...]` (no robô das cidades: `--rodizio --minutos 40`, cada estado uma vez por semana) conta, nas cidades sem SAPL, as leis que a prefeitura publicou desde o começo do mandato de quem é prefeito hoje (1º/1/2025, ou o `desde` da ficha da cidade) e, quando dá, os vetos. Lê a plataforma do Diário Oficial que o mapa das cidades achou (`dados/municipios/<UF>.json`):
- **SIGPub** (www.diariomunicipal.com.br, os Diários das associações de municípios): a busca por título ("lei", "veto") e período de cada associação inteira, mês a mês, com a cidade e o órgão de cada matéria (`_diario_sigpub.py`); título sem número ("Lei Municipal"): o texto da matéria, lido uma vez;
- **Diário Oficial MS** (Assomasul): o filtro avançado (município, título e período) (`_diario_assomasul.py`);
- **DOSP / Imprensa Oficial Municipal**: a seção "Leis" de cada cidade (`_diario_listas.py`);
- **página de leis do site oficial da prefeitura**, nos fornecedores que deixam listar as leis por tipo e data: ADiários (`/leis.php`, filtro por período), Instar (`/portal/leis_decretos`, filtro por categoria e ano) e Digitaliza (`/legislacoes/...`, a lista por tipo e ano que a própria página usa) (`_diario_listas.py`); o link vem da página inicial do site, achado pelo mapa;
- **portal de legislação do município no CESPRO** (cespro.com.br, quase todo o RS): a busca por tipo de norma e ano (`_diario_cespro.py`; a busca do site responde a POST, feito com as mesmas regras da rede educada).

Quando mais de uma fonte dá a contagem segura, vale a que tem os vetos; senão a mais completa (menos números de lei faltando); empate: o Diário.

- **Só quando é seguro** (`_atos.py`, testes em `python testes/diarios_titulos.py`): cada número de lei conta uma vez (republicações, retificações, erratas e anexos não contam de novo; projetos, decretos e avisos que só citam uma lei ficam fora); leis publicadas pela Câmara (promulgadas por ela) não contam quando a fonte diz quem publicou. A contagem de uma cidade só entra quando a numeração das leis do período está quase completa (no máximo 15% dos números faltando e nenhum buraco de mais de 5 números seguidos), começa logo depois da última lei de antes do mandato e chega até perto de hoje (a lei mais nova tem até 120 dias). Vetos: só quando a prefeitura publica todos numerados, sem buracos (nenhum veto publicado não quer dizer zero vetos). As outras cidades ficam em `fora`, com o motivo em frases curtas e o link para conferir.
- **Educado:** robots.txt e Crawl-delay de cada site (`_rede.py`); um pedido por vez a cada servidor (1,5 s entre pedidos; 1 s entre sites diferentes do mesmo servidor); as plataformas, em servidores diferentes, ao mesmo tempo; limite de tempo: o que não der fica para a próxima rodada, que continua de onde parou, e nada é publicado pela metade. Erro de rede ou bloqueio deixa a cidade pendente, com o que já estava publicado. Cache em `.cache/municipios/diarios/atos/`: os meses já lidos do SIGPub não são lidos de novo (toda semana entram só as matérias novas); nas páginas de leis, toda semana só as últimas semanas, e a página inteira a cada 4 semanas.
- **Formato:** `{uf, atualizado, fontes, nota, nota_en, cidades: {<IBGE>: {executivo: {periodo: {inicio, fim, ultimaLei}, leisSancionadas, vetos?, vetosTotais?, vetosParciais?, fonte, fontes?, nota, nota_en, notaLeis, notaLeis_en, notaVetos, notaVetos_en, conferencia}}}, fora: {<IBGE>: {motivo, motivo_en, codigo, tipo, nome, nome_en, url?, plataforma, diario, leis, falta, faixa, data}}, rotas: {<IBGE>: {cespro?, diario?, digitaliza?, instar?, leis?}}}`. `nota` é `notaLeis` + `notaVetos` (a explicação de cada número à parte, para o perfil poder juntar esta conta com a do SAPL). `rotas` guarda onde ler cada cidade (Diário e páginas de leis): o robô começa com o cache vazio e muitos sites de prefeituras bloqueiam o acesso de fora do Brasil, então a rota que já deu certo continua valendo mesmo quando o mapa não consegue achar o link de novo.
- **No site:** o `montar.py` (`_executivo_prefeito`) põe o bloco `executivo` (sem `conferencia`) na ficha do prefeito, em `dados/cidades/<UF>/<IBGE>.json`, só se for de quem governa hoje desde o começo do período contado (fica fora quem assumiu numa eleição suplementar sem a data da posse na ficha e quem está "a confirmar"); onde o SAPL da Câmara já tem a contagem (`dados/camaras/extras/<IBGE>.json`), vale a do SAPL; se o SAPL tiver só os vetos (ou só as leis) e as duas contas começarem no mesmo dia, o perfil junta as duas (`juntaExecutivo`, em `app/src/lib/pessoa.ts`), cada número com a explicação (`notaLeis`, `notaVetos`) e a fonte de onde veio; sem as explicações separadas, fica só a conta do SAPL. Nas cidades em `fora`, o motivo e o link vão para `onde.prefeitura.leis`, que o quadro "Onde ver mais" do prefeito mostra.
- **Hoje (26/10/2026):** 931 prefeituras com a contagem (de 5.569, em 20 estados), 12 também com o número de vetos; no site, a contagem dos Diários aparece no perfil de 846 prefeitos (75 têm a conta do SAPL da Câmara, que vale primeiro; 42 juntam as leis dos Diários com os vetos do SAPL; 7 assumiram numa eleição suplementar, 2 cidades estão sem prefeito e 1 está "a confirmar"); 1.192 em `fora`, com o motivo e o link para conferir (a maioria não publica as leis na fonte lida; as outras têm a lista incompleta). Tabela por estado e plataforma: `python scripts/municipios/diarios_resumo.py`; conferir o formato: `--conferir`; uma cidade: `python scripts/municipios/diarios.py --ibge <código> [--detalhe]`.
- **Limites:** contamos leis publicadas (a nota diz quantos números faltam); DOM/SC, Ágape e DIOF fecham para robôs no robots.txt; Dioenet, DOEM, Município Online, DIO-ES, Famem e os Diários próprios não deixam conferir a numeração das leis pela lista (ou pedem um formulário de navegador); os portais de legislação de outros fornecedores ficam para quando o mapa marcar o fornecedor. Por isso BA, SE, ES, AC, PI e TO ainda não têm nenhuma cidade contada.

### Assembleias Legislativas (e a Câmara Legislativa do DF)

`python scripts/legislativos.py assembleias` (ou só alguns estados: `python scripts/legislativos.py BA SP GO`) roda um coletor por Casa (`scripts/assembleias/<uf>.py`; ajudas em `_ne_comum.py`, `_ne_sapl.py` e `_ne_nopaper.py` no Nordeste, `_sse_comum.py` no Sudeste, Sul e DF, `_nco_comum.py`, `_nco_sapl.py` e `_nco_gov.py` no Norte e Centro-Oeste, `_ap_elegis.py` (o e-Legis da Alap: propostas e governador do AP), `_ne_gov.py` no Nordeste e, para as três, `_carga.py` (tempo da rodada e primeira carga) e `_votos_gastos.py` (votações e gastos)). Cada um lê só o site oficial da Casa, um pedido por vez, com pausa, e guarda o que leu em `.cache/<casa>/`. Hoje, **as 27 Casas** têm a **lista oficial de quem está no cargo** (inclusive suplentes que assumiram: "Suplente em exercício"), com o partido de hoje, a foto e a página oficial; cada pessoa é ligada ao candidato do TSE da eleição da legislatura (`dest-<UF>-<SQ_CANDIDATO>`; conferências à mão no próprio coletor). **22** têm as **propostas desde a posse** (61.141: projetos de lei, de lei complementar, de emenda à Constituição — no DF, à Lei Orgânica —, de decreto legislativo e de resolução), com autor principal ou coautor e a situação (regras de cada Casa, conferidas à mão numa amostra, antes da tabela comum). **10** têm **votações nominais** (o voto de cada deputado no Plenário: AM, RO, GO e PA em catálogos `dados/votacoes/<aleam|alero|alego|alepa>.json`; CE, RN, RS, SC, PI e PB dentro do perfil, no campo `lista`) e **14** têm **gastos** (verba indenizatória, cota ou verba de gabinete; o perfil diz o nome de cada uma). As ajudas comuns das votações e dos gastos estão em `scripts/assembleias/_votos_gastos.py` (formato, ligação de nomes, planilhas XLSX/ODS com a biblioteca padrão e a regra da primeira carga: enquanto a leitura de uma Casa não termina, cada perfil fica com o bloco publicado antes).

| UF | Casa | No cargo (suplentes marcados) | Propostas | Votações nominais | Gastos |
|---|---|---|---|---|---|
| AC | Aleac | 24 (0) | 868 | — | — |
| AL | ALE-AL | 27 (0) | 2.136 | — | — |
| AM | Aleam | 24 (1) | 3.966 | 3.140 | cota parlamentar (CEAP) |
| AP | Alap | 24 (2) | 1.993 | — (o e-Legis não diz se a lista de votos é nominal ou simbólica) | CEAP |
| BA | Alba | 63 (0) | 1.359 | — | verba indenizatória |
| CE | Alece | 46 (0) | 3.103 | 60 | verba de desempenho parlamentar |
| DF | CLDF | 24 (0) | 2.757 | — | — |
| ES | Ales | 30 (2) | 2.770 | — (boletins em PDF) | cota parlamentar (valor solicitado) |
| GO | Alego | 41 (2) | — (o sistema proíbe robôs) | 2.080 | verba indenizatória |
| MA | Alema | 42 (0) | 2.389 | — (PDF) | CEAP |
| MG | ALMG | 77 (5) | 5.559 | — (só nas atas) | verba indenizatória |
| MS | Alems | 24 (1) | — (desafio anti-robô) | — | CEAP |
| MT | ALMT | 24 (1) | — (a API exige cadastro) | — | — |
| PA | Alepa | 41 (2) | — (busca sem paginação aberta) | 151 | — (painel fora do domínio da Casa) |
| PB | ALPB | 36 (3) | 7.862 | 148 (o SAPL só tem votos desde 10/2024) | verba indenizatória (VIAP) |
| PE | Alepe | 49 (0) | 3.912 | — | CEAP |
| PI | Alepi | 30 (3) | 1.509 | 136 | — |
| PR | Alep | 54 (3) | 3.260 | — | — |
| RJ | Alerj | 70 (9) | — (o sistema só mostra as 15 mais recentes) | — | — (não existe verba indenizatória no RJ) |
| RN | ALRN | 24 (0) | 2.240 | 141 (236 dão erro no sistema da ALRN) | — (serviço com chave) |
| RO | Ale-RO | 24 (1) | 2.439 | 367 | verba indenizatória (verbas gerais) |
| RR | ALE-RR | 24 (1) | 1.296 | — | — |
| RS | ALRS | 55 (1) | 1.590 | 846 | — |
| SC | Alesc | 40 (4) | 2.038 | 226 | despesas dos gabinetes |
| SE | Alese | 24 (0) | 1.510 | — | — |
| SP | Alesp | 94 (5) | 4.824 | — (voto só em PDF) | despesas de gabinete |
| TO | Aleto | 24 (1) | 1.761 | — | — |

(Listas e propostas: números de 23/10/2026; votações, gastos e o Amapá: 26/10/2026; propostas do Amapá: 27/10/2026. "Suplentes marcados" = onde a lista oficial diz que a pessoa é suplente; nas outras, o perfil mostra "Como chegou ao cargo".) O que falta em cada Casa, e por quê, está nas `notas` de `dados/assembleias/<UF>.json`, que a página do estado mostra no quadro "O que o site já tem da Assembleia".

- **Educado com cada site:** todos os pedidos respeitam o robots.txt de cada servidor (lido uma vez por rodada; o que ele fecha não é lido, e um robots.txt fora do ar faz o site não ser lido naquele dia) e o intervalo que ele pede (`Crawl-delay`: 60 s nos SAPL do Interlegis — AC, AL, AM, PB, PI, RO, RR e TO —, 10 s nos dados abertos do RJ e de GO). Nos SAPL, cada rodada pede só o que mudou desde a anterior, em páginas de 100, e confere as outras situações aos poucos (5 a 12 pedidos por Casa e por dia).
- **Tempo por dia:** as 27 Casas rodam ao mesmo tempo (`python scripts/legislativos.py assembleias --paralelo 27 --minutos 50`; cada uma no seu servidor): com o cache cheio, 6 a 13 minutos. Nenhum pedido novo começa depois do fim da rodada (`scripts/assembleias/_carga.py`).
- **Primeira carga (cache vazio, como no robô do GitHub):** cada Casa usa a rodada toda, guarda o que já leu em `.cache/<casa>/` e continua no dia seguinte; enquanto não termina, não grava nada (ficam os arquivos publicados antes e o `dados/legislativos.json` marca a Casa como "em andamento"). A maioria termina em 1 ou 2 dias; os SAPL do Interlegis, em 2 a 7 dias (PB é o mais longo), e a ALMG em uns 7 (sem os arquivos anuais, que o robots.txt fecha, ela procura número por número). Para encher de uma vez à mão: `NE_SEM_LIMITE=1` (sem limite de tempo); `ALMG_VERBAS_MAX`, `CLDF_NORMAS_MAX`, `ALEP_NORMAS_MAX`, `ALESC_FICHAS`, `ALESC_PAGINAS` e `ALES_SEGUNDOS` mudam os limites diários de cada Casa.
- **Votações e gastos (fase 6):** só onde a Casa publica o voto de cada deputado ou o gasto de cada gabinete em formato que dá para ler e conferir (API, CSV/XLSX/ODS, JSON ou HTML com tabela); PDF não entra. Votações: só do Plenário, desde a posse, sem quem não registrou voto; o placar é conferido com a apuração oficial. Gastos: o ano mais recente por tipo (os tipos da própria Casa) e o total desde a posse, iguais à página oficial (conferências à mão em cada coletor). RN: API da Transparência Legislativa (o "Extrato de Votação"; as votações em que o sistema da ALRN dá erro ficam fora, com a conta no escopo); CE: planilhas da página "Votação Nominal" e a "Verba de Desempenho Parlamentar" (CSV por mês, sem tipos); SC: "Extrato de votação" do e-Legis; RS: planilhas de votação do portal do DAL; PI e PB: votos registrados no SAPL (na PB, desde 10/2024; o SAPL da ALPB ignora o filtro `id__in`, e a sessão e a matéria saem do texto de cada voto); AM: CSV da cota por deputado e mês; RO: verba indenizatória (só as verbas gerais); ES: Cotas Parlamentares; BA: planilha anual da verba; PE: serviços da página "Verbas Indenizatórias"; PB: planilhas da VIAP; MA: páginas da CEAP; AP: CEAP do Portal da Transparência. Nas votações de veto, o escopo diz o que quer dizer o "sim" quando o resultado oficial confirma (`_votos_gastos.sentido_veto`). Onde não entra, a nota da Casa diz por quê (PDF, teste anti-robô, chave de acesso, site fora do ar...).
- **Amapá (e-Legis):** `scripts/assembleias/_ap_elegis.py` lê o e-Legis da Alap (o sistema do processo legislativo, que trouxe do sistema antigo os anos anteriores e avisa que a mudança está em andamento): as listas de proposições por tipo e ano, a página de cada proposição (a norma que ela gerou e a movimentação, de onde sai a situação), o CSV de legislação e as mensagens de veto. A situação foi conferida com a situação oficial de todos os projetos de lei de 2025 (225 de 226 iguais; a diferente está atrasada na busca) e, onde a movimentação não mostra ("Devolvido ao Autor", "Rejeitado pela CCJ"), vale a situação oficial. Origem com mais de um nome: o primeiro é o autor principal. Ficam fora os 62 projetos de "Deputados Diversos" (sem os nomes) e os que a busca conta e não mostra. Primeira carga ~2.430 pedidos (~80 min, 2 a 3 rodadas do robô); depois, ~135 por dia.
- **Posse da legislatura eleita em 2026** (conferida nas Constituições e na Lei Orgânica do DF; fica em `scripts/mandatos.py`, `POSSE_ESTADUAL`): 1º de fevereiro de 2027 em 24 estados; **31 de janeiro no RS**, **6 de janeiro no DF** (Emenda à Lei Orgânica 131/2024) e **1º de janeiro em RR** (Constituição de RR, art. 30, § 4º). Em 2023 foi diferente em SP (15 de março) e no DF (1º de janeiro): `POSSE_ESTADUAL_ATE_2022`.
- **Troca de legislatura:** o começo das propostas (`regional.inicio_estadual(uf)`), os textos e a eleição do TSE usada nos ids (2026) trocam sozinhos na posse. A lista de quem está no cargo troca quando a Casa atualiza a dela; até lá, alguns coletores falham de propósito (para não mostrar a lista velha como se fosse a de hoje), e o `montar.py` não usa uma lista de uma legislatura que já acabou (`_lista_velha`): fica a lista do TSE, que já é a dos eleitos. Depois da posse, os ids dos deputados estaduais passam a usar o número do TSE de 2026 (o link antigo de um reeleito deixa de abrir o perfil).
- **Testes:** `python testes/numeros.py` (os números dos perfis contra os dados, em pessoas sorteadas de cada Assembleia, e o governador) e `python testes/telas.py comportamento estado`.

#### O que cada governador fez (`dados/pessoas/gov-<UF>.json`)

O perfil do governador mostra o que o governo do estado fez desde a posse de quem governa hoje (1º/1/2023, ou o `desde` da ficha para quem assumiu depois): os **projetos que o Poder Executivo mandou à Assembleia** (`propostas`, com a situação calculada pelas mesmas regras das propostas dos deputados de cada Casa) e as **leis sancionadas e os vetos** do período (bloco `executivo`: `leisSancionadas`, `vetos` e, quando a fonte separa, `vetosTotais`/`vetosParciais` e `leisPromulgadasPelaCasa`; `periodo.ultimaLei`; e a `nota` "Como contamos"). A régua é a do perfil do presidente: conta tudo o que o governo assinou no período, inclusive quando outra pessoa estava no exercício do cargo (vice, presidente da Assembleia; a nota diz quantas, quando a fonte diz quem assinou); ficam fora as leis promulgadas pela própria Assembleia, quando a fonte as separa (quando não separa, a nota diz que elas estão na conta). Cada coletor de Assembleia grava o arquivo do governador no fim da rodada (roda todo dia junto; ajudas em `_ne_gov.py`, `_sse_comum.py` e `_nco_gov.py`); se a parte do governo falhar ou estiver incompleta (ex.: textos de lei ainda por ler), fica o arquivo de antes, a não ser que seja de outro governo (aí é apagado). As fontes ficam dentro de cada bloco (nada de `fontes` no topo, que cobriria as da ficha).

| UF | Projetos do Executivo | Leis | Vetos |
|---|---|---|---|
| AC | SAPL | — (a Aleac não cadastra as leis) | SAPL |
| AL, PB | SAPL (na PB, também as medidas provisórias) | normas do SAPL, sem as promulgadas pela Assembleia | SAPL |
| AM, RO, RR | SAPL (em RR, cada governador é um autor; entram todos do período) | normas do SAPL | SAPL |
| PI | SAPL | — (o SAPL da Alepi não tem todas as leis) | SAPL |
| TO | SAPL (inclui medidas provisórias) | página "Legislação Estadual" da Aleto (o começo de cada lei diz quem assinou) | SAPL |
| BA | portal legislativo da Alba | Legisla Bahia (Casa Civil), pelo texto de cada lei ("eu sanciono" × "eu promulgo") | mensagens de veto do Executivo |
| CE | listas da Alece | listas "Leis de <ano>" e ementário, pelo texto de cada lei | — (a Alece não publica a lista) |
| MA | AlemaLegis (inclui medidas provisórias) | AlemaLegis (não separa as promulgadas) | AlemaLegis |
| PE | dados abertos da Alepe | Legislação Estadual da Alepe, pelo texto de cada lei | — (não publica os vetos) |
| RN | API da Transparência Legislativa | — (a ALRN não publica a lista de leis) | API (desde 2025) |
| SE | portal da Alese | módulo de Legislação, pelo texto de cada lei | — (registro incompleto) |
| MG | API de dados abertos (autor "Governador do Estado") | pesquisa da Legislação Mineira | mensagens de veto (VET) |
| SP | API do portal (autor "Governador") | arquivo de normas (dados abertos) | documentos de veto total e parcial |
| RJ | Mensagens do Executivo (sistema da Alerj) | Diário Oficial em dados abertos (Casa Civil), pela assinatura | Diário Oficial |
| ES | API pública (autor "Governador do Estado") | cadastro de legislação (sancionada × promulgada) | mensagens de veto |
| PR | API (autor "Poder Executivo") | normas legais com a conclusão "Sancionada" | — (a lista de vetos da API para em 2024) |
| SC | e-Legis (iniciativa do Governador; sem as medidas provisórias) | pesquisa da Legislação SC | mensagens de veto |
| RS | pesquisa do portal (Poder Executivo) | Sistema LEGIS | proposições VT e VP |
| DF | PLe (autoria do Poder Executivo) | cadastro de normas do PLe | — (o PLe não registra o veto) |
| PA | — | Banco de Leis da Alepa (a partir da 1ª lei do governo, conferida à mão: `PRIMEIRAS` em `pa.py`) | — |
| GO | — | dados abertos da Casa Civil (arquivo mensal) | — |
| MS | — | banco Legislação Estadual do governo | — |
| MT | — | — (o perfil leva ao Diário Oficial) | — |
| AP | e-Legis da Alap (origem "Poder Executivo"/"Governo do Estado", números "-GEA") | CSV de legislação do e-Legis, sem as promulgadas pela Assembleia (pela movimentação de cada projeto: "Proposição Sancionada" × "Proposição Promulgada") | mensagens de veto do e-Legis (tipo "Veto"; "Veto Total"/"Veto Parcial" na ementa) |

O que não entra fica explicado nas `notas` da Casa e na `nota` do bloco `executivo`; o perfil mostra, no lugar, o quadro "Onde ver mais". **Na troca de governo** (posse de 6/1/2027): o período troca sozinho (`mandatos.py` e o `desde` da ficha); o PA precisa de uma linha nova em `PRIMEIRAS` (`scripts/assembleias/pa.py`) com a primeira lei do novo governo, conferida no PDF; RR e TO acham o governador no SAPL pelo nome civil da ficha.

---

## Contrato dos dados (`dados/`)

Todos os arquivos são JSON em UTF-8, compactos (sem espaços), gerados pelos scripts. Datas em `AAAA-MM-DD`.

### Fonte

Todo bloco de informação leva uma `fonte` (ou uma lista `fontes`):

```json
{ "veiculo": "Câmara dos Deputados", "titulo": "Dados Abertos: deputado 204379", "url": "https://...", "data": "2026-10-15" }
```

`veiculo` = quem publicou; `titulo` = o que é; `url` = link que uma pessoa consegue abrir (prefira a página humana; se só existir API, use a API); `data` = data do dado ou da consulta.

### IDs das pessoas

| Prefixo | Quem | Exemplo |
|---|---|---|
| `dep-<id Câmara>` | deputado(a) federal | `dep-204379` |
| `sen-<código Senado>` | senador(a) | `sen-5672` |
| `pres-<slug>` / `vp-<slug>` | presidente / vice | `pres-lula` |
| `min-<slug>` | ministro(a) | `min-saude` (slug do ministério) |
| `stf-<slug>` | ministro(a) do Supremo Tribunal Federal | `stf-flavio-dino` (slug do nome que o STF usa; o id fica preso ao número do ministro no STF, `idStf`, e não muda se o STF mudar a grafia) |
| `gov-<UF>` / `vgov-<UF>` | governador(a) / vice em exercício | `gov-BA` |
| `dest-<UF>-<SQ_CANDIDATO TSE>` | deputado(a) estadual ou distrital | `dest-BA-50001603470` |
| `pref-<IBGE>` / `vpref-<IBGE>` | prefeito(a) / vice | `pref-2927408` |
| `ver-<IBGE>-<SQ_CANDIDATO TSE>` | vereador(a) | `ver-2927408-50002...` |
| `e26-<UF>-<SQ_CANDIDATO TSE>` | eleito(a) em 2026 sem cargo eletivo hoje, até a posse (`BR` para presidente e vice) | `e26-AP-30002530514` |

Os ministros do STF não têm `dados/pessoas/<id>.json`: o perfil é montado no navegador a partir de `dados/stf.json` (em `app/src/lib/pessoa.ts`), com `tipo: "stf"`.

Os perfis `e26-` também não têm `dados/pessoas/<id>.json`: são montados no navegador a partir de `dados/eleitos/<UF>.json` (em `app/src/paginas/pessoa/Eleito26.tsx`). Só ganha `e26-` quem não tem cargo eletivo hoje; quem tem continua com o id de hoje (um endereço `e26-` dessa pessoa leva ao perfil de hoje). Depois da posse, o id deixa de existir (o endereço mostra uma mensagem com o link para a busca) e a pessoa aparece com o id do cargo (`dep-`, `sen-`, `gov-`...) quando as listas trocam.

### `dados/pessoas/<id>.json` (perfil completo)

```jsonc
{
  "id": "dep-204379",
  "tipo": "dep",                       // dep | sen | pres | vp | min | gov | vgov | dest | pref | vpref | ver
  "nome": "Nome usado no cargo",
  "nomeCivil": "Nome completo",
  "cargo": "Deputada federal",         // com o gênero certo
  "genero": "F",                       // "F" | "M" | null
  "uf": "AP",
  "municipio": null,                   // prefeito/vereador: { "ibge": "2927408", "nome": "Salvador" }
  "partido": "MDB",
  "foto": "img/pessoas/dep-204379.jpg",// caminho local (240 px de largura) ou URL externa ou null
  "fotoCredito": "Câmara dos Deputados",
  "nascimento": "1983-04-15",
  "naturalidade": "Macapá (AP)",
  "escolaridade": "Superior completo",  // declarada ao TSE na candidatura mais recente (mesma fonte para todos)
  "escolaridadeFonte": {},
  "ocupacao": { "txt": "Advogada", "ano": 2026, "fonte": {} },  // ocupação declarada ao TSE
  "mandato": { "inicio": "2023-02-01", "fim": "2027-01-31", "situacao": "Em exercício", "obs": null, "fonte": {} },
  "mandatosAnteriores": [ { "cargo": "Deputada federal", "inicio": "2019-02-01", "fim": "2023-01-31", "obs": null } ],  // obs: quando a Câmara só informa a legislatura (1987–1995) e as datas são as da legislatura
  "eleicao": { "ano": 2022, "cargo": "Deputada federal", "votos": 12345, "situacao": "Eleita por média", "fonte": {} },
  "eleicao2026": { "cargo": "Senadora", "situacao": "eleito", "txt": "Eleita senadora em 2026", "fonte": {} },
  "bens": { "ano": 2022, "total": 123456.78, "fonte": {} },
  "links": { "oficial": "https://www.camara.leg.br/deputados/204379", "email": null, "redes": [] },
  "comissoes": [ { "sigla": "CCJC", "nome": "Comissão de Constituição e Justiça e de Cidadania", "papel": "Titular" } ],
  "propostas": {
    "escopo": "Propostas apresentadas como deputada federal",
    "resumo": { "total": 120, "autor": 80, "coautor": 40, "lei": 3, "aprovada": 5, "andando": 70, "junta": 10, "arquivada": 30, "rejeitada": 1, "retirada": 1, "outra": 0 },
    "porTipo": { "PL": 100, "PEC": 2, "PDL": 18 },
    "porTema": [ { "tema": "Saúde", "n": 20 } ],
    "outros": { "total": 300, "porTipo": { "REQ": 250, "INC": 50 }, "url": "https://...", "txt": "Pedidos de informação, indicações e requerimentos" },
    "apoios": { "total": 376, "porTipo": { "PEC": 20, "REQ": 189 }, "txt": "Assinaturas só de apoio..." },  // Câmara: assinou só para a proposta de outra pessoa poder ser apresentada (não é autor nem coautor)
    "fonte": {},
    "lista": [
      {
        "id": "camara:2345678",
        "sigla": "PL 1234/2023",
        "tipo": "PL",
        "data": "2023-03-01",
        "ementa": "Texto oficial (ementa)",
        "s": "Explicação simples",      // preenchida por scripts/montar.py a partir de dados/simples/ (ausente = ainda não tem)
        "s_en": "Simple explanation",   // a mesma explicação em inglês
        "status": "lei",                // lei | aprovada | andando | junta | arquivada | rejeitada | parada | retirada | outra
        "statusTxt": "Virou a Lei nº 14.999/2024",
        "situacao": "Transformado em Norma Jurídica",  // texto oficial da situação
        "dataStatus": "2024-05-02",
        "papel": "autor",               // autor (autor principal / 1º a assinar) | coautor
        "temas": ["Saúde"],
        "url": "https://www.camara.leg.br/propostas-legislativas/2345678",
        "lei": { "nome": "Lei nº 14.999/2024", "url": "https://www.planalto.gov.br/..." }
      }
    ]
  },
  "gastos": { "ano": 2025, "total": 412345.67, "porTipo": [ { "tipo": "Passagens aéreas", "valor": 123.4 } ], "mandatoTotal": 1234567.89, "desde": "2023-02", "fonte": {} },
  "votacoes": {
    "escopo": "Votações com voto de cada um (nominais) no Plenário da Câmara desde fevereiro de 2023",
    "escopo_en": "Roll-call votes (where each member's vote is recorded) in the full Chamber of Deputies since February 2023.",
    "resumo": { "total": 300, "Sim": 150, "Não": 120, "Abstenção": 5, "Obstrução": 20, "Outro": 5 },
    "fonte": {},
    "arquivo": "dados/votacoes/camara.json",   // onde estão os detalhes de cada votação (compartilhados por todos)
    "votos": [ ["2345678-123", "Sim", "Não", "f"], ["2345678-120", "Não"] ]   // [chave no arquivo, voto, orientação, de quem]: os 2 últimos
                                                                            // só quando o partido da pessoa na época recebeu orientação publicada
                                                                            // (p = do partido, f = da federação, b = do bloco); da mais nova para a mais antiga
  },
  "fontes": [],
  "atualizado": "2026-10-15"
}
```

Campos sem informação: `null` (nunca invente). A lista de propostas vem **da mais nova para a mais antiga**.

**Votações.** O que foi votado é igual para todos os 513 (ou 81), então fica num catálogo por Casa, e o perfil guarda só a chave e o voto da pessoa. Cada votação tem também um arquivo próprio, com o voto de todos.

`dados/votacoes/camara.json` e `dados/votacoes/senado.json` (catálogo, da mais nova para a mais antiga):

```jsonc
{
  "votacoes": {
    "2345678-123": { "data": "2024-05-02", "hora": "20:56", "propostaId": "camara:2345678", "proposta": "PL 1234/2023",
                     "descricao": "Descrição oficial do que foi votado", "resultado": "Aprovado",   // "Aprovado" | "Rejeitado" | null
                     "categoria": "principal",                                                      // principal | mudanca | procedimento | outra
                     "placar": { "Sim": 300, "Não": 120, "Abstenção": 2, "Obstrução": 0, "Outro": 1, "total": 423 },
                     "url": "https://...",   // página da proposta (Câmara) ou das votações da matéria (Senado)
                     "votada": "PEC 45/2019",             // só na Câmara e só se houver: ver "proposta.votada" abaixo
                     "numeroNaVotacao": "PEC 383/2017" }  // idem: ver "proposta.numeroNaVotacao" abaixo (nunca os dois juntos)
  },
  "legenda": { "NCom": "Não Compareceu" },   // só no Senado: o que quer dizer cada código de voto
  "fonte": {}, "atualizado": "2026-10-15"
}
```

**Outro número na descrição (Câmara).** O arquivo oficial liga cada votação a uma proposta, mas a descrição às vezes traz outro número. O `camara.py` (`proposta_na_votacao`) procura esse número na API: se é de outra proposta, ela vai em `votada` (com a fonte; se há mais de uma ficha com o número, como na volta do Senado, vale a última apresentada até o dia da votação); se não existe mais, e a proposta ligada foi apresentada no ano do número antigo e hoje tem um número de ano posterior, é a mesma proposta com o número de antes (`numeroNaVotacao`). Requerimentos, pareceres, projetos de lei de conversão, descrições com mais de uma proposta e números iguais com o ano diferente ficam como estão. O que já foi publicado continua valendo; se a API falhar, nada é apagado nem adivinhado. Teste: `python testes/votada_robo.py` (sem rede).

Chaves: Câmara = id da votação na Câmara (`2345678-123`); Senado = `senado-vot:<código>`. Votações secretas do Senado (escolha de autoridades) não entram, porque o voto de cada um não é divulgado.

`dados/votacoes/<casa>/<id>.json` (uma votação; `id` = id da Câmara, ex. `2236186-60`, ou o código do Senado, ex. `7107`). É o que `votacao.html?casa=<casa>&id=<id>` abre:

```jsonc
{
  "id": "2236186-60", "chave": "2236186-60", "casa": "camara",
  "data": "2026-10-14", "hora": "20:56",       // Câmara: hora do registro do resultado; Senado: fim da votação (null se não publicada)
  "proposta": { "sigla": "PLP 281/2019", "propostaId": "camara:2236186", "url": "https://www.camara.leg.br/propostas-legislativas/2236186",
                "ementa": "Texto oficial", "s": "Explicação simples", "s_en": "..." },   // s/s_en só se existirem em dados/simples/
     // mais um destes em "proposta", só na Câmara e só quando a descrição oficial traz outro número (nunca os dois juntos):
     // "votada": { "sigla": "PEC 45/2019", "ementa": "Texto oficial", "url": "https://..." }  foi votada outra proposta, que tramita junto
     // "numeroNaVotacao": "PEC 383/2017"  é a mesma proposta, com o número que tinha antes de ir para o Senado
  "descricao": "Rejeitada a Subemenda Substitutiva...", "resultado": "Rejeitado", "categoria": "principal",
  "placar": { "Sim": 252, "Não": 176, "Abstenção": 0, "Obstrução": 0, "Outro": 1, "total": 429 },   // contado a partir de "votos"
  "quorum": { "regra": "plp", "minimoSim": 257 },    // pec | plp | urgencia155 (com minimoSim) | maioria (com presentes) | null
  "orientacoes": [ { "lideranca": "Bl UniPpPsd...", "orientacao": "Sim", "tipo": "bloco", "partidos": ["PP", "PSD", "UNIÃO"] } ],
     // orientacao: Sim | Não | Abstenção | Obstrução | Liberado (o Senado escreve "LIVRE") | null (não orientou)
     // tipo: partido | federacao | bloco | governo | maioria | minoria | oposicao | bancada (Bancada Feminina do Senado)
     // partidos (só partido/federação/bloco): os partidos desta votação que dá para saber pelo nome publicado
  "orientacaoPartidos": { "PL": { "orientacao": "Sim", "lideranca": "PL", "tipo": "partido" } },  // a que vale para cada partido
  "votos": [ ["dep-204379", "Nome", "MDB", "AP", "Sim"] ],   // [pessoaId, nome, partido na época, UF, voto], em ordem alfabética;
                                                              // inclui quem não está mais no mandato
  "legenda": { "NCom": "Não Compareceu" },    // Senado: os códigos de voto usados nesta votação (Câmara: null)
  "presidente": "Davi Alcolumbre",            // Senado: quem presidia a sessão (Câmara: null; lá quem preside aparece com "Artigo 17")
  "aviso": { "oficial": { "Sim": 35, "Não": 375 }, "contado": { "Sim": 315, "Não": 87 } },   // placar publicado ≠ soma dos votos (raro)
  "url": "https://...",                       // Câmara: a sessão no portal (lá se escolhe a votação na lista); Senado: votações da matéria
  "fontes": [], "atualizado": "2026-10-23"
}
```

Na Câmara, a lista de votos traz só quem registrou voto (os ausentes não aparecem: "não registraram voto" = 513 − total). No Senado, traz os 81 da época, com códigos para quem não votou (NCom, MIS, LS, AP, P-NRV, Presidente...).

`dados/votacoes/assembleias/<UF>.json` e `dados/votacoes/camaras/<IBGE>.json` (feitos por `scripts/votos_casas.py`, no fim do `montar.py`, só com o que já está em `dados/`): as votações mais recentes (30) de cada Casa com o voto de cada pessoa, para a aba "Como votaram" do estado e da cidade. Entra toda Casa com o voto de alguém guardado nos perfis (`dados/pessoas/dest-*.json`) ou nos arquivos das cidades (`dados/camaras/extras/<IBGE>.json`):

```jsonc
{ "uf": "CE", "ibge": null, "casa": "Alece", "nome": "Assembleia Legislativa do Estado do Ceará", "nome_en": "...", "site": "https://...",
  "escopo": "o que entra (o mesmo texto do perfil)", "escopo_en": "...", "fontes": [],
  "total": 60,          // votações nominais que o site tem da Casa
  "recentes": 30,       // quantas vêm no arquivo
  "pessoas": [ ["dest-CE-60001635809", "Agenor Neto", "MDB", "https://.../foto", "M"] ],   // [id, nome, partido, foto, gênero], ordem alfabética
  "votacoes": [ { "id": "alece-vot:...", "data": "2026-07-14", "proposta": "PL 69/2026", "propostaId": null, "descricao": "texto oficial",
                  "resultado": "Aprovado", "url": "https://...", "placar": { "Sim": 23, "Não": 6, "Abstenção": 1, "total": 30 },  // oficial; null em AM, GO, PA e RO
                  "ementa": "...", "urlProposta": "https://...", "s": "...", "s_en": "...",   // só quando a proposta está em "O que propôs" de algum perfil (a ementa, só se for diferente da descrição)
                  "votos": { "Sim": [0, 3], "Não": [1], "NR": [2] } } ],   // voto oficial -> índices em "pessoas"; a mais nova primeiro
  "atualizado": "2026-11-05" }
```

Só entra quem está na Casa hoje e tem o voto guardado (o placar oficial conta todos que votaram na época; a página diz isso quando as contas não batem). Uma Casa que deixa de ter votações tem o arquivo apagado; sem mudança de verdade, o arquivo não é regravado. Teste sem rede: `python testes/votos_casas_robo.py`.

**Categoria** (regra fixa, `scripts/votacoes.py`, a partir da descrição oficial; olha o que vem depois de "Aprovado(a)", "Rejeitado(a)", "Mantido", "Votação nominal do(a)"): `procedimento` = requerimentos (urgência, adiamento, retirada de pauta, encerramento da discussão, preferência, quebra de interstício, calendário especial, inclusão) e recursos para levar ao Plenário (RICD arts. 117, 132 § 2º, 154, 155; RISF arts. 279 e 336); `outra` = parecer sobre os pressupostos de medida provisória (CF art. 62 § 5º), casos sobre o mandato de um parlamentar (sustação de ação penal, medida cautelar, representação) e questões de ordem; `mudanca` = emendas, subemendas, destaques, "mantido/suprimido o texto", artigos, parágrafos e expressões (RICD arts. 118 e 161; RISF art. 312); `principal` = o projeto, a PEC (cada turno), a medida provisória, o projeto de lei de conversão, o substitutivo (RICD art. 118 § 4º) e a redação final (RICD art. 195 § 1º). O resto fica em `outra`. Conferir: `python scripts/votacoes.py --cache --revisar` (grava `.cache/votacoes/categorias.txt`).

**Quórum** (só quando a regra é clara): `pec` = 3/5 em dois turnos (CF art. 60 § 2º: 308 deputados, 49 senadores); `plp` = maioria absoluta (CF art. 69: 257 / 41); `urgencia155` = urgência do art. 155 do Regimento da Câmara (257); `maioria` = projeto de lei, medida provisória ou lei de conversão: maioria dos votos, com a maioria absoluta presente (CF art. 47; RICD art. 183; RISF art. 288). Só para o texto principal (e para a urgência do art. 155); nunca para a redação final.

**Orientação de cada partido** (`orientacaoPartidos` e os pares do perfil): vale a orientação publicada mais específica do partido da pessoa NA ÉPOCA: a do próprio partido; senão a da federação (o nome traz os partidos: "Fdr PT-PCdoB-PV"); senão a do bloco, quando o partido aparece no nome abreviado do bloco ("Bl UniPpPsd..." = União, PP, PSD e outros que o nome cortado não mostra). Governo, Maioria, Minoria, Oposição e Bancada Feminina aparecem na lista, mas não contam como orientação de partido. Sem orientação identificável, nada é mostrado (nunca se deduz a orientação pelos votos).

**Situação das propostas (`status`)**, igual para Câmara, Senado e Assembleias:

| status | Quer dizer | Exemplo de `situacao` oficial |
|---|---|---|
| `lei` | virou lei (ou norma: decreto legislativo, resolução, emenda à Constituição) | Transformado em Norma Jurídica |
| `aprovada` | aprovada numa Casa e enviada à outra, ou esperando a sanção do presidente | Aguardando Apreciação pelo Senado Federal |
| `andando` | ainda em discussão | Aguardando Parecer, Pronta para Pauta |
| `junta` | está andando junto com outra proposta parecida (apensada) | Tramitando em Conjunto |
| `arquivada` | foi para o arquivo | Arquivada |
| `rejeitada` | rejeitada numa votação ou vetada por inteiro pelo presidente | Rejeitada, Vetado totalmente |
| `parada` | parou sem ser rejeitada: perdeu a validade (medida provisória não votada a tempo), ficou prejudicada, foi devolvida ao autor ou impugnada (a Constituição, art. 62, §§ 3º e 11, trata rejeição e perda de eficácia como coisas diferentes) | Perda de eficácia, Prejudicada, Devolvida ao(à) Autor(a) |
| `retirada` | o próprio autor desistiu | Retirado pelo(a) Autor(a) |
| `outra` | não deu para classificar com segurança | |

**Tipos que contam como "proposta"** (vão para `lista`): PL, PLP, PEC, PDL, PRC, MPV, PLV, PLN e equivalentes antigos/do Senado (PDC, PLS, PLC, PDS, PRS, PEC do Senado). O resto (requerimentos, indicações, emendas, pareceres) entra só como contagem em `outros`.

### Listas gerais

- `dados/camara.json`: `{ "total": 513, "porPartido": [{"partido":"PL","n":90}], "membros": [ {"id","nome","partido","uf","foto","genero","eleicao2026"} ], "fonte": {}, "atualizado" }`
- `dados/senado.json`: mesmo formato, com `"fimMandato"` em cada membro.
- `dados/executivo.json`: `{ "presidente": {resumo}, "vice": {resumo}, "fontes": [], "atualizado" }` (resumo = `id, nome, cargo, partido, foto, genero, mandato, eleicao2026`).
- `dados/manual/ministros.json` e `dados/manual/governadores.json`: pesquisados à mão, **sempre com fonte** em cada item. `"atualizado"` é o dia em que todos os nomes do arquivo foram conferidos.
- Aviso de pesquisa velha (`scripts/conferir_manual.py`, no resumo da rodada do robô): quem está como `"interino"` ou com `"conferir": true` há mais de 30 dias sem ser conferido; o dia de `"conferirEm"` (opcional, `"AAAA-MM-DD"`: quando algo deve mudar, como o fim das férias ou uma posse marcada) que chegou; o arquivo de governadores ou de ministros há mais de 60 dias sem ser conferido, ou do mandato que já acabou. O site não mostra esses campos. Depois de conferir, atualize o dia (`"conferido"` da cidade ou `"atualizado"` do arquivo) e, se mudou alguém, rode também o `scripts/trajetoria.py`, que faz a aba "História".
- `dados/estados/<UF>.json`: `{ "uf", "nome", "capital": {"ibge","nome"}, "governador": {...}, "vice": {...}, "senadores": ["sen-..."], "deputadosFederais": ["dep-..."], "deputadosEstaduais": { "total", "aviso", "fonte", "membros": [ {"id","nome","partido","foto","genero","votos","situacao2022","eleicao2026"} ] }, "municipios": 417, "atualizado" }`
- `dados/cidades.json`: todas as cidades do Brasil para a busca da página da cidade: `[[ibge, nome, UF], ...]` (feito por `scripts/montar.py`).
- `dados/mapa-brasil.json`: o mapa da página do estado (feito por `scripts/mapa.py`): `{ "fonte", "largura", "altura", "sigla", "seloAltura", "ufs": { "BA": { "d": "caminho SVG", "x", "y" (lugar da sigla), "selo": { "x", "y" } (só nos estados pequenos: a sigla fica fora, ligada por uma linha) } } }`.
- `dados/cidades/<UF>.json`: lista para escolher a cidade: `[ {"ibge","nome","prefeito":"Nome (PARTIDO)"} ]`.
- `dados/cidades/<UF>/<IBGE>.json`: `{ "ibge","nome","uf","prefeito":{...},"vice":{...},"maisVotado2024"?: {...},"vereadores":{"total","aviso","fonte","membros":[...]},"onde"?: {"camara":{...},"prefeitura":{...}},"atualizado" }`. `onde` vem do mapa das Câmaras e prefeituras (`dados/municipios/<UF>.json`, abaixo). `maisVotado2024` (automático, `tse.py`): numa cidade sem prefeito eleito em 2024 nos dados do TSE, quem teve mais votos e por que não aparece como eleito = `{ "tipo" ("cassacao" | "registro-negado"), "recurso" (ainda pode haver recurso), "prefeito": {nome, nomeCivil, partido, genero, foto, votos}, "vice"?, "processo"?, "processoSituacao"?, "motivos"?, "txt", "txt_en", "fontes" }`; o aviso da cidade usa esse texto no lugar do genérico ("pode ter sido anulada ou ainda estar em julgamento"), que fica só quando a causa não está nos dados.
- `dados/municipios/<UF>.json` (mapa das Câmaras Municipais e prefeituras, feito por `scripts/municipios/mapear.py`): `{ "uf", "atualizado", "fontes", "cidades": { "<IBGE>": { "camara": { "site", "sistema" (sapl | sagl | nopaper | outro | null), "api", "propostas" (página pública das proposições), "propostasOnline" (true | false | null), "sic" (pedido de informação), "conferido", "motivo"/"motivo_en" (por que não dá, quando não publica) }, "prefeitura": { "site", "transparencia", "sic", "diarioOficial": { "nome", "url", "plataforma" } } } } }`. Só endereços oficiais. É o que o perfil mostra no quadro **"Onde ver mais"** quando falta um dado.
- `dados/busca.json`: `[[id, nome, cargo curto, UF, partido, cidade ou null, cargo em inglês (opcional)], ...]` (sem vereadores, que aparecem na página da cidade, menos os eleitos em 2026). Os ministros do STF entram pelo `montar.py` (`_stf_busca`), com o cargo "Ministro do Supremo Tribunal Federal" ou "Ministra do Supremo Tribunal Federal" e UF, partido e cidade `null`. Quem foi eleito em 2026 e não tem cargo eletivo hoje entra com o id `e26-`, o cargo de eleito ("Deputada federal eleita") e o cargo em inglês na 7ª coluna ("Federal Deputy-elect"), que a busca usa quando a página está em inglês; os vereadores eleitos em 2026 entram com o id `ver-` e o cargo "Vereadora · deputada estadual eleita" (`montar.py`, `eleitos.busca_e_selos`; ninguém aparece duas vezes).
- `dados/simples/<00-99>.json`: cache das explicações simples (hoje vazio: o site mostra só o texto oficial): `{ "camara:2345678": { "pt": "Explicação simples", "en": "Simple explanation" }, ... }` (arquivo = 2 últimos dígitos do número). Escritas por `scripts/simplificar.py` só a partir da ementa oficial: no máximo 35 palavras, começando por um verbo (cria, muda, proíbe...), sem palavras de opinião. Quem quiser corrigir uma explicação edita o cache e roda `scripts/montar.py`.
- `dados/tse/federais.json`: o que o TSE diz de cada pessoa do Congresso e do Executivo (eleição de 2022, bens declarados, resultado de 2026), juntado aos perfis por `scripts/montar.py`.

`eleicao2026.situacao`: `eleito` | `reeleito` | `segundo-turno` | `nao-eleito` | `suplente` | `candidato` | `nao-concorreu` | `null` (não sabemos). `eleicao2026.txt` e `txt_en`: a frase pronta para mostrar. Nas fichas das cidades (`dados/cidades/<UF>/<IBGE>.json`), o `montar.py` põe o `eleicao2026` também em prefeitos, vices e vereadores eleitos em 2026 para outro cargo (`eleitos.busca_e_selos`).

Campos extras de quem vem do TSE (estados e cidades): `aConfirmar` (o TSE ainda não fechou o resultado, ou a pesquisa à mão ainda não é do mandato em curso), `sq<ano>` e `eleito<ano>` (a ficha de quem foi eleito para o cargo, com o ano da eleição na chave: `eleito2022`, `eleito2024`, `eleito2026`...), `situacao<ano>` dos deputados estaduais, `vago` (com `txt`/`txt_en`), `votosDaChapa`, `desde` e `comoAssumiu`/`comoAssumiu_en` (quando quem está no cargo não é quem foi eleito, ex.: vice que assumiu), `interino` (quem governa de forma temporária, como o presidente da Câmara depois da cassação do prefeito e do vice: o cartão diz "Prefeito(a) interino(a)", e a busca e a lista de cidades do estado também), `nota`/`nota_en` (observação da pesquisa à mão), `casa`, `aviso`/`aviso_en` e `fonteMunicipios`. Nos estados, `eleicaoGoverno` (ano da eleição do governador em exercício) e `deputadosEstaduais.eleicao` (ano da eleição da Assembleia em curso).

**Gastos (Câmara):** valores líquidos da cota parlamentar, iguais aos da página oficial de cada deputado, incluindo o que a página oficial mostra (passagens compradas pelo sistema da Câmara, o SIGEPA, e a complementação do auxílio-moradia). Não entram o salário nem a verba de gabinete (salários de assessores); por isso o site diz "gastos da cota" e não "tudo o que custou".

**Mesma régua nos perfis federais (`scripts/montar.py`):** ocupação e escolaridade vêm, para todo mundo, da candidatura mais recente no TSE (`ocupacao`, `escolaridade`, `escolaridadeFonte`); as Casas e o Planalto descrevem isso de jeitos diferentes, ou não descrevem. "Mandatos anteriores" mostra só mandatos no mesmo cargo/Casa (deputado: Câmara; senador: Senado; presidente: Presidência), também para todo mundo.

### Assembleias e Câmaras Municipais (`dados/assembleias/<UF>.json` e `dados/camaras/<IBGE>.json`, feitos por `scripts/legislativos.py`)

Cada Casa tem um coletor com a função `coletar() -> dict` (`scripts/assembleias/<uf>.py`, `scripts/camaras/c<IBGE>.py`), que usa as ajudas de `scripts/regional.py`. Se o site da Casa cair, o coletor lança a exceção e o `legislativos.py` mantém o arquivo de antes; o resumo de cada rodada fica em `dados/legislativos.json`.

```jsonc
{
  "uf": "SP", "ibge": null,                       // Câmara Municipal: "ibge": "3550308"
  "casa": "Assembleia Legislativa do Estado de São Paulo", "casa_en": "Legislative Assembly of the State of São Paulo",
  "sigla": "Alesp", "site": "https://www.al.sp.gov.br", "sic": "https://... (pedido de informação, se houver)", "fonte": {},
  "cobertura": { "lista": true, "propostas": true, "votacoes": false, "gastos": true },
  "escopoPropostas": "Projetos apresentados desde ...", "escopoPropostas_en": "...",
  "legislatura": { "numero": 20, "inicio": "2023-03-15", "fim": "2027-01-31" },   // nem toda Casa tem
  "membros": [ { "id": "dest-SP-250001612345", "nome", "nomeCivil", "partido", "genero", "foto", "url",
                 "exercicio": "Suplente em exercício", "exercicio_en": "Substitute in office" } ],   // exercicio só de suplente
  "notas": ["o que falta e por quê"], "notas_en": ["..."], "atualizado": "2026-10-23"
}
```

- Ids: os mesmos da lista do TSE (`dest-<UF>-<SQ_CANDIDATO>` da eleição da legislatura; `ver-<IBGE>-<SQ_CANDIDATO de 2024>`), achados pelo nome com `regional.candidatos_tse` + `regional.casar_tse` (na dúvida, não liga: o id vira `dest-<UF>-x<nome>`).
- Quem tem algo a mais (propostas, votações, gastos, links) ganha `dados/pessoas/<id>.json`, com os mesmos campos dos perfis federais; `gastos` traz também `nome`/`nome_en` (o nome da verba naquela Casa) e `meses` (o primeiro e o último mês do ano mostrado). Ids das propostas: `<sigla da Casa>:<id oficial>` (ex.: `alesp:1000473`).
- `scripts/montar.py` põe a lista oficial no lugar da lista do TSE em `dados/estados/<UF>.json` (`deputadosEstaduais`) e em `dados/cidades/<UF>/<IBGE>.json` (`vereadores`), com `oficial: true`, `infoCasa` (cobertura, notas, site e `sic`, para o quadro "O que o site já tem da Casa") e `extras: true` em quem tem o arquivo a mais; e troca os deputados estaduais da busca. Não usa a lista de uma legislatura que já acabou.
- Sem promessas: em `notas`, avisos e escopos, nada de "ainda não" ou "em breve". Diga o que não entra, por quê e onde ver. Quando falta um dado no perfil, ele mostra o quadro "Onde ver mais" (`app/src/paginas/pessoa/OndeVer.tsx`): as notas da Casa sobre propostas, os links oficiais e como pedir pela Lei de Acesso à Informação.

### Mandatos anteriores (`dados/historico/`, feitos por `scripts/historico.py`)

Quem foi **eleito** para cada mandato, segundo o TSE, com o **partido da eleição** (sem votos; eleições suplementares não entram), e, no Brasil, os **ministros** de cada governo (de 1995 a 2022).

- `dados/historico/indice.json`: `{ "brasil": [mandato], "estados": [mandato], "cidades": [mandato], "fontes", "aviso", "aviso_en", "atualizado" }`, do mais novo para o mais velho. Mandato = `{ "id": "2019", "eleicao": 2018, "inicio": "2019-01-01", "fim": "2023-01-01", "rotulo": "2019 a 2022", "rotulo_en": "2019–2022", "aviso"?, "aviso_en"? }` (`fim` = dia da posse dos próximos; no Brasil também `"congresso": {"legislatura", "inicio", "fim"}`). O site calcula o mandato de hoje com `inicio <= hoje < fim`.
- `dados/historico/brasil/<id>.json`: `{ "id", "eleicao", "inicio", "fim", "legislatura", "presidente", "vice", "mudancas"?, "nota"?, "senado": {"total", "membros", "fontes", "aviso", "aviso_en", "suplementar"?}, "camara": {"total", "membros", "fonte", "aviso", "aviso_en"} }`. Pessoa = `{ "nome", "nomeCivil"?, "partido", "genero", "situacao", "situacao_en", "fontes" }`; membro = `{ "nome", "nomeCivil"?, "partido", "genero", "uf", "eleito"? (senado: ano da eleição) }`; `mudancas` = `[{ "data", "txt", "txt_en", "fontes" }]`; `suplementar` = `[{ "uf", "data", "txt", "txt_en" }]`.
- `dados/historico/estados/<UF>.json`: `{ "uf", "mandatos": { "<id>": { "eleicao", "governador", "vice", "avisoVice"?, "suplementar"? (datas), "deputados": {"total", "cadeiras", "membros", "fonte", "aviso", "aviso_en"} } } }`. Senadores e deputados federais do estado saem do arquivo do Brasil do mesmo mandato.
- `dados/historico/cidades/<UF>/<id>.json`: `{ "uf", "id", "eleicao", "inicio", "fim", "fonte", "aviso", "aviso_en", "avisoVice"?, "avisoPartidoVice"?, "cidades": { "<IBGE>": cidade }, "depois"?: { "<IBGE>": ano da 1ª eleição (a cidade ainda não existia) } }`. Cidade (compacta, para caber): `{ "p": [nome, nomeCivil, partido, genero, turno], "v": [nome, nomeCivil, partido, genero], "ver": [[nome, partido, genero]], "vagas"? (cadeiras, quando o TSE lista menos eleitos), "exc"? (eleitos tirados por renúncia/registro negado), "supP"?/"supV"? (datas de eleições suplementares), "nm"? (nome da cidade no TSE naquela eleição) }`.
- `dados/historico/indice.json`: no Brasil, `"ministros": true` quando o mandato tem a lista de ministros.
- `dados/historico/ministros/<id>.json`: `{ "id", "inicio", "fim", "governos": [{ "presidente", "inicio", "fim", "inicioGoverno", "fimGoverno", "nota", "nota_en", "pastas": [pasta], "fontes": [fonte] }], "atualizado" }` (em 2015 a 2018, dois governos: Dilma até 12/5/2016 e Temer desde 12/5/2016; o nome de cada presidente é o com que assinava os decretos no Diário Oficial). Pasta = `{ "nome", "nome_en" (null = sem tradução segura), "grupo" ("ministerio" | "orgao"), "pessoas": [pessoa], "semEfeito"?: [anulada], "lacunas"?: [[de, até]], "lacunaFonte"?: "lista" | "dou" }`. Anulada = nomeação do Diário Oficial tornada sem efeito por outro decreto (não é período de ninguém) = `{ "nome", "tipo" ("titular" | "interino"), "nomeacao", "anulacao" (datas dos dois decretos), "outrasAnulacoes"?, "f": [os dois decretos] }`; quando uma cai dentro de um intervalo sem ninguém, o aviso fala em "nomeação válida". Pessoa = `{ "nome", "tipo" ("titular" | "interino" | "substituto" = quadro "Interino" da lista), "periodos": [[início, fim ou null]], "posto"?, "conhecido"?, "cargoNoAto"?, "obs"?, "obs_en"?, "f": [índices em "fontes"] }`. Só entram os períodos que tocam o mandato; quem sai no dia da posse do governo seguinte não entra nele.
- `dados/manual/ministros-anteriores.json`: o mesmo formato, por governo inteiro (`"governos": [{ "id", "presidente", "inicio", "fim", "nota", "nota_en", "pastas", "fontes" }]`), mais `"sobre"`, `"semEfeito"` (o que é), `"tipos"` e `"atualizado"`.
- Regras dos ministros: titular, interino e quadro "Interino" como a fonte diz; datas da fonte (no Diário Oficial, a data do decreto); saída sem data quando a fonte não traz; nomeação tornada sem efeito aparece no cartão com os dois decretos, sem contar como período; aviso de intervalo de mais de 15 dias sem ninguém na fonte. Entram os ministérios e os órgãos da Presidência que a fonte chama de ministro; o advogado-geral da União e o presidente do Banco Central não entram.
- Limites combinados: até ~40 MB, ~400 arquivos e ~600 KB por arquivo (hoje: 252 arquivos, 20,9 MB, o maior com 407 KB). Por isso os vereadores vão sem o nome civil.

### Ministros do STF (`dados/stf.json`, feito por `scripts/stf.py`)

Quem está no Supremo Tribunal Federal hoje, na ordem oficial do tribunal (o presidente, o vice e os outros por antiguidade: a data da posse, depois a da nomeação, depois a idade, Regimento Interno do STF, art. 17), e como cada um chegou lá. Só fontes oficiais: STF (página "O STF", Pastas dos Ministros da Biblioteca, Turmas, Presidentes), Dados Abertos do Senado e a cópia do Diário Oficial guardada na Biblioteca do STF.

```jsonc
{
  "tribunal": "Supremo Tribunal Federal", "sigla": "STF",
  "cadeiras": 11, "cadeirasTurma": 5, "idadeLimite": 75, "maioriaSenado": 41,
  "presidencia": { "presidente": "stf-...", "vice": "stf-...", "desde": "2025-09-29", "periodo": "2025–2027", "anos": 2, "fontes": [] },
  "turmas": [ { "numero": 1, "nome": "Primeira Turma", "presidente": "stf-...", "membros": ["stf-..."], "cadeiras": 5 } ],
  "fonteTurmas": [],
  "ministros": [ {                                   // na ordem oficial
    "id": "stf-flavio-dino", "idStf": 54,            // idStf: o número do ministro no STF (prende o id)
    "pasta": "FlavioDino",                           // nome da pasta na Biblioteca do STF
    "nome": "Flávio Dino", "nomeCivil": "Flávio Dino de Castro e Costa", "genero": "M",
    "papel": null,                                   // "presidente" | "vice" | null
    "decano": false, "turma": 1, "presideTurma": true,   // quem preside o STF: turma null
    "foto": "img/pessoas/stf-flavio-dino.jpg", "fotoUrl": "https://portal.stf.jus.br/util/imagem.asp?id=...", "fotoCredito": "Supremo Tribunal Federal",
    "nascimento": "1968-04-30", "naturalidade": "São Luís (MA)",
    "aposentadoria": { "data": "2043-04-30", "idade": 75, "fontes": [] },            // 75 anos: EC 88/2015
    "indicacao": { "presidente": "Luiz Inácio Lula da Silva", "presidenteGenero": "M", "data": "2023-11-27",
                   "mensagem": "Mensagem nº 627, de 27 de novembro de 2023", "dou": "citação do DOU",
                   "vaga": { "motivo": "aposentadoria", "de": "Rosa Maria Pires Weber", "nome": "Rosa Weber" },  // motivo: aposentadoria | falecimento
                   "fontes": [] },
    "senado": { "materia": "MSF 88/2023", "codigoMateria": 161290, "url": "página da matéria", "ementa": "texto oficial",
                "chegou": "2023-11-27", "tramitando": false,
                "ccj": { "data", "sim", "nao", "abstencao", "unanimidade", "aprovado", "texto" },
                "plenario": { "data", "sim", "nao", "abstencao", "total", "resultado": "aprovada", "texto" },  // resultado: aprovada | rejeitada
                "minimoSim": 41, "fontes": [] },     // "texto": o trecho oficial do resultado (null quando o placar veio só da votação estruturada)
    "nomeacao": { "data": "2024-01-31", "decreto": "Decreto de 31 de janeiro de 2024", "aPartirDe": "2024-02-22",
                  "dou": "citação do DOU", "douData": "2024-01-31", "fontes": [] },
    "posse": { "data": "2024-02-22", "fontes": [] },
    "presidencia": null,                             // de quem preside: { "posse": "2025-09-29" }
    "links": { "gabinete", "pasta", "curriculo", "biografia" },   // páginas oficiais do STF ("Onde ver mais")
    "fontes": []
  } ],
  "vagas": [ { "de": "Luís Roberto Barroso", "motivo": "aposentadoria", "desde": "2025-10-18", "pendente": false, "fontes": [],
               "indicacoes": [ { "nome", "materia", "codigoMateria", "url", "ementa", "chegou", "tramitando", "ccj", "plenario", "minimoSim", "fontes" } ] } ],
  "decisoes": { "total": 166339, "ano": 2025, "fonte": {} },   // o total do tribunal publicado na página "O STF" (null se sumir)
  "links": { "corteAberta", "corteAbertaSobre", "composicao", "turmas", "ostf" },
  "regras": { "fontes": [] },                         // Constituição, EC 122/2022, EC 88/2015, Regimento Interno do STF
  "fontes": [],
  "conferido": "2026-10-29",                          // a última leitura completa dos sites (o robô lê de novo 7 dias depois)
  "atualizado": "2026-10-29"
}
```

- `vagas`: uma por cadeira vazia (11 − número de ministros), com as indicações para o STF que o Senado recebeu neste ano e no anterior; `pendente: true` quando a cadeira não tem nenhuma indicação. O site mostra a vaga como mais um cartão, depois dos ministros.
- O perfil `pessoa.html?id=stf-<slug>` é montado no navegador a partir deste arquivo (não há `dados/pessoas/stf-*.json`).
- Mesma régua: os mesmos campos para todos. Podem ser `null`: `papel`, `turma` (quem preside o STF não fica em Turma), `presidencia`, `nomeacao.aPartirDe` (só existe quando o decreto marca outra data para valer), `senado.ccj.abstencao` (os textos oficiais da CCJ não falam em abstenções: `null` para todos, e o site não mostra) e `senado.plenario.texto` (quando o placar veio só da votação estruturada da API). Os outros campos existem para os 10; se um faltar na fonte oficial, fica `null` e o site não mostra a linha.

### Quem foi eleito em 2026, até a posse (`dados/eleitos/`, feitos por `scripts/eleitos.py`)

Quem foi eleito em 2026 para presidente e vice, governador e vice, senador (com os 2 suplentes), deputado federal e deputado estadual ou distrital, só enquanto não tomou posse: cada cargo sai no dia da posse, e o arquivo que fica vazio é apagado. Fontes: TSE (candidaturas com a situação depois da totalização, bens, votação por município e zona, DivulgaCandContas) e Planalto (Constituição, Lei 9.504/1997).

```jsonc
// dados/eleitos/<UF>.json (um por estado; as chaves de um cargo que já tomou posse somem)
{
  "uf": "AP", "nome": "Amapá", "eleicao": 2026,
  "governo": { "posse": "2027-01-06", "fim": "2031-01-06", "governador": eleito, "vice": eleito },
  "senado": { "posse": "2027-02-01", "fim": "2035-02-01", "eleitos": [ eleito + "suplentes": [eleito, eleito] ], "continuam": [continua] },
  "camara": { "posse": "2027-02-01", "fim": "2031-02-01", "vagas": 8, "membros": [eleito] },
  "assembleia": { "casa", "casa_en", "sigla", "posse", "fim", "vagas", "membros": [eleito], "fontePosse"? },  // fontePosse: RS, DF e RR (posse fora de 1º/2)
  "contas": { "senado"|"camara"|"assembleia": { "total", "reeleicao", "troca", "novo" } },
  "turnos": { "1": "2026-10-04", "2": "2026-10-25" },
  "tiposBem": { "<código do tipo de bem no TSE>": ["Casa", "House"] },   // inglês null = mostra em português
  "fontes": { "candidaturas", "resultados", "bens", "posse": [] }, "atualizado": "2026-10-29"
}
// eleito
{ "id": "e26-AP-30002530514", "link": "e26-AP-30002530514",   // link: o perfil para onde o site leva (o de hoje, se a pessoa tem cargo)
  "tipo": "dep",                      // pres | vp | gov | vgov | sen | supl1 | supl2 | dep | dest
  "cargo": "Deputada federal", "uf": "AP", "nome": "Dra. Erica", "partido": "PODE", "genero": "F", "foto": "URL do TSE ou img/pessoas/...",
  "numero": "2000", "votos": 15358, "turno": 1, "situacao": "Eleita por QP", "situacao_en": "Elected through the party's vote quota",
  "posse": "2027-02-01", "fim": "2031-02-01",
  "chegada": "novo",                  // reeleicao (o mesmo cargo hoje) | troca (outro cargo eletivo hoje) | novo (nenhum)
  "atual"?: { "id": "dep-204353", "cargo": "Deputada federal", "onde": "AP" },   // o cargo eletivo de hoje
  "antes"?: { "id": "pref-3118601", "cargo": "Prefeita", "onde": "Contagem (MG)" },   // deixou para concorrer, e o site ainda mostra
  "federacao"?: { "nome", "sigla", "partidos": [] },
  "chapa"?: { "id", "nome" }, "votosDaChapa"?: true,   // vices e suplentes: os votos são os da chapa
  // só quem não tem cargo hoje (link = id), para o perfil e26-:
  "nomeCivil", "nascimento", "ufNascimento", "ocupacao", "escolaridade",
  "bens": { "total": 524076.7, "itens": [["13", 72290.67]] },   // [código do tipo, valor], na ordem da declaração; sem a descrição
  "tse": "página da candidatura no DivulgaCandContas", "fonte2turno"? }
// continua (senador eleito em 2022, até 2031)
{ "id": "sen-3830", "nome", "partido", "uf", "genero", "foto", "fimMandato": "2031-01-31", "link",
  "eleito2026"?: { "cargo", "posse", "situacao", "situacao_en" },               // foi eleito para outro cargo em 2026
  "assume"?: { "nome", "partido", "genero", "foto", "tse" } }                   // o 1º suplente da chapa de 2022, que assume a vaga
```

- `dados/eleitos/BR.json`: `{ "eleicao", "posses": { "presidente", "governador", "congresso", "assembleias": { "padrao", "excecoes": { "DF", "RR", "RS" } } }, "presidencia"?: { "posse", "fim", "presidente": eleito, "vice": eleito }, "senado"?: { "posse", "eleitos": [curto], "continuam": [continua], "fontes" }, "camara"?: { "posse", "vagas": 513, "membros": [curto] }, "contas": { "presidencia"|"governadores"|"senado"|"camara"|"assembleias": { "total", "reeleicao", "troca", "novo" } }, "turnos", "fontes", "atualizado" }`. Curto = `{ "id", "link", "nome", "partido", "uf", "genero", "foto", "chegada", "votos", "situacao", "atual"?: { "cargo", "onde" } }`.
- `dados/eleitos/municipal.json` (continua depois das posses): `{ "proxima": { "ano": 2028, "turno1", "turno2", "posse", "fim", "mandato": [2029, 2032], "fontes" }, "cidades": { "<IBGE>": { "suplementares"?: [ { "data", "nome", "situacao" (feita | marcada | sem-resultado), "cargos", "eleitos"?: { "prefeito", "vice", "vereadores": [ { "nome", "partido", "numero", "situacao", "foto", "tse" } ] }, "fonte" } ], "eleitos2026"?: [ { "link", "nome", "partido", "genero", "foto", "cargo", "uf", "posse", "chegada", "hoje": { "cargo" }, "deixou"? } ] } }, "fontesSuplementares", "fontesEleitos", "atualizado" }`.
- Mesma régua: os mesmos campos para todos os eleitos. Os bens mostram só o tipo e o valor (a descrição é texto livre e pode ter endereço ou número de conta: fica na página da candidatura no TSE). Nada de CPF. Ordem das listas: alfabética (o site ordena).

### A história de cada pessoa (`dados/trajetoria/`, feitos por `scripts/trajetoria.py`)

```jsonc
// dados/trajetoria/<00-ff>.json — balde = FNV-1a de 32 bits do id, resto por 256, em hexadecimal com 2 dígitos
{
  "v": 1,
  "tse": { "<ano>": { "data": "AAAA-MM-DD", "divulga"?: "<id da eleição no DivulgaCandContas>" } },  // 1994..2026
  "ues": { "<código do município no TSE>": ["<IBGE>", "Nome do município hoje", "UF"] },   // só os usados no balde
  "pessoas": {
    "<id>": {
      "liga": "sq" | "cpf" | "nome" | null,   // como a pessoa do perfil foi achada no TSE (null = não achada / sem dados)
      "falta"?: [1996],                        // anos com uma candidatura de mesmo nome e estado sem nascimento (não ligada)
      "it": [ item ]                           // do mais novo para o mais velho
    }
  },
  "atualizado": "AAAA-MM-DD"
}
// candidatura (lista curta): [ano, cargo, lugar, partido, resultado, votos, SQ, extras?]
//   cargo: pres | vp | gov | vgov | sen | s1 | s2 | dep | dest | ddist | pref | vpref | ver
//   lugar: código do município no TSE (ver "ues") ou UF (BR para presidente e vice)
//   resultado: e | eqp | emed (eleito; por QP; por média) | 2t (foi ao 2º turno, sem resultado) | sup | ne |
//              neg | nega (registro negado antes/depois) | ren | rena (renúncia/morte/cassação antes/depois) | sub |
//              cas | inapto | sr (o TSE não publica) | sv (o TSE não liga o vice à chapa no ano)
//   votos: do turno final (vices: null; os da chapa vão em extras.ch.v); SQ: só eleições com página no DivulgaCandContas
//   extras: { t: 2 (decidido no 2º turno), s: 1 + dt + ds (suplementar: a data e o ano do arquivo do TSE),
//             n (nome na urna, se diferente), ch: { n: titular, v: votos da chapa } (vice e suplente de senador),
//             hoje: 1 (o mandato de hoje), ex/ex_en ("Suplente em exercício"), po (dia da posse, eleitos de 2026),
//             fontes (2006: Biblioteca da Presidência), m (mandato exercido, abaixo) }
// mandato exercido (Câmara ou Senado), em extras.m ou num item { "k": "m", "c": "dep"|"sen", "uf", "m": {...} }
{ "casa": "camara"|"senado", "id": "<id na Casa>", "leg"?: 56, "i": "AAAA-MM-DD", "f": "AAAA-MM-DD"|null (em curso),
  "dl"?: 1 (datas da legislatura), "como"?: "titular"|"suplente", "hoje"?: 1,
  "fez"?: { "prop": 120, "autor"?: 80, "lei": 8 },   // sem "fez": a contagem não foi feita nesta rodada
  "pf"?: "dep-160623" | "sen-5207",  // a lista do que propôs está no perfil de hoje desse parlamentar (filtrar pelas datas)
  "pl"?: 1 }                         // a lista está em dados/trajetoria/propostas/ (no Senado com "pl", "fez" é a contagem da lista)
// outros itens
{ "k": "a", "c": "gov"|"vgov"|"pref"|"vpref", "uf", "cid"?, "i", "txt", "txt_en"?, "fontes"?, "hoje": 1 }  // assumiu o cargo
{ "k": "stf", "i": "<posse>", "fontes", "hoje": 1 }
{ "k": "min", "i": "<desde>", "min", "min_en", "fontes", "hoje": 1 }

// dados/trajetoria/propostas/<00-3f>.json — 64 baldes; balde = FNV-1a de 32 bits de "<casa>-<id na Casa>", resto por 64
{ "v": 1,
  "m": { "camara:<id>:<legislatura>" | "senado:<id>:<início do mandato>": [
          { "id": "camara:215151" | "senado:<codigoMateria>", "sigla": "PL 3700/1989", "data": "1989-09-28", "ementa": "...",
            "status": "lei|aprovada|andando|junta|arquivada|rejeitada|parada|retirada|outra", "statusTxt": "...",
            "papel": "autor" | "coautor", "temas"?: ["..."] } ] },   // da mais nova para a mais antiga
  "atualizado": "AAAA-MM-DD" }
```

- Nada de CPF nem título de eleitor nos arquivos publicados (só no cache).
- Câmara: a mesma régua do `scripts/camara.py` (autor = 1º a assinar; coautor = assinou como proponente; só apoio não entra; `status_proposta` do `camara.py`; temas do `proposicoesTemas`), lida dos arquivos anuais que já estão em `.cache/camara/` (se faltar algum, baixa para `.cache/trajetoria/camara/`). Senado: os processos de autoria (`/processo?codigoParlamentarAutor=`), com a autoria pela regra do `senado.py` (`papel_no_processo`) e a situação pela regra comum (`normaGerada` = lei).

---

## Contrato das aulas (`conteudo/entenda/parte-N.json` e `conteudo/entenda/en/parte-N.json`)

Cada parada do mapa é uma "parte". A versão em inglês tem exatamente os mesmos slides, na mesma ordem, com os mesmos ids de fonte (só os textos mudam; as fontes continuam sendo as oficiais brasileiras). No inglês, o título da fonte termina com " (in Portuguese)" e, quando foi traduzido, leva `"lang": "en"` (sem isso, o site marca o título como português para o leitor de tela). No glossário em inglês, o `termo` fica só em inglês (ex.: "alternate") e o nome em português vai no fim do `simples` ("In Portuguese: {{suplente}}."), porque o botão 📖 só aparece quando o termo inteiro está no texto do slide. Nos textos, `**palavra**` vira negrito e `{{termo}}` marca um termo em português (só nos campos de texto: `titulo`, `texto`, `txt`, `mais`, `coruja`, `simples`, `exemplo`, `explica`, `moral`, `nota`, `pergunta`, `opcoes`, `itens`; nunca nas fontes).

```jsonc
{
  "parte": 1, "ic": "🤝", "nome": "O que é política?",
  "resumo": "Uma frase dizendo o que a parte ensina.",
  "fontes": [ { "id": "cf-art1", "veiculo": "Planalto", "titulo": "Constituição Federal, art. 1º", "url": "https://...", "data": "1988-10-05" } ],
  "glossario": [ { "termo": "mandato", "simples": "O tempo que a pessoa eleita fica no cargo." } ],
  "slides": [ { "tipo": "...", "...": "...", "fontes": ["cf-art1"] } ]
}
```

Tipos de slide: `abertura`, `explica`, `cards`, `passos`, `comparar`, `numeros`, `historia`, `quiz` e `simulador` (`quem-cuida`, `quociente`, `caminho-lei`, `votos-precisos`, `caminho-voto`, `lacre-digital`, `confira-boletim`). Os campos de cada tipo estão em `app/src/paginas/entenda/conteudo.ts`. Qualquer slide pode ter um botão para outra página do próprio site: `"link": { "url": "brasil.html#os-ministros", "txt": "Ver os ministérios de hoje" }` (só aceita páginas do site; no inglês, o link já leva `?lang=en`), inclusive para outra parada (`"url": "entenda.html#parte-10"`). `"pular": true` num slide põe o botão de pular a parte técnica. Uma parada pode ter uma **parte avançada** (`"avancado": { "nome", "resumo", "convite", "slides": [...] }`, os mesmos tipos), com endereço próprio (`entenda.html#parte-10-avancado`, `-avancado-2`…). `"enderecos_antigos": { "15": "4", "22": "avancado-7" }` leva os endereços de slides que mudaram de lugar aos novos. Para testar uma parte nova sem mexer nas outras: `entenda.html?teste=1` carrega `app/src/paginas/entenda/parte-teste.json` como parte 1.

### A historinha em 3D (`conteudo/entenda/historia/parte-N.json`)

É o que a pessoa vê primeiro; o slide de cima, com as fontes, abre em **Saber mais**. Um passo da história para cada slide, na mesma ordem:

```jsonc
{ "parte": 1, "passos": [
  { "titulo": { "pt": "...", "en": "...", "de": "titulo" },
    "linhas": [ { "pt": "Uma frase curta por momento.", "en": "One short sentence per moment.", "de": "texto" } ],
    "fontes": ["cf-art30"] }
] }
```

Cada linha é um momento: um gesto anda uma linha. `de` diz de que campo do slide a frase saiu; a frase curta não pode dizer nada que o texto com fonte não diga. A cena está em `app/src/cena3d/cenas/parteN.ts` (câmera, pessoas e peças de cada momento; ajudas em `roteiro.ts`). Mudou uma frase ou uma pergunta? `node ferramentas/falas.mjs <arquivo.json>`, em `app/`, lista tudo o que o Ouvir fala, e `scripts/voz/gravar.py` grava o que mudou. Um passo com frase sem gravação é lido inteiro pela voz do navegador, até ser gravado.

## Publicar

Repositório **público** no GitHub ([lucastaonline/entendapolitica](https://github.com/lucastaonline/entendapolitica)): o código aberto ajuda a mostrar a imparcialidade, e repositório público tem minutos ilimitados no GitHub Actions para a atualização diária. Site na Vercel (projeto `entendapolitica`, pasta raiz `./`; como montar está no `vercel.json`: `npm ci` e `npm run site` em `app/`, saída em `app/site`): cada commit na `main` com `[publicar]` no título (inclusive os do workflow diário nos dias de publicar; veja "Como os dados são atualizados") é publicado sozinho. Commits com o e-mail noreply do GitHub (senão a Vercel bloqueia o deploy). O workflow junta as mudanças com a `main` antes de enviar (`git pull --rebase`), então dá para publicar uma correção enquanto ele roda. **Nada é publicado sem o dono pedir.**

**Se a montagem falhar, o site no ar continua como está.** O `npm run site` para com erro ("NÃO PUBLICAR") quando falta uma página, um arquivo que ela pede ou um dado essencial, e a Vercel só troca o site quando a montagem termina bem. Para voltar a uma versão anterior: na Vercel, Deployments > a versão boa > Instant Rollback. Antes de publicar uma mudança nas telas: `npm run site`, `npm run serve-site` e `python testes/publicacao.py`.

Os arquivos de `/assets/` e os `.mp3` têm um código no nome e ficam guardados no navegador por 1 ano; os dados e as listas das vozes são conferidos a cada visita.

Antes de publicar algo novo: nenhum segredo no código (chaves ficam nos segredos do GitHub, como `OPENAI_API_KEY`) e nenhum dado pessoal desnecessário (o `montar.py` tira números de CPF que aparecem em textos oficiais, com `comum.sem_documentos`).
