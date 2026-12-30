import { useMemo } from 'react'
import { cn } from 'cn'
import {
  Ban, Banknote, BatteryFull, Bell, BookOpen, BookText, Box, BriefcaseBusiness, Building2, Bus, Cake, Calculator, CalendarDays, Camera, ChartColumn, CircleCheck, CircleDot, CircleHelp,
  Clock, ClipboardList, Code, Coins, Compass, Construction, DoorOpen, Ear, Eye, FastForward, FileCheck, FilePen, FileText, FingerprintPattern, Flag, FlaskConical, Folder, FolderOpen, Gamepad2, Gavel, Gift, Globe, GraduationCap,
  Hand, HandHelping, Handshake, Hourglass, House, IdCard, KeyRound, Landmark, Laptop, Layers, Lightbulb, Link2, Lock, Map as MapaIcone, MapPin, Medal, Megaphone, MessageCircle, Mic, Minus, Newspaper, NotebookText, OctagonX,
  Package, PartyPopper, Pause, PenLine, Pencil, PiggyBank, Printer, Puzzle, QrCode, Radio, ReceiptText, RefreshCw, Repeat, Rocket, SatelliteDish, Save, Scale, School, Scissors, ScrollText, Search, SearchCheck, Shield, ShieldCheck, Shirt, Shuffle,
  Siren, Smartphone, Square, Stamp, Star, Stethoscope, Tag, Target, ThumbsUp, Trash2, Trees, TriangleAlert, Trophy, Upload, UserRound, Users, UsersRound, Utensils, VolumeX, Vote, WifiOff, Wrench, X, Zap, type LucideIcon,
} from 'lucide-react'
import { C, caixa, laje, type Cor } from '../iso'
import { congresso, tribunal } from '../modelosPoderes'
import { escola, lixo, onibus, policia, posto, praca, rua } from '../modelosCidade'
import { Iso } from '../pecas'

/** Os desenhos do conteúdo vêm marcados com um símbolo; aqui cada símbolo vira um bloco com um ícone de traço. */
const ICONES: Record<string, LucideIcon> = {
  '🤝': Handshake, '🚌': Bus, '🙋': Hand, '📋': ClipboardList, '🎖️': Medal, '🍎': Utensils, '🩺': Stethoscope, '🛝': Trees, '🏠': House, '🗳️': Vote, '🧑‍💼': BriefcaseBusiness, '⏳': Hourglass, '🔄': RefreshCw, '🏗️': Construction, '🚫': Ban,
  '⚖️': Scale, '🏫': School, '✏️': Pencil, '🧾': ReceiptText, '🏥': Stethoscope, '📒': NotebookText, '✅': CircleCheck, '🎁': Gift, '💬': MessageCircle, '🎨': Pencil, '🛡️': Shield, '🔎': Search, '🏛️': Landmark, '🙅': Ban, '🧩': Puzzle, '🔒': Lock,
  '📜': ScrollText, '⚙️': Wrench, '📝': FilePen, '📅': CalendarDays, '🟨': Square, '🤔': CircleHelp, '👀': Eye, '✋': Hand, '🔁': Repeat, '🧑‍⚖️': Gavel, '👩‍⚖️': Gavel, '🚨': Siren, '🏢': Building2, '🎂': Cake, '🇧🇷': Flag, '🗺️': MapaIcone,
  '🏘️': House, '🧱': Layers, '⭐': Star, '👨‍👩‍👧‍👦': UsersRound, '💵': Banknote, '🪖': Shield, '🌎': Globe, '🌍': Globe, '🌐': Globe, '🛂': IdCard, '👵': UserRound, '🚓': Siren, '🧸': School, '🗑️': Trash2, '💡': Lightbulb, '🕳️': CircleDot,
  '🎓': GraduationCap, '🌳': Trees, '🏙️': Building2, '🌆': Building2, '👔': BriefcaseBusiness, '🥈': Medal, '🥇': Medal, '📚': BookText, '💰': Coins, '🔢': Calculator, '🧢': UserRound, '🎫': IdCard, '🌈': UsersRound, '🗣️': Megaphone, '🧑‍🤝‍🧑': Users,
  '🧑‍🏫': GraduationCap, '⏩': FastForward, '🔔': Bell, '🔍': Search, '🕵️': SearchCheck, '👥': UsersRound, '🎯': Target, '👍': ThumbsUp, '🎙️': Mic, '🎤': Mic, '✍️': PenLine, '📰': Newspaper, '📄': FileText, '📘': BookText, '📕': BookText,
  '📗': BookText, '📓': NotebookText, '⚡': Zap, '🖋️': PenLine, '🖐️': HandHelping, '🛑': OctagonX, '⛔': OctagonX, '⏰': Clock, '🕔': Clock, '📦': Package, '🗓️': CalendarDays, '📌': MapPin, '🆕': Star, '🪪': IdCard, '📱': Smartphone, '💸': PiggyBank,
  '🤫': VolumeX, '🙊': VolumeX, '🔐': Lock, '🧮': Calculator, '🏆': Trophy, '🎽': Shirt, '🧼': ShieldCheck, '📢': Megaphone, '📣': Megaphone, '⬜': Square, '❌': X, '➖': Minus, '⚠️': TriangleAlert, '🧭': Compass, '🗂️': FolderOpen, '📨': Upload,
  '⏸️': Pause, '🚪': DoorOpen, '✂️': Scissors, '💻': Laptop, '📊': ChartColumn, '🎮': Gamepad2, '👂': Ear, '🧐': SearchCheck, '📖': BookOpen, '😱': TriangleAlert, '🧑‍💻': Laptop, '📵': WifiOff, '⌨️': Calculator, '🔋': BatteryFull, '📂': FolderOpen,
  '💾': Save, '👆': FingerprintPattern, '📡': SatelliteDish, '🏷️': Tag, '🧪': FlaskConical, '📑': FileCheck, '📲': QrCode, '🖨️': Printer, '📻': Radio, '🔀': Shuffle, '🔑': KeyRound, '🚀': Rocket, '🧰': Wrench, '🔏': Stamp, '🥾': Link2, '🐧': Code,
  '❓': CircleHelp, '➕': Star, '📁': Folder, '🗃️': Package, '📷': Camera, '🛠️': Wrench, '🎉': PartyPopper,
}
const NUMEROS: Record<string, string> = { '1️⃣': '1', '2️⃣': '2', '3️⃣': '3', '4️⃣': '4', '5️⃣': '5' }
const semVS = (s: string) => s.replace(/\uFE0F/g, '').trim()
const tabela = new Map(Object.entries(ICONES).map(([k, v]) => [semVS(k), v]))
const numeros = new Map(Object.entries(NUMEROS).map(([k, v]) => [semVS(k), v]))

