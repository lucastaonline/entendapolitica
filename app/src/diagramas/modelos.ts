import { arvore, bola, C, caixa, cil, cone, d, domo, e, gente, lin, naEsq, noTampo, PELE, pilha, placa, pol, predio, t, telhado, type P3 } from './iso'
import { escola } from './modelosCidade'

const N = '#1c335a'
const B = '#ffffff'
const roda = (x: number, y: number, z: number, r: number) => naEsq(x, y, z, `<circle r="${r}" fill="#2f3743"/><circle r="${r * 0.5}" fill="#c3ccd8"/>`)
const linhas = (x: number, y: number, z: number, l: number[], passo = 4) => l.map((w, i) => t(x, y + i * passo, w, 1.4, z, '#9db0cc')).join('')
const giro = (qtd: number, r: number, f: (x: number, y: number, i: number) => string) =>
  Array.from({ length: qtd }, (_, i) => {
    const a = (2 * Math.PI * i) / qtd + 0.5
    return [20 + r * Math.cos(a), 20 + r * Math.sin(a), i] as const
  }).sort((a, b) => a[0] + a[1] - b[0] - b[1]).map(([x, y, i]) => f(x, y, i)).join('')
const cinco = [C.azul, C.tijolo, C.folha, C.lilas, C.areia]

