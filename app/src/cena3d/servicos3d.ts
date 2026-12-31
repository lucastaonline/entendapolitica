import { Forma, T3, type Pessoa } from './pecas3d'

// Serviços públicos em blocos: carros, máquinas e prédios. Centro no (0, 0), frente para y; carros andam para x.
const { branco, areia, azul, marinho, vidro, tijolo, madeira, folha, ouro, cinza, grafite, agua, escuro, calcada, lilas } = T3
const rodas = (f: Forma, xs: number[], y: number, r = 3) => { for (const x of xs) for (const s of [-1, 1]) f.disco(x, s * y, r, r, 1.5, '#2f3743').disco(x, s * (y + 0.7), r, r * 0.45, 0.4, cinza); return f }

export const casa3d = (parede: string = areia, telha: string = tijolo) => new Forma().bloco(-11, -9, 0, 22, 18, 12, parede).telhado(-11, -9, 12, 22, 18, 8, telha).bloco(-3, 8.8, 0, 6, 0.7, 8, madeira).bloco(-9, 8.8, 4.5, 4, 0.7, 4, vidro).bloco(5, 8.8, 4.5, 4, 0.7, 4, vidro).bloco(10.8, -3, 4.5, 0.7, 5, 4, vidro)

// ---- União
/** Máquina que faz notas e moedas, com a esteira saindo para x. */
export const maquina = () => new Forma().bloco(-30, -14, 0, 32, 28, 24, marinho).bloco(-27, -11, 24, 26, 22, 3, azul).cil(-20, -4, 27, 3, 9, cinza).disco(-14, 14.4, 13, 7, 1.4, ouro).disco(-14, 15.2, 13, 4.4, 1, marinho).bloco(1.4, -8, 6, 1.4, 16, 9, escuro).bloco(0, -8, 0, 46, 16, 4.4, grafite).bloco(0, -7, 4.4, 46, 14, 1, cinza)
export const nota = () => new Forma().bloco(-5.5, -3.2, 0, 11, 6.4, 0.5, '#8fd0b4').bloco(-4.6, -2.4, 0.5, 9.2, 4.8, 0.15, '#dff3e8').cil(0, 0, 0.6, 1.6, 0.25, '#5fae8c', 1.6, 14)
export const navio = () => new Forma().bloco(-17, -5, 0, 30, 10, 5, cinza).frontao(12.6, -5, 0, 8, 10, 5, cinza).bloco(-16, -4.4, 5, 27, 8.8, 0.8, branco).bloco(-9, -3.4, 5.8, 13, 6.8, 5, cinza).bloco(-5, -2.8, 10.8, 7, 5.6, 4, branco).cil(-7, 0, 10.8, 1.5, 6, grafite).bloco(-1.6, -0.4, 14.8, 0.7, 0.7, 6, grafite).bloco(-8, 3.2, 7.4, 11, 0.5, 1.6, vidro)
export const aviao = (cor: string = branco) => new Forma().bloco(-14, -2.2, 0, 25, 4.4, 4.4, cor).bola(11, 0, 2.2, 2.4, cor).bloco(-4, -16, 1.4, 7, 32, 0.9, azul).bloco(-14, -5.6, 3, 4, 11.2, 0.7, azul).bloco(-14.4, -0.4, 4, 4.4, 0.8, 5, azul).bloco(7, -2.4, 2.6, 2.6, 4.8, 1.2, vidro)
export const caminhao = (cor: string = '#7d9a63') => rodas(new Forma().bloco(-18, -7, 4, 24, 14, 13, cor).bloco(7, -6.4, 4, 10, 12.8, 11, cor).bloco(16.6, -5, 9, 0.7, 10, 4.6, vidro).bloco(9.5, 6.2, 9, 5, 0.6, 4.6, vidro).bloco(-19, -7.4, 3, 37, 14.8, 1.6, grafite), [-12, -5, 11], 6.6)
export const globo = () => { const f = new Forma().bola(0, 0, 0, 12, agua); for (const [x, y, z, r] of [[6, 7, 5, 6], [3, 9, -4, 5], [-8, 5, 3, 5.6], [-4, -8, 6, 6], [9, -5, 0, 5.4], [-9, -4, -5, 5]] as const) f.bola(x * 0.82, y * 0.82, z * 0.82, r, folha); return f }
export const passaporte = () => new Forma().bloco(-4, -0.8, 0, 8, 1.6, 11, marinho).bloco(-3.6, -0.5, 0.4, 7.4, 1.1, 10.2, '#fbf7ea').disco(0, 0.9, 6.4, 2.2, 0.5, ouro).bloco(-2.4, 0.7, 2.2, 4.8, 0.4, 0.8, ouro)
export const balcao = (w = 34) => new Forma().bloco(-w / 2, -4, 0, w, 8, 9, azul).bloco(-w / 2 - 1.5, -5, 9, w + 3, 10, 1.4, branco)
export const mala = () => new Forma().bloco(-3.6, -2, 1, 7.2, 4, 9, tijolo).bloco(-1.6, -0.5, 10, 0.7, 0.7, 4, grafite).bloco(1, -0.5, 10, 0.7, 0.7, 4, grafite).bloco(-1.6, -0.5, 13.6, 3.3, 0.7, 0.7, grafite)
/** Cabelo branco e bengala, para quem já se aposentou. */
export const poeIdade = (p: Pessoa) => { p.children[0].add(new Forma().bola(0, -0.5, 12.6, 3.05, '#e3e7ee', 0.8).cil(4.6, 2.4, 0, 0.45, 8.4, madeira, 0.45, 8).bloco(3, 2, 8, 2, 0.8, 0.8, madeira).peca(false)); return p }
/** Boné ou quepe de quem trabalha de uniforme. */
export const poeQuepe = (p: Pessoa, cor: string) => { p.children[0].add(new Forma().cil(0, 0, 12.9, 3.1, 1.9, cor, 3.3, 16).cil(0.9, 0.9, 12.8, 3.3, 0.5, escuro, 3.3, 16).peca(false)); return p }

