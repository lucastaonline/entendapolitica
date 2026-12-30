import { useState } from 'react'
import { Check, QrCode, RotateCcw } from 'lucide-react'
import { cn } from 'cn'
import { t } from '@/lib/idioma'
import type { De } from '../conteudo'
import { Texto } from '../Texto'
import { amarelo, claro } from './botoes'

export default function ConfiraBoletim({ s }: { s: De<'confira-boletim'> }) {
  const [achou, setAchou] = useState(false)
  const [errou, setErrou] = useState<number[]>([])
  const [qr, setQr] = useState(false)
  const soma = (k: 'papel' | 'site') => s.linhas.reduce((a, l) => a + Number(l[k]), 0)
  const sc = s.secao ?? {}
  const linha = 'flex w-full items-baseline justify-between gap-3 py-2 text-left leading-tight'
  const toca = (i: number) => {
    if (Number(s.linhas[i].papel) !== Number(s.linhas[i].site)) setAchou(true)
    else setErrou((e) => (e.includes(i) ? [...e.filter((x) => x !== i), i] : [...e, i]))
  }
  return (
    <>
      {s.aviso && <p className="mb-5 w-fit rounded-lg bg-palco-2 px-3.5 py-2 font-bold"><Texto de={s.aviso} /></p>}
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] md:gap-10">
        <section aria-labelledby="cb-papel">
          <h3 id="cb-papel" className="mb-3 text-lg leading-tight font-extrabold">{t('Boletim pregado na seção (papel)', 'Report posted at the polling station (paper)')}</h3>
          <div className="bg-[#fdfdfb] px-5 pt-5 pb-7 font-mono text-[0.9375rem] text-[#1b2b47] [clip-path:polygon(0_0,100%_0,100%_calc(100%-10px),95%_100%,90%_calc(100%-10px),85%_100%,80%_calc(100%-10px),75%_100%,70%_calc(100%-10px),65%_100%,60%_calc(100%-10px),55%_100%,50%_calc(100%-10px),45%_100%,40%_calc(100%-10px),35%_100%,30%_calc(100%-10px),25%_100%,20%_calc(100%-10px),15%_100%,10%_calc(100%-10px),5%_100%,0_calc(100%-10px))]">
            <p className="text-center leading-snug"><b className="text-lg">{t('BOLETIM DE URNA', 'VOTING MACHINE REPORT')}</b><br />{t('EXEMPLO', 'EXAMPLE')} · <Texto de={sc.municipio} /><br />{t('Zona ', 'Zone ')}{sc.zona} · {t('Seção ', 'Station ')}{sc.secao}<br /><Texto de={sc.local} /></p>
            <dl className="mt-3 divide-y divide-dashed divide-[#1b2b47]/35 border-y border-dashed border-[#1b2b47]/35">
              {s.linhas.map((l, i) => <div key={i} className={cn(linha, achou && Number(l.papel) !== Number(l.site) && 'bg-[#fbd564]')}><dt><Texto de={l.nome} /></dt><dd className="font-bold tabular-nums">{l.papel}</dd></div>)}
              <div className={cn(linha, 'font-bold')}><dt>{t('Total de votos', 'Total votes')}</dt><dd className="tabular-nums">{soma('papel')}</dd></div>
            </dl>
            <p className="mt-2">{t('Eleitores aptos: ', 'Eligible voters: ')}{s.aptos}<br />{t('Votaram: ', 'Voted: ')}{soma('papel')}</p>
            <div className="mt-3 flex items-end gap-4"><QrCode aria-hidden="true" className="size-16 shrink-0" strokeWidth={1.4} /><p className="flex-1 border-t border-[#1b2b47]/50 pt-1 font-sans text-sm leading-tight">{t('Assinaturas dos mesários e dos fiscais', 'Signatures of the poll workers and party monitors')}</p></div>
          </div>
        </section>
        <section aria-labelledby="cb-site">
          <h3 id="cb-site" className="mb-3 text-lg leading-tight font-extrabold">{t('Resultado publicado na internet (exemplo)', 'Result published online (example)')}</h3>
          <div className="overflow-hidden rounded-xl bg-palco-2">
            <div aria-hidden="true" className="flex gap-1.5 bg-black/25 px-3 py-2.5"><i className="size-2.5 rounded-full bg-white/50" /><i className="size-2.5 rounded-full bg-white/50" /><i className="size-2.5 rounded-full bg-white/50" /></div>
            <ul className="divide-y divide-white/15 px-2 pb-1">
              {s.linhas.map((l, i) => {
                const certa = achou && Number(l.papel) !== Number(l.site)
                return (
                  <li key={i}>
                    <button type="button" disabled={achou} onClick={() => toca(i)} className={cn(linha, 'min-h-12 items-center rounded-lg px-3 text-lg outline-none focus-visible:ring-3 focus-visible:ring-destaque', certa ? 'bg-destaque font-bold text-destaque-texto' : 'hover:not-disabled:bg-white/10')}>
                      <span><Texto de={l.nome} />{errou.includes(i) && <span className="ml-2 inline-flex items-center gap-1 text-sm text-palco-suave"><Check aria-hidden="true" className="size-4" />{t('igual', 'same')}</span>}</span><b className="tabular-nums">{l.site}</b>
                    </button>
                  </li>
                )
              })}
              <li className={cn(linha, 'px-3 text-lg font-bold')}><span>{t('Total de votos', 'Total votes')}</span><span className="tabular-nums">{soma('site')}</span></li>
            </ul>
          </div>
          <p role="status" className="mt-4 min-h-14 text-lg leading-snug">{achou ? <Texto de={s.acerto} /> : errou.length ? <Texto de={s.erro} /> : t('Toque na linha que está diferente do papel.', 'Tap the line that is different from the paper.')}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {s.qr && <button type="button" className={achou ? amarelo : claro} aria-expanded={qr} onClick={() => setQr(!qr)}><QrCode aria-hidden="true" />{t('Ler o QR Code (de mentirinha)', 'Read the QR Code (pretend)')}</button>}
            <button type="button" className={claro} onClick={() => { setAchou(false); setErrou([]); setQr(false) }}><RotateCcw aria-hidden="true" />{t('Recomeçar', 'Start over')}</button>
          </div>
          <div role="status">{qr && <div className="mt-4 rounded-xl bg-palco-2 p-4 leading-snug"><p><Texto de={s.qr} /></p><p className="mt-2 font-mono text-[0.9375rem]">{s.linhas.map((l, i) => <span key={i}>{i > 0 && ' · '}<Texto de={l.nome} />: {l.papel}</span>)}</p></div>}</div>
        </section>
      </div>
    </>
  )
}