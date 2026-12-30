import { t } from '@/lib/idioma'

/** Aonde a busca leva além de pessoas e lugares: [endereço, nome, outras palavras por onde se procura]. */
export const partesDoSite = (): [string, string, string][] => [
  ['/', t('Início', 'Home'), 'comeco home'],
  ['/entenda.html', t('Entenda a política: o mapa 3D', 'Understand politics: the 3D map'), 'aprender aulas tres poderes mapa learn map branches'],
  ['/brasil.html', t('A política do Brasil', 'Brazil’s politics'), 'pais presidente governo congresso country president'],
  ['/estado.html', t('A política do meu estado', 'Politics in my state'), 'governador deputados estaduais assembleia governor state'],
  ['/cidade.html', t('A política da minha cidade', 'Politics in my city'), 'prefeito vereadores camara municipal mayor councilors city'],
  ['/brasil.html#executivo', t('Quem governa: presidente, vice e ministros', 'Who governs: President, Vice President and ministers'), 'executivo ministerios'],
  ['/brasil.html#senado', t('Senado Federal: os 81 senadores', 'Federal Senate: the 81 senators'), ''],
  ['/brasil.html#camara', t('Câmara dos Deputados: os 513 deputados', 'Chamber of Deputies: the 513 deputies'), ''],
  ['/brasil.html#judiciario', t('Supremo Tribunal Federal (STF)', 'Federal Supreme Court (STF)'), 'supremo justices court stf'],
  ['/votacoes.html', t('Votações do Congresso', 'Votes in Congress'), 'votos placar'],
  ['/brasil.html?mandato=2027', t('Quem assume em 2027', 'Who takes office in 2027'), 'eleitos 2026 eleicao posse elected election'],
  ['/entenda.html#parte-10', t('Como funciona a urna eletrônica', 'How the electronic voting machine works'), 'urna eleicao voto'],
  ['/imparcialidade.html', t('Como cuidamos da imparcialidade', 'How we stay impartial'), 'regras neutro imparcial'],
  ['/dados.html', t('De onde vêm os dados', 'Where the data comes from'), 'fontes dados sources'],
]
