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
export const IconePalacio = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}><path d="M4 34h40M9 34V18h30v16M17 34V22M24 34V22M31 34V22" /><path d="M6 18h36L24 6z" fill="currentColor" fillOpacity={0.25} /></Svg>
)
export const IconeAssembleia = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}><path d="M5 31a19 19 0 0 1 38 0h-9a10 10 0 0 0-20 0z" fill="currentColor" fillOpacity={0.25} /><path d="M24 12v9M12 17l6 6M36 17l-6 6" /></Svg>
)
export const IconeBrasilia = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}><path d="M3 34h42M21 34V8h6v26" /><path d="M5 34a7 7 0 0 1 14 0zM29 27h16a8 8 0 0 1-16 0z" fill="currentColor" fillOpacity={0.25} /></Svg>
)
export const IconeCidades = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}><path d="M4 34h40" /><path d="M7 34V20l8-6 8 6v14zM23 34V8h16v26z" fill="currentColor" fillOpacity={0.25} /><path d="M29 15h4M29 22h4M15 34v-7" /></Svg>
)