// ---- estado
export const viatura = () => rodas(new Forma().bloco(-13, -6, 3, 26, 12, 5.4, branco).bloco(-13.2, -6.2, 5, 26.4, 12.4, 1.6, marinho).bloco(-8, -5.4, 8.4, 14, 10.8, 5, vidro).bloco(-7, -5, 13.4, 12, 10, 0.9, branco).bloco(-2.4, -4, 14.3, 2.2, 8, 1.5, azul).bloco(12.8, -4.6, 5.4, 0.5, 2.4, 1.6, ouro).bloco(12.8, 2.2, 5.4, 0.5, 2.4, 1.6, ouro), [-8, 8], 5.8, 2.8)
export const bombeiros = () => rodas(new Forma().bloco(-22, -7.4, 4, 30, 14.8, 11, tijolo).bloco(9, -7, 4, 11, 14, 13, tijolo).bloco(19.7, -5.6, 9.6, 0.7, 11.2, 5.4, vidro).bloco(11.4, 6.8, 9.6, 6, 0.6, 5.4, vidro).bloco(-22.4, -7.8, 7.4, 42.6, 15.6, 1.5, branco).bloco(11.5, -4, 17, 2.4, 8, 1.6, azul).bloco(-18, 7.2, 10, 7, 0.6, 3.6, cinza).bloco(-8, 7.2, 10, 7, 0.6, 3.6, cinza).cil(-14, 0, 15, 4.4, 2, grafite), [-15, -7, 13], 7, 3.4)
/** Escada dos bombeiros, deitada para x a partir da base. */
export const escada = (n = 34) => { const f = new Forma().bloco(0, -3, 0, n, 0.9, 1.2, branco).bloco(0, 2.1, 0, n, 0.9, 1.2, branco); for (let x = 2; x < n; x += 3.6) f.bloco(x, -3, 0.2, 0.9, 6, 0.8, branco); return f }
export const ambulancia = () => rodas(new Forma().bloco(-16, -6.6, 3.4, 23, 13.2, 14, branco).bloco(7, -6.2, 3.4, 9, 12.4, 9.6, branco).bloco(12.6, -5, 8.6, 3.6, 10, 4, vidro).bloco(8.6, 6, 8.4, 4, 0.6, 4, vidro).bloco(-16.3, -6.9, 6.4, 32.6, 13.8, 1.5, azul).bloco(-7.4, 6.5, 9, 2.4, 0.6, 7, azul).bloco(-9.7, 6.5, 11.3, 7, 0.6, 2.4, azul).bloco(3, -4, 17.4, 2.4, 8, 1.5, azul), [-10, 10], 6.4)
export const cadeiraDeRodas = () => new Forma().disco(0, -4, 4.4, 4.4, 0.8, grafite).disco(0, 4, 4.4, 4.4, 0.8, grafite).bloco(-3.4, -3.4, 4, 7.4, 6.8, 1.2, azul).bloco(-4.2, -3.4, 4, 1.1, 6.8, 8, azul).disco(5.6, 2.4, 1.4, 1.4, 0.8, grafite).disco(5.6, -2.4, 1.4, 1.4, 0.8, grafite)
/** Presídio: muro alto, torre de vigia e portão de grades. */
export function presidio() {
  const f = new Forma().bloco(-34, -24, 0, 68, 48, 1, calcada).bloco(-24, -18, 1, 44, 20, 19, cinza).bloco(-25, -19, 20, 46, 22, 2, grafite)
  for (const x of [-20, -10, 0, 10]) { f.bloco(x, 1.8, 10, 6, 0.6, 5, escuro); for (const g of [1, 2.7, 4.4]) f.bloco(x + g, 2.1, 10, 0.6, 0.6, 5, cinza) }
  f.bloco(-34, 20, 1, 25, 4, 12, areia).bloco(9, 20, 1, 25, 4, 12, areia).bloco(30, -24, 1, 4, 44, 12, areia).bloco(-34, -24, 1, 4, 44, 12, areia).bloco(-11, 19.4, 1, 3, 5.2, 15, areia).bloco(8, 19.4, 1, 3, 5.2, 15, areia).bloco(-11, 19.4, 16, 22, 5.2, 2, areia)
  f.bloco(24, 12, 1, 12, 12, 24, areia).bloco(23, 11, 25, 14, 14, 8, vidro).telhado(23, 11, 33, 14, 14, 5, grafite)
  return f
}
export const grade = () => { const f = new Forma(); for (let x = -8; x <= 7.5; x += 2.6) f.bloco(x, 0, 1, 0.9, 0.9, 14, grafite); return f.bloco(-8, 0, 5, 16, 0.9, 0.9, grafite).bloco(-8, 0, 11, 16, 0.9, 0.9, grafite) }
export const quadroNegro = () => new Forma().bloco(-13, -1, 4, 26, 1.4, 15, madeira).bloco(-12, 0.3, 5, 24, 0.5, 13, '#3f6f5a').bloco(-9, 0.8, 14, 11, 0.2, 1, branco).bloco(-9, 0.8, 11, 15, 0.2, 1, branco).bloco(-9, 0.8, 8, 8, 0.2, 1, branco).bloco(-11, -1, 0, 1.4, 1.4, 5, madeira).bloco(9.6, -1, 0, 1.4, 1.4, 5, madeira)

