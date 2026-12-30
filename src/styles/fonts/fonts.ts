import { Montserrat, Six_Caps, Poppins } from 'next/font/google'

export const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-montserrat',
  display: 'swap',
})

export const sixCaps = Six_Caps({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-six-caps',
  display: 'swap',
})

export const poppins = Poppins({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-poppins',
  display: 'swap',
})

export type FontKey = 'montserrat' | 'six-caps' | 'poppins'

export interface FontEntry {
  label: string
  variableClass: string
  cssVar: string
  fallbackStack: string
}

export const FONT_REGISTRY: Record<FontKey, FontEntry> = {
  montserrat: {
    label: 'Montserrat',
    variableClass: montserrat.variable,
    cssVar: '--font-montserrat',
    fallbackStack: 'sans-serif',
  },
  'six-caps': {
    label: 'Six Caps',
    variableClass: sixCaps.variable,
    cssVar: '--font-six-caps',
    fallbackStack: 'sans-serif',
  },
  poppins: {
    label: 'Poppins',
    variableClass: poppins.variable,
    cssVar: '--font-poppins',
    fallbackStack: 'sans-serif',
  },
}

export interface FontSelection {
  enabled: FontKey[]
  primary: FontKey
  display: FontKey
  accent: FontKey | ''
}

export function isFontKey(value: unknown): value is FontKey {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(FONT_REGISTRY, value)
}

export function resolveEnabledFontKeys(selection?: Partial<FontSelection> | null): FontKey[] {
  const keys = new Set<FontKey>()

  if (Array.isArray(selection?.enabled)) {
    for (const k of selection.enabled) {
      if (isFontKey(k)) keys.add(k)
      if (keys.size >= 3) break
    }
  }

  if (isFontKey(selection?.primary)) keys.add(selection.primary)
  if (isFontKey(selection?.display)) keys.add(selection.display)
  if (isFontKey(selection?.accent)) keys.add(selection.accent)

  if (keys.size === 0) {
    keys.add('montserrat')
    keys.add('six-caps')
  }

  return Array.from(keys)
}

export function getHtmlFontClasses(selection?: Partial<FontSelection> | null): string {
  return resolveEnabledFontKeys(selection)
    .map((key) => FONT_REGISTRY[key].variableClass)
    .join(' ')
}