/** Coisas da cidade que já têm desenho pronto. */
const MODELOS = new Map(Object.entries({ '🏫': escola, '🧸': escola, '🩺': posto, '🏥': posto, '🚌': onibus, '🛝': praca, '🌳': praca, '🗑️': lixo, '🏠': rua, '🕳️': rua, '🚓': policia, '🏛️': congresso, '⚖️': tribunal }).map(([k, v]) => [semVS(k), v]))
export const modeloDe = (ic?: string) => MODELOS.get(semVS(ic ?? ''))

const TINTAS: Cor[] = [C.azul, C.lilas, ['#7fbf86', '#46905a', '#336e41'], C.tijolo, ['#7cc3dc', '#3a8aab', '#286c87'], C.madeira]

/** Um cubo com o ícone na frente. Só enfeita: o texto ao lado diz tudo. */
export function Bloquinho({ ic, i = 0, className, chao, forte }: { ic?: string; i?: number; className?: string; chao?: boolean; forte?: boolean }) {
  const k = semVS(ic ?? '')
  const Icone = tabela.get(k) ?? Box
  const num = numeros.get(k) ?? (/^\d$/.test(k) ? k : undefined)
  const cor = forte ? C.ouro : TINTAS[i % TINTAS.length]
  const traco = forte ? '#1c335a' : '#fff'
  const html = useMemo(() => ({ __html: (chao ? laje() : '') + (chao ? caixa(6, 11, 0, 28, 18, 28, cor) : caixa(0, 0, 0, 30, 18, 30, cor)) }), [chao, cor])
  const [x, y] = chao ? [(6 - 29) * 0.866, (6 + 29) / 2] : [-18 * 0.866, 9]
  const lado = chao ? 28 : 30
  return (
    <svg aria-hidden="true" viewBox={chao ? '-37 -36 74 84' : '-17 -31.5 45 57'} className={cn('block h-auto shrink-0 overflow-visible', className)}>
      <g dangerouslySetInnerHTML={html} />
      <g transform={`matrix(.866 .5 0 1 ${x} ${y})`} color={traco}>
        {num ? (
          <text x={lado / 2} y={-lado / 2 + 7.5} textAnchor="middle" fontSize="21" fontWeight="800" fill={traco}>{num}</text>
        ) : (
          <Icone x={lado / 2 - 10.5} y={-lado / 2 - 10.5} width={21} height={21} strokeWidth={2.1} />
        )}
      </g>
    </svg>
  )
}
/** O desenho pronto, se existe; senão, o cubo com o ícone. Sempre no mesmo chão. */
export function Peca({ ic, i, className, desenho }: { ic?: string; i?: number; className?: string; desenho?: () => string }) {
  const m = desenho ?? modeloDe(ic)
  const html = useMemo(() => m && laje() + m(), [m])
  return html ? <Iso svg={html} caixa="-37 -36 74 84" className={cn('w-auto shrink-0', className)} /> : <Bloquinho ic={ic} i={i} chao className={className} />
}