// ---- cidade
export const caminhaoLixo = () => rodas(new Forma().bloco(-20, -7.4, 4, 26, 14.8, 15, folha).bloco(-22.4, -6.6, 5, 2.6, 13.2, 11, escuro).bloco(-20.3, -7.7, 9, 26.6, 15.4, 1.6, branco).bloco(7, -7, 4, 10, 14, 12, branco).bloco(16.7, -5.6, 9, 0.7, 11.2, 5, vidro).bloco(9.4, 6.8, 9, 5.4, 0.6, 5, vidro), [-13, -5, 11], 7)
export const saco = () => new Forma().bola(0, 0, 3, 3.4, '#4a5468', 0.9).cil(0, 0, 5.4, 1.1, 1.8, '#4a5468', 1.6, 10)
export const lixeira = (cor: string = lilas) => new Forma().cil(0, 0, 0, 2.8, 7.4, cor, 3.4, 16).cil(0, 0, 7.4, 3.7, 1, grafite, 3.7, 16)
export const vassoura = () => new Forma().cil(0, 0, 2, 0.5, 13, madeira, 0.5, 8).bloco(-2.6, -0.8, 0, 5.2, 1.6, 2.6, ouro)
export const buraco = () => new Forma().cil(0, 0, 0, 8, 0.25, '#8d97a8', 7.6, 11).cil(0, 0, 0.25, 6, 0.15, '#232c3d', 6, 9)
export const remendo = () => new Forma().cil(0, 0, 0, 8, 0.6, '#3e4a60', 7.6, 11)
export const cone = () => new Forma().bloco(-2.6, -2.6, 0, 5.2, 5.2, 0.8, tijolo).cil(0, 0, 0.8, 2, 3, tijolo, 1.4, 12).cil(0, 0, 3.8, 1.4, 1.8, branco, 1, 12).cil(0, 0, 5.6, 1, 2.4, tijolo, 0.4, 12)
export const ponto = () => new Forma().bloco(-9, -3.4, 0, 0.9, 0.9, 17, grafite).bloco(8.1, -3.4, 0, 0.9, 0.9, 17, grafite).bloco(-11, -5, 17, 22, 9, 1.2, azul).bloco(-7, -3, 3.4, 14, 3.4, 1, madeira).bloco(-6, -2.4, 0, 1, 2, 3.4, grafite).bloco(5, -2.4, 0, 1, 2, 3.4, grafite)
export const blocosDeBrincar = () => new Forma().bloco(-5, -3, 0, 5, 5, 5, tijolo).bloco(0.6, -3, 0, 5, 5, 5, azul).bloco(-2.2, -3, 5, 5, 5, 5, ouro)
export const capelo = () => new Forma().cil(0, 0, 0, 6, 5, marinho, 6.6, 20).bloco(-9, -9, 5, 18, 18, 1.4, marinho).bloco(5.6, 5.6, -1, 1, 1, 7, ouro).bola(6, 6, -1.6, 1.4, ouro)
