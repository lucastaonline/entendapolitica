import { useEffect, useState } from 'react'

type Entrada = { pronto?: unknown; erro?: Error; promessa: Promise<unknown> }
const cache = new Map<string, Entrada>()

/** Lê um JSON de /dados uma vez só; as próximas leituras vêm da memória. */
export function carrega<T>(caminho: string): Promise<T> {
  let e = cache.get(caminho)
  if (!e) {
    const nova: Entrada = {
      promessa: fetch('/dados/' + caminho).then(async (r) => {
        if (!r.ok) throw new Error(String(r.status))
        return (nova.pronto = await r.json())
      }),
    }
    nova.promessa.catch((x: Error) => {
      nova.erro = x
      // uma falha de rede não pode ficar guardada: a próxima tentativa busca de novo
      if (x.message !== '404') cache.delete(caminho)
    })
    cache.set(caminho, nova)
    e = nova
  }
  return e.promessa as Promise<T>
}

export type Estado<T> = { dado?: T; erro?: Error }
export function useDados<T>(caminho: string | null | undefined): Estado<T> {
  const [, avisa] = useState(0)
  const [falha, setFalha] = useState<{ caminho: string; erro: Error }>()
  useEffect(() => {
    if (!caminho || cache.get(caminho)?.pronto) return
    let vivo = true
    carrega(caminho).then(
      () => vivo && avisa((n) => n + 1),
      (erro: Error) => vivo && setFalha({ caminho, erro }),
    )
    return () => void (vivo = false)
  }, [caminho])
  if (!caminho) return {}
  const e = cache.get(caminho)
  if (e?.pronto) return { dado: e.pronto as T }
  return falha?.caminho === caminho ? { erro: falha.erro } : {}
}
