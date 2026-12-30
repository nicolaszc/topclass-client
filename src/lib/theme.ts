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
  glassBg: string
  glassHoverBg: string
  glassActiveBg: string
  glassBlur: string
  formFocus: string
  formErrorBg: string
  formErrorText: string
  formErrorBorder: string
  formWarningBg: string
  formWarningText: string
  formWarningBorder: string
  formSuccessBg: string
  formSuccessText: string
  formSuccessBorder: string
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
const PX_SIZE_RE = /^\d+(?:\.\d+)?px$/

export const DEFAULT_SITE_THEME: SiteThemeModes = defaultThemeJson.theme

const MODE_CSS_VAR_MAP: Array<[keyof SiteThemeModePalette, string]> = [
  ['cta', '--brand-cta'],
  ['ctaHover', '--brand-cta-hover'],
  ['accent', '--brand-accent'],
  ['textDark', '--brand-text-dark'],
  ['glassBg', '--brand-glass-bg'],
  ['glassHoverBg', '--brand-glass-hover-bg'],
  ['glassActiveBg', '--brand-glass-active-bg'],
  ['glassBlur', '--brand-glass-blur'],
  ['formFocus', '--brand-form-focus'],
  ['formErrorBg', '--brand-form-error-bg'],
  ['formErrorText', '--brand-form-error-text'],
  ['formErrorBorder', '--brand-form-error-border'],
  ['formWarningBg', '--brand-form-warning-bg'],
  ['formWarningText', '--brand-form-warning-text'],
  ['formWarningBorder', '--brand-form-warning-border'],
  ['formSuccessBg', '--brand-form-success-bg'],
  ['formSuccessText', '--brand-form-success-text'],
  ['formSuccessBorder', '--brand-form-success-border'],
  ['silhouette', '--brand-silhouette'],
  ['stickerFrom', '--brand-sticker-from'],
  ['stickerTo', '--brand-sticker-to'],
  ['bannerEdge', '--brand-banner-edge'],
  ['bannerMid', '--brand-banner-mid'],
  ['bannerCenter', '--brand-banner-center'],
  ['bannerEyebrow', '--brand-banner-eyebrow'],
  ['bgDeep', '--brand-footer-gradient'],
]

function sanitizeCssValue(key: keyof SiteThemeModePalette, value: unknown, fallback: string): string {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (key === 'glassBlur') {
      if (PX_SIZE_RE.test(trimmed)) return trimmed
      return fallback
    }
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
    const value = sanitizeCssValue(key, overrides?.[key], defaults[key])
    return `${cssVar}:${value};`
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
    `--brand-bg-light:${sanitizeCssValue('bg', lightOv?.bg, light.bg)};`,
    `--brand-bg-light-deep:${sanitizeCssValue('bgDeep', lightOv?.bgDeep, light.bgDeep)};`,
    `--brand-bg-dark:${sanitizeCssValue('bg', darkOv?.bg, dark.bg)};`,
    `--brand-bg-dark-deep:${sanitizeCssValue('bgDeep', darkOv?.bgDeep, dark.bgDeep)};`,
    `--brand-surface-dark:${sanitizeCssValue('surface', darkOv?.surface, dark.surface)};`,
    `--brand-gradient-mid-light:${sanitizeCssValue('gradientMid', lightOv?.gradientMid, light.gradientMid)};`,
    `--brand-gradient-mid-dark:${sanitizeCssValue('gradientMid', darkOv?.gradientMid, dark.gradientMid)};`,
  ].join('')

  const lightDecls = buildModeDeclarations(light, lightOv)
  const darkDecls = buildModeDeclarations(dark, darkOv)

  return `:root{${fixedDeclarations}${lightDecls}}.dark{${darkDecls}}`
}