/** O desenho de cada ministério mostra o assunto dele. Tudo do mesmo tamanho: nenhum vale mais que o outro. */
export const MINISTERIOS: Record<string, { nome: [pt: string, en: string]; desenho(): string }> = {
  'advocacia-geral-da-uniao': {
    nome: ['Advocacia-Geral', 'Attorney General'],
    desenho: () => placa(20, 17, 17, 2, (c) => `<path d="M-6 3v-9h12v9" fill="none" stroke="${c}" stroke-width="2.800"/>`, C.grafite) + caixa(6, 12, 0, 28, 13, 17, C.madeira) + e(6, 9, 28, 1.6, 25, C.madeira[2]) + d(12, 9, 13, 1.6, 34, '#6b4a2c') + e(18, 7.5, 4, 4.5, 25.2, C.ouro[0]),
  },
  'agricultura-e-pecuaria': {
    nome: ['Agricultura e Pecuária', 'Agriculture'],
    desenho: () => [2, 8, 30, 36].map((y) => t(2, y, 36, 3, 0, C.folha[1])).join('') + caixa(7, 13, 4, 11, 13, 17, C.vidro) + caixa(6, 12, 20, 13, 15, 2, C.tijolo) + caixa(18, 14, 5, 15, 11, 8, C.tijolo) + cil(28, 17, 13, 1, 7, C.grafite) + roda(13, 27, 7, 7.4) + roda(29, 26, 4.5, 4.6),
  },
  'casa-civil': {
    nome: ['Casa Civil', 'Chief of Staff'],
    desenho: () => lin([[8, 8, 0], [32, 32, 0]], C.azul[1], 2) + lin([[32, 8, 0], [8, 32, 0]], C.azul[1], 2) + caixa(4, 4, 0, 8, 8, 6, C.tijolo) + caixa(28, 4, 0, 8, 8, 6, C.folha) + caixa(4, 28, 0, 8, 8, 6, C.lilas) + caixa(13, 13, 0, 14, 14, 15, C.marinho) + caixa(28, 28, 0, 8, 8, 6, C.areia),
  },
  cidades: {
    nome: ['Cidades', 'Cities'],
    desenho: () => predio(4, 4, 11, 11, 27, C.azul) + predio(22, 5, 12, 11, 18, C.tijolo) + predio(5, 22, 11, 12, 15, C.areia, '#7badd2') + arvore(28, 28, 0, 0.9),
  },
  'ciencia-tecnologia-e-inovacao': {
    nome: ['Ciência e Tecnologia', 'Science and Technology'],
    desenho: () => `<g opacity=".95">${cone(20, 20, 0, 13, 17, C.vidro, 4.5)}${cil(20, 20, 17, 4.5, 9, C.vidro)}</g>` + cone(20, 20, 0.6, 12, 8.5, C.lilas, 8.4) + cil(20, 20, 25.5, 5.4, 1.6, C.branco) + bola(18, 22, 13, 1.5, '#e9e0ff') + bola(22, 19, 17, 1.1, '#e9e0ff') + bola(20, 20, 32, 1.8, C.lilas),
  },
  comunicacoes: {
    nome: ['Comunicações', 'Communications'],
    desenho: () => {
      const pe: P3[] = [[11, 11, 0], [29, 11, 0], [29, 29, 0], [11, 29, 0]]
      const topo: P3 = [20, 20, 30]
      const a = (k: number): P3[] => [...pe, pe[0]].map((p) => [p[0] + (20 - p[0]) * k, p[1] + (20 - p[1]) * k, 30 * k])
      return pe.map((p) => lin([p, topo], C.tijolo[1], 2.2)).join('') + [0.3, 0.55, 0.76].map((k) => lin(a(k), C.tijolo[2], 1.5)).join('') + bola(20, 20, 32, 2.6, C.ouro) +
        [7, 12].map((r) => `<path d="M${-r * 0.8} ${-12 - r * 0.6}A${r} ${r} 0 0 0 ${-r * 0.8} ${-12 + r * 0.6}M${r * 0.8} ${-12 - r * 0.6}A${r} ${r} 0 0 1 ${r * 0.8} ${-12 + r * 0.6}" fill="none" stroke="#5b86c4" stroke-width="2.2" stroke-linecap="round"/>`).join('')
    },
  },
  'controladoria-geral-da-uniao': {
    nome: ['Controladoria-Geral', 'Comptroller General'],
    desenho: () => caixa(5, 4, 0, 24, 30, 1.6, C.branco) + linhas(9, 8, 1.7, [16, 12, 16, 9, 14, 16]) + naEsq(24, 28, 17, '<path d="M6 7l8 9" stroke="#855d38" stroke-width="4.4" stroke-linecap="round"/><circle r="9.4" fill="#cfe6f7" fill-opacity=".75" stroke="#2c4a7a" stroke-width="3.2"/><path d="M-5-2a5.5 5.5 0 0 1 4-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  },
  cultura: {
    nome: ['Cultura', 'Culture'],
    desenho: () => caixa(3, 5, 0, 34, 28, 5, C.madeira) + caixa(3, 5, 5, 34, 3, 24, C.marinho) + naEsq(3, 8, 5, '<path d="M0-24h34v4c-3 3-6 3-8.500 0-3 3-6 3-8.500 0-3 3-6 3-8.500 0-3 3-6 3-8.500 0zM0-20h8c0 9-3 14-8 17zM34-20h-8c0 9 3 14 8 17z" fill="#cf6f4b"/>') + gente(15, 19, 5, C.lilas, PELE[2]) + gente(26, 21, 5, C.azul, PELE[1]),
  },
  defesa: {
    nome: ['Defesa', 'Defense'],
    desenho: () => caixa(9, 14, 0, 22, 12, 3, C.marinho) + placa(20, 17, 2, 5, (c) => `<path d="M0-32c5 3 9 4 14 4v11c0 9-6 14-14 17-8-3-14-8-14-17v-11c5 0 9-1 14-4z" fill="${c}"/>`, C.azul) + naEsq(20, 22.1, 2, '<path d="M0-25l2.600 5.500 6 .8-4.400 4.200 1.100 6L0-11.400l-5.300 2.900 1.100-6-4.400-4.200 6-.8z" fill="#fff"/>'),
  },
  'desenvolvimento-agrario-e-agricultura-familiar': {
    nome: ['Agricultura Familiar', 'Family Farming'],
    desenho: () => caixa(5, 5, 0, 15, 14, 9, C.branco) + e(10, 0, 4, 6, 19, C.madeira[1]) + d(9, 3, 5, 3.5, 20, C.azul[1]) + telhado(5, 5, 9, 15, 14, 8, C.tijolo, '#bccbe2') + [23, 30].map((y) => caixa(4, y, 0, 32, 5, 1.4, C.terra) + [8, 14, 20, 26, 32].map((x) => bola(x, y + 2.5, 3.4, 2.3, C.folha)).join('')).join('') + arvore(30, 12, 0, 0.9),
  },
  'desenvolvimento-e-assistencia-social-familia-e-combate-a-fome': {
    nome: ['Desenvolvimento Social', 'Social Development'],
    desenho: () => cil(20, 20, 0, 6, 1.6, C.branco) + cone(20, 20, 1.6, 6, 10, C.azul, 14) + cil(20, 20, 10.2, 12.4, 1.6, C.areia) + bola(15, 21, 13, 3.6, C.tijolo) + bola(22, 16, 13, 3.2, C.folha) + bola(24, 23, 12.6, 3, C.madeira) + [-6, 1, 8].map((x) => `<path d="M${x} -1c-3-3 3-5 0-9" stroke="#9aa6b6" stroke-width="1.8" fill="none" stroke-linecap="round"/>`).join(''),
  },
  'desenvolvimento-industria-comercio-e-servicos': {
    nome: ['Indústria e Comércio', 'Industry and Trade'],
    desenho: () => cil(9, 9, 0, 3, 28, C.cinza) + cil(18, 9, 0, 3, 23, C.cinza) + bola(9, 9, 32, 3.4, C.branco) + bola(12, 7, 36, 2.6, C.branco) + caixa(4, 14, 0, 32, 19, 11, C.tijolo) + [0, 1, 2].map((i) => { const x = 4 + i * 10.7; return pol([[x, 14, 11], [x + 10.7, 14, 11], [x + 10.7, 14, 17]], C.vidro[1]) + pol([[x, 14, 11], [x, 33, 11], [x + 10.7, 33, 17], [x + 10.7, 14, 17]], C.branco[1]) + pol([[x, 33, 11], [x + 10.7, 33, 11], [x + 10.7, 33, 17]], C.tijolo[1]) + d(14, 11, 19, 6, x + 10.7, C.vidro[2]) }).join('') + e(8, 0, 7, 8, 33.1, N) + e(20, 4, 4, 3.4, 33.1, '#fff6d6') + e(27, 4, 4, 3.4, 33.1, '#fff6d6'),
  },
  'direitos-humanos-e-da-cidadania': {
    nome: ['Direitos Humanos', 'Human Rights'],
    desenho: () => cil(20, 20, 0, 16, 1.6, C.branco) + giro(5, 11, (x, y, i) => gente(x, y, 1.6, cinco[i], PELE[i], i === 3 ? 0.72 : 1)),
  },
  educacao: {
    nome: ['Educação', 'Education'],
    desenho: escola,
  },
  'empreendedorismo-da-microempresa-e-da-empresa-de-pequeno-porte': {
    nome: ['Pequenos Negócios', 'Small Businesses'],
    desenho: () => caixa(7, 7, 0, 26, 18, 19, C.branco) + e(10, 0, 7, 11, 25.1, C.madeira[1]) + e(19.5, 3, 11, 8, 25.1, C.vidro[1]) + [0, 1, 2, 3, 4, 5].map((i) => pol([[6 + i * 4.67, 25, 17], [6 + (i + 1) * 4.67, 25, 17], [6 + (i + 1) * 4.67, 32, 12], [6 + i * 4.67, 32, 12]], i % 2 ? B : '#cf6f4b') + e(6 + i * 4.67, 10, 4.67, 2, 32, i % 2 ? '#dfe6f1' : '#a95335')).join('') + caixa(26, 31, 0, 8, 5, 4, C.madeira) + bola(28, 33.5, 5, 1.7, C.tijolo) + bola(32, 33.5, 5, 1.7, C.folha),
  },
  esporte: {
    nome: ['Esporte', 'Sports'],
    desenho: () => t(1, 1, 38, 38, 0.1, C.folha[0]) + t(1, 19.300, 38, 1.4, 0.2, B) + lin([[6, 8, 0], [6, 8, 15], [30, 8, 15], [30, 8, 0]], B, 2.4) + [10, 14, 18, 22, 26].map((x) => lin([[x, 8, 0], [x, 8, 15]], '#dfeee0', 0.7)).join('') + [4, 8, 12].map((z) => lin([[6, 8, z], [30, 8, z]], '#dfeee0', 0.7)).join('') + bola(25, 29, 7, 7, C.branco) + `<path d="M-3.500 16.500l3.500-2.500 3.500 2.500-1.300 4h-4.400z" fill="#1c335a"/><path d="M-9 17l2.500 1M7 14l1-2.500M4 23l1.500 2M-4 24l-1.500 1.500" stroke="#1c335a" stroke-width="1.600"/>`,
  },
  fazenda: {
    nome: ['Fazenda', 'Finance'],
    desenho: () => pilha(13, 12, 11, 7) + pilha(29, 13, 7, 7) + pilha(13, 29, 5, 7) + pilha(29, 30, 2, 7),
  },
  'gabinete-de-seguranca-institucional': {
    nome: ['Segurança Institucional', 'Institutional Security'],
    desenho: () => placa(20, 17, 17, 4, (c) => `<path d="M-7 1v-6a7 7 0 0 1 14 0v6" fill="none" stroke="${c}" stroke-width="3.600"/>`, C.cinza) + caixa(7, 13, 0, 26, 13, 18, C.marinho) + naEsq(20, 26.1, 10, '<circle r="3.200" fill="#fff"/><path d="M-1.400 0h2.800l1 7h-4.800z" fill="#fff"/>'),
  },
  'gestao-e-da-inovacao-em-servicos-publicos': {
    nome: ['Gestão', 'Public Management'],
    desenho: () => caixa(15, 15, 0, 10, 8, 1.4, C.cinza) + caixa(18, 17, 1.4, 4, 3, 5, C.cinza) + caixa(4, 16, 6, 32, 3, 21, C.grafite) + e(6, 8, 28, 17, 19.1, C.branco[0]) + e(6, 22, 28, 3, 19.1, C.azul[1]) + [9, 13.6, 18.2].map((z) => e(9, z, 2.4, 2.4, 19.2, C.folha[1]) + e(14, z + 0.5, 15, 1.4, 19.2, '#9db0cc')).join('') + caixa(7, 27, 0, 22, 8, 1.6, C.branco) + [0, 1, 2].map((i) => t(8.5, 28.4 + i * 2.2, 19, 1.2, 1.7, '#bccbe2')).join('') + domo(33, 31, 0, 2, 2.4, C.branco),
  },
  'igualdade-racial': {
    nome: ['Igualdade Racial', 'Racial Equality'],
    desenho: () => caixa(3, 13, 0, 34, 14, 5, C.branco) + [8, 16, 24, 32].map((x, i) => gente(x, 20, 5, [C.azul, C.tijolo, C.lilas, C.folha][i], PELE[[2, 4, 0, 3][i]], 1.15)).join('') + e(15, 0.9, 10, 1.1, 27.1, N) + e(15, 3, 10, 1.1, 27.1, N),
  },
  'integracao-e-do-desenvolvimento-regional': {
    nome: ['Integração Regional', 'Regional Development'],
    desenho: () => t(13, 0, 14, 40, 0.1, C.agua[0]) + [6, 17, 30].map((y, i) => lin([[15 + i, y, 0.2], [18 + i, y + 2, 0.2], [21 + i, y, 0.2]], B, 1.2)).join('') + arvore(7, 7, 0, 0.8) + caixa(9, 15, 0, 4, 10, 10, C.cinza) + caixa(27, 15, 0, 4, 10, 10, C.cinza) + caixa(0, 14, 10, 40, 12, 2.6, C.branco) + t(1, 19.300, 38, 1.4, 12.7, C.cinza[1]) + [2, 11, 20, 29, 38].map((x) => lin([[x, 26, 12.6], [x, 26, 16]], C.cinza[2], 1)).join('') + lin([[2, 26, 16], [38, 26, 16]], C.cinza[2], 1.2) + arvore(35, 34, 0, 0.7),
  },
  'justica-e-seguranca-publica': {
    nome: ['Justiça e Segurança', 'Justice and Public Security'],
    desenho: () => cil(20, 20, 0, 9, 2.4, C.marinho) + cil(20, 20, 2.4, 1.5, 27, C.ouro) + bola(20, 20, 31, 2.2, C.ouro) + lin([[6, 20, 26], [34, 20, 26]], C.ouro[1], 2.6) + [7, 33].map((x) => lin([[x - 5, 20, 12], [x, 20, 26], [x + 5, 20, 12]], C.cinza[2], 0.9) + cone(x, 20, 8.4, 2.5, 3.6, C.ouro, 6)).join(''),
  },
  'meio-ambiente-e-mudanca-do-clima': {
    nome: ['Meio Ambiente', 'Environment'],
    desenho: () => t(1, 1, 38, 38, 0.1, C.folha[0]) + pol([[22, 1, 0.2], [32, 1, 0.2], [30, 14, 0.2], [36, 25, 0.2], [31, 39, 0.2], [20, 39, 0.2], [26, 25, 0.2], [20, 14, 0.2]], C.agua[0]) + arvore(9, 8, 0, 1.35) + arvore(17, 22, 0, 1.05) + arvore(7, 27, 0, 1.25) + arvore(37, 12, 0, 0.8),
  },
  'minas-e-energia': {
    nome: ['Minas e Energia', 'Mines and Energy'],
    desenho: () => caixa(4, 5, 0, 10, 9, 7, C.grafite) + caixa(25, 4, 0, 11, 10, 5, C.terra) + caixa(28, 6, 5, 5, 5, 4, C.ouro) + placa(20, 19, 0, 4.500, (c) => `<path d="M4-36L-11-15h9L-5 1 11-22H2z" fill="${c}"/>`, C.ouro) + caixa(6, 29, 0, 7, 7, 5, C.terra) + caixa(29, 28, 0, 8, 8, 4, C.grafite),
  },
  mulheres: {
    nome: ['Mulheres', 'Women'],
    desenho: () => caixa(11, 14, 0, 18, 12, 3, C.branco) + placa(20, 18, 2, 4, (c) => `<g fill="none" stroke="${c}" stroke-width="4.600"><circle cy="-23.500" r="8"/><path d="M0-15.500V0M-6.500-7.500h13"/></g>`, C.lilas),
  },
  'pesca-e-aquicultura': {
    nome: ['Pesca', 'Fisheries'],
    desenho: () => t(1, 1, 38, 38, 0.1, C.agua[0]) + [[4, 6], [26, 5], [5, 33]].map(([x, y]) => lin([[x, y, 0.2], [x + 3, y + 1.5, 0.2], [x + 6, y, 0.2], [x + 9, y + 1.500, 0.2]], B, 1.3)).join('') + placa(20, 12, 0.5, 9, (c) => `<path d="M-17-8h34l-5 8h-24z" fill="${c}"/>`, C.tijolo) + caixa(7, 13, 8.5, 9, 7, 7, C.branco) + e(9, 11, 4.500, 2.600, 20.1, C.azul[1]) + lin([[22, 17, 8.500], [22, 17, 30]], C.madeira[2], 1.8) + pol([[23, 17, 29], [23, 17, 12], [35, 17, 12]], B) + naEsq(25, 32, 3.500, '<path d="M-7 0c3-5 9-5 12 0-3 5-9 5-12 0zM4 0l5-3.500v7z" fill="#e9b832"/><circle cx="-4" cy="-.8" r=".8" fill="#1c335a"/>'),
  },
  'planejamento-e-orcamento': {
    nome: ['Planejamento e Orçamento', 'Planning and Budget'],
    desenho: () => caixa(7, 3, 0, 26, 34, 5, C.marinho) + t(10, 6, 20, 8, 5.1, '#cdeac9') + t(23, 8, 1.600, 4, 5.200, N) + t(26, 8, 1.600, 4, 5.200, N) + [0, 1, 2, 3].flatMap((l) => [0, 1, 2].map((c) => caixa(10 + c * 7.200, 17 + l * 4.800, 5, 5.200, 3.400, 1.400, c === 2 ? C.ouro : C.branco))).join(''),
  },
  'portos-e-aeroportos': {
    nome: ['Portos e Aeroportos', 'Ports and Airports'],
    desenho: () => t(0, 11, 40, 18, 0.1, C.grafite[0]) + [2, 12, 22, 32].map((x) => t(x, 19.200, 6, 1.600, 0.200, B)).join('') + [7, 7.8, 8.6, 9.4].map((z, i) => noTampo(20, 20, z, `<path d="M17 0c0 2-2 3-5 3H4l-8 15h-5l4-15h-7l-3 5h-3l1.500-8-1.500-8h3l3 5h7l-4-15h5l8 15h8c3 0 5 1 5 3z" fill="${i === 3 ? '#ffffff' : '#9db6dc'}"/>`)).join('') + noTampo(20, 20, 9.5, '<path d="M11-1.500h2.500v3H11z" fill="#3c659f"/><path d="M-6 0h14" stroke="#7ea6de" stroke-width="1.400" stroke-dasharray="1.500 1.500"/>'),
  },
  'povos-indigenas': {
    nome: ['Povos Indígenas', 'Indigenous Peoples'],
    desenho: () => arvore(7, 8, 0, 1.05) + domo(20, 21, 0, 15, 22, C.areia) + `<path d="M-14 12C-12 2-7-1 0-1.500M-9 25C-10 12-5 2 0-1.500M3 30C2 18 1 6 0-1.500M12 26C11 14 6 3 0-1.500" transform="translate(-.9 .3)" stroke="#cfb87f" stroke-width="1.300" fill="none"/><path d="M-5.500 29v-6.500a4 4 0 0 1 8-.4v7.900a19 11 0 0 1-8-1z" fill="#775235"/>` + arvore(36, 13, 0, 0.75),
  },
  'previdencia-social': {
    nome: ['Previdência Social', 'Social Security'],
    desenho: () => caixa(4, 8, 5, 22, 9, 2, C.madeira) + caixa(4, 7, 7, 22, 2, 8, C.madeira) + caixa(5, 9, 0, 2, 7, 5, C.grafite) + caixa(23, 9, 0, 2, 7, 5, C.grafite) + gente(11, 12.500, 7, C.azul, PELE[1], 1.1) + gente(20, 12.500, 7, C.lilas, PELE[2], 1.1) + pilha(12, 30, 4, 5.500) + pilha(28, 29, 7, 5.500),
  },
  'relacoes-exteriores': {
    nome: ['Relações Exteriores', 'Foreign Affairs'],
    desenho: () => cil(20, 20, 0, 9, 2.400, C.madeira) + cil(20, 20, 2.400, 2, 4, C.madeira) + bola(20, 20, 20, 13.500, C.azul) + '<path d="M-9-7c3-4 8-5 10-3s-2 3-3 6-4 4-6 3-3-3-1-6zM3 1c3-2 8-2 9 1s-3 8-6 9-3-3-4-5-2-3 1-5zM4-12c3 0 5 2 5 3s-3 1-4 0-2-3-1-3z" fill="#8cc98a"/>' + '<path d="M-12.500-10a17.500 17.500 0 0 0 23 23" transform="translate(-1 1)" fill="none" stroke="#e9b832" stroke-width="2"/>',
  },
  saude: {
    nome: ['Saúde', 'Health'],
    desenho: () => predio(5, 4, 30, 12, 24, C.branco, '#a4cdea') + caixa(5, 16, 0, 30, 14, 12, C.branco) + naEsq(20, 30, 6.600, '<path d="M-1.700-4.500h3.400v2.800h2.800v3.400H1.700v2.800h-3.400V1.700h-2.800v-3.400h2.800z" fill="#3c659f"/>') + [18.500, 24].map((y) => d(y, 4, 3.200, 4, 35, C.vidro[2])).join('') + naEsq(20, 16, 18.500, '<rect x="-6" y="-5" width="12" height="10" fill="#3c659f"/><path d="M-1.300-3.500h2.600v2.200h2.200v2.600H1.300v2.200h-2.600V1.300h-2.200v-2.600h2.200z" fill="#fff"/>') + e(8, 0, 5, 7, 30.1, N) + e(28, 4, 4, 3.600, 30.1, C.vidro[1]),
  },
  'secretaria-de-comunicacao-social': {
    nome: ['Comunicação Social', 'Social Communication'],
    desenho: () => '<ellipse cx="0" cy="21" rx="15" ry="7" fill="#7897c6" fill-opacity=".5"/><g transform="translate(-3 2) rotate(-16)"><path d="M-11 5l3 14h7l-3-14z" fill="#424c5b"/><path d="M-13-5L13-17V17L-13 6z" fill="#cf6f4b"/><path d="M-13-5L13-17V-3L-13 0z" fill="#e9906c"/><path d="M-20-4.500h7V5.500h-7a2.500 5 0 0 1 0-10z" fill="#dde6f3"/><ellipse cx="13" rx="5.500" ry="17" fill="#f3f7fd"/><ellipse cx="13.500" rx="3.600" ry="12.500" fill="#a95335"/><path d="M23-8l6-4M25 0h7M23 8l6 4" stroke="#5b86c4" stroke-width="2.600" stroke-linecap="round"/></g>',
  },
  'secretaria-de-relacoes-institucionais': {
    nome: ['Relações Institucionais', 'Institutional Relations'],
    desenho: () => placa(12, 12, 14, 4, (c) => `<path d="M-9-18h20a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H-1l-6 6v-6h-2a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3z" fill="${c}"/>`, C.azul) + naEsq(12, 16.1, 14, '<path d="M-7-12.500h16M-7-8.500h10" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>') + placa(26, 25, 5, 4, (c) => `<path d="M-13-16h20a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3v6l-6-6h-14a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z" fill="${c}"/>`, C.areia) + naEsq(26, 29.1, 5, '<path d="M-11-11.500h16M-5-7.500h10" stroke="#1c335a" stroke-width="1.800" stroke-linecap="round"/>'),
  },
  'secretaria-geral': {
    nome: ['Secretaria-Geral', 'General Secretariat'],
    desenho: () => { const g = giro(6, 14, (x, y, i) => (x + y < 40 ? '' : '\u0001') + gente(x, y, 0, [...cinco, C.azul][i], PELE[i % 5])).split('\u0001'); return g[0] + cil(20, 20, 0, 3, 5, C.madeira) + cil(20, 20, 5, 10, 1.800, C.branco) + t(17, 17, 6, 6, 6.900, '#9db0cc') + g.slice(1).join('') },
  },
  'trabalho-e-emprego': {
    nome: ['Trabalho e Emprego', 'Labor and Employment'],
    desenho: () => cil(20, 20, 3, 17, 1.800, C.ouro) + domo(20, 20, 4.800, 13, 18, C.ouro) + '<path d="M-5 1.500C-4-3 4-3 5 1.500l3 21c-4 2.500-12 2.500-16 0z" transform="translate(0 -1.500)" fill="#fbd564" stroke="#c08f16" stroke-width="1"/>',
  },
  transportes: {
    nome: ['Transportes', 'Transport'],
    desenho: () => t(0, 9, 40, 24, 0.1, C.grafite[0]) + [2, 12, 22, 32].map((x) => t(x, 30, 6, 1.400, 0.200, B)).join('') + caixa(3, 12, 4, 22, 13, 17, C.branco) + e(3, 10, 22, 3, 25.1, C.azul[1]) + caixa(26, 12, 4, 10, 13, 12, C.tijolo) + d(14, 9, 9, 5.500, 36, C.vidro[0]) + e(29, 9.500, 5, 4.500, 25.1, C.vidro[1]) + [8, 14, 31].map((x) => roda(x, 25.300, 4, 3.900)).join(''),
  },
  turismo: {
    nome: ['Turismo', 'Tourism'],
    desenho: () => t(1, 1, 38, 38, 0.1, C.areia[0]) + pol([[1, 1, 0.200], [39, 1, 0.200], [39, 9, 0.200], [30, 12, 0.200], [20, 9, 0.200], [10, 12, 0.200], [1, 9, 0.200]], C.agua[0]) + lin([[1, 9, 0.300], [10, 12, 0.300], [20, 9, 0.300], [30, 12, 0.300], [39, 9, 0.300]], B, 1.600) + lin([[18, 22, 0], [18, 22, 24]], C.madeira[2], 1.800) + cone(18, 22, 19, 14, 9, C.tijolo) + pol([[18, 22, 28], [26, 35.500, 18], [16, 37, 18]], '#fff') + caixa(27, 28, 0, 9, 6, 8, C.azul) + lin([[29.500, 31, 8], [29.500, 31, 11], [33.500, 31, 11], [33.500, 31, 8]], N, 1.300) + bola(8, 33, 3, 3, C.branco),
  },
}

/** Palácio do Planalto, onde trabalha o presidente. */
export const planalto = () => {
  let s = caixa(0, 0, -5, 92, 52, 5, C.laje) + t(6, 40, 80, 9, 0.1, C.agua[0]) + caixa(8, 6, 0, 76, 30, 3, C.branco) + caixa(14, 10, 3, 64, 20, 19, C.vidro)
  for (let i = 1; i < 12; i++) s += e(14 + i * 5.33, 3, 0.7, 19, 30, '#5b86c4')
  for (let i = 1; i < 4; i++) s += d(10 + i * 5, 3, 0.7, 19, 78, '#3c659f')
  s += caixa(6, 4, 22, 80, 34, 2.6, C.branco)
  const col = (x: number) => naEsq(x, 37, 3, '<path d="M-1 0C-1-8 5-14 5-19h2C7-12 1-7 1 0z" fill="#fff" stroke="#bccbe2" stroke-width=".6"/>')
  for (const x of [10, 22, 34, 58, 70]) s += col(x)
  s += pol([[40, 36, 3], [52, 36, 3], [56, 50, 0], [40, 50, 0]], B) + pol([[40, 36, 3], [40, 50, 0], [40, 36, 0]], '#dfe6f1')
  return s
}
/** Quem vota: gente de todo tipo em volta de uma urna. */
export const eleitores = () => {
  let s = caixa(0, 0, -5, 52, 52, 5, C.laje)
  const l: [number, number, number][] = []
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (!(i >= 3 && j >= 3)) l.push([6 + i * 10 + (j % 2) * 2, 6 + j * 10 + (i % 2) * 2, i * 5 + j])
  l.sort((a, b) => a[0] + a[1] - b[0] - b[1])
  const urna = caixa(35, 35, 0, 14, 12, 11, C.branco) + pol([[36.5, 47, 11], [47.5, 47, 11], [47.5, 38, 14], [36.5, 38, 14]], '#dfe6f1') + e(37, 3, 6.5, 6, 47.1, C.azul[0]) + [0, 1, 2].map((i) => e(45, 3 + i * 2.2, 2.6, 1.4, 47.1, C.grafite[0])).join('')
  for (const [x, y, k] of l) s += gente(x, y, 0, [C.azul, C.tijolo, C.folha, C.lilas, C.areia, C.marinho][(k * 5) % 6], PELE[(k * 3) % 5], k % 7 === 3 ? 0.72 : 1)
  return s + urna
}
