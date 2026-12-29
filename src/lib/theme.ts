import defaultThemeJson from '@/config/site-theme.json'

export interface SiteThemeModePalette {
  bg: string
  bgDeep: string
  surface: string
  cta: string
  ctaHover: string
  accent: string
  textDark: string
  gradientMid: string
  tabActiveBg: string
  silhouette: string
  stickerFrom: string
  stickerTo: string
  bannerEdge: string
  bannerMid: string
  bannerCenter: string
  bannerEyebrow: string
}

export interface SiteThemeModes {
  light: SiteThemeModePalette
  dark: SiteThemeModePalette
}

export interface SiteThemeOverrides {
  light?: Partial<SiteThemeModePalette>
  dark?: Partial<SiteThemeModePalette>
}

export interface SiteThemeConfig {
  site: {
    slug: string
    brandName: string
    label: string
  }
  theme: SiteThemeModes
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/
const RGB_COLOR_RE = /^rgba?\(\s*[\d.\s,%\/]+\)$/

export const DEFAULT_SITE_THEME: SiteThemeModes = defaultThemeJson.theme

const MODE_CSS_VAR_MAP: Array<[keyof SiteThemeModePalette, string]> = [
  ['cta', '--brand-cta'],
  ['ctaHover', '--brand-cta-hover'],
  ['accent', '--brand-accent'],
  ['textDark', '--brand-text-dark'],
  ['tabActiveBg', '--brand-tab-active-bg'],
  ['silhouette', '--brand-silhouette'],
  ['stickerFrom', '--brand-sticker-from'],
  ['stickerTo', '--brand-sticker-to'],
  ['bannerEdge', '--brand-banner-edge'],
  ['bannerMid', '--brand-banner-mid'],
  ['bannerCenter', '--brand-banner-center'],
  ['bannerEyebrow', '--brand-banner-eyebrow'],
  ['bgDeep', '--brand-footer-gradient'],
]

function sanitizeCssColor(value: unknown, fallback: string): string {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (HEX_COLOR_RE.test(trimmed) || RGB_COLOR_RE.test(trimmed)) {
      return trimmed
    }
  }
  return fallback
}

function buildModeDeclarations(
  defaults: SiteThemeModePalette,
  overrides?: Partial<SiteThemeModePalette> | null
): string {
  return MODE_CSS_VAR_MAP.map(([key, cssVar]) => {
    const color = sanitizeCssColor(overrides?.[key], defaults[key])
    return `${cssVar}:${color};`
  }).join('')
}

/**
 * Generates an inline `:root { ... } .dark { ... }` CSS block with validated brand tokens.
 * Ready to accept remote overrides from `/wp-json/mp/v1/site-config`.
 */
export function buildThemeCss(overrides?: SiteThemeOverrides | null): string {
  const light = DEFAULT_SITE_THEME.light
  const dark = DEFAULT_SITE_THEME.dark
  const lightOv = overrides?.light
  const darkOv = overrides?.dark

  const fixedDeclarations = [
    `--brand-bg-light:${sanitizeCssColor(lightOv?.bg, light.bg)};`,
    `--brand-bg-light-deep:${sanitizeCssColor(lightOv?.bgDeep, light.bgDeep)};`,
    `--brand-bg-dark:${sanitizeCssColor(darkOv?.bg, dark.bg)};`,
    `--brand-bg-dark-deep:${sanitizeCssColor(darkOv?.bgDeep, dark.bgDeep)};`,
    `--brand-surface-dark:${sanitizeCssColor(darkOv?.surface, dark.surface)};`,
    `--brand-gradient-mid-light:${sanitizeCssColor(lightOv?.gradientMid, light.gradientMid)};`,
    `--brand-gradient-mid-dark:${sanitizeCssColor(darkOv?.gradientMid, dark.gradientMid)};`,
  ].join('')

  const lightDecls = buildModeDeclarations(light, lightOv)
  const darkDecls = buildModeDeclarations(dark, darkOv)

  return `:root{${fixedDeclarations}${lightDecls}}.dark{${darkDecls}}`
}
