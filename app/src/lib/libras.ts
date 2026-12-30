const LUGAR = 'https://vlibras.gov.br/app'
type Janela = { VLibras?: { Widget: new (lugar: string) => unknown } }
let vindo: Promise<void> | null = null

const botao = () => document.querySelector<HTMLElement>('[vw-access-button]')
const espera = (ms: number) => new Promise((f) => setTimeout(f, ms))

function carrega() {
  return new Promise<void>((ok, erro) => {
    const s = document.createElement('script')
    s.src = LUGAR + '/vlibras-plugin.js'
    s.onload = () => ok()
    s.onerror = () => {
      s.remove()
      erro(new Error('vlibras'))
    }
    document.body.append(s)
  }).then(async () => {
    const caixa = document.createElement('div')
    caixa.setAttribute('vw', '')
    caixa.className = 'enabled'
    caixa.innerHTML = '<div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>'
    document.body.append(caixa)
    const { VLibras } = window as unknown as Janela
    if (!VLibras) throw new Error('vlibras')
    new VLibras.Widget(LUGAR)
    // o tradutor se monta no evento "load" da página, que já passou
    dispatchEvent(new Event('load'))
    await espera(1200)
  })
}
/** O tradutor de Libras do governo federal. Só é baixado quando a pessoa pede. */
export async function abreLibras() {
  vindo ??= carrega()
  try {
    await vindo
  } catch (e) {
    vindo = null
    throw e
  }
  botao()?.click()
}
