import type { SVGProps } from 'react'

// Os prédios de Brasília em traço simples: é por eles que se escolhe a parte do governo no Layout 2.
const Svg = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 40" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p} />
)
export const IconePlanalto = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}><path d="M4 11h40M6 33h36M10 11c0 8 4 14 4 22M20 11c0 8 2 14 2 22M30 11c0 8-2 14-2 22M39 11c0 8-4 14-4 22" /></Svg>
)
export const IconeSenado = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}><path d="M4 32h40M9 27a15 15 0 0 1 30 0z" fill="currentColor" fillOpacity={0.25} /></Svg>
)
export const IconeCamara = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}><path d="M4 33h40" /><path d="M8 13h32a16 16 0 0 1-32 0z" fill="currentColor" fillOpacity={0.25} /></Svg>
)
export const IconeStf = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}><path d="M24 6v28M15 34h18M10 11h28" /><path d="M10 11 4 24h12zM38 11l-6 13h12z" fill="currentColor" fillOpacity={0.25} /></Svg>
)
export const IconeVoto = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}><path d="M8 20h32v15H8zM18 20V6h12v14" fill="currentColor" fillOpacity={0.25} /><path d="m21 12 2.4 2.4L28 10" /></Svg>
)
