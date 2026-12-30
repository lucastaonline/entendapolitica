type Gtag = (tipo: 'event', nome: string, dados: Record<string, string>) => void

/** Contagem de visitas. Desligada enquanto o site não carregar um contador (window.gtag): aí não faz nada. */
export function conta(nome: string, dados: Record<string, string> = {}) {
  try {
    ;(window as unknown as { gtag?: Gtag }).gtag?.('event', nome, dados)
  } catch {
    /* contar nunca pode atrapalhar a página */
  }
}
