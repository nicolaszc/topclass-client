import defaultThemeJson from '@/config/site-theme.json'
import { FONT_REGISTRY, isFontKey, type FontKey } from '@/styles/fonts/fonts'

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

export interface SiteMetaConfig {
  slug: string
  brandName: string
  label: string
  namespace?: string
  url?: string
  cdnDomain?: string | null
  analyticsId?: string | null
}

export interface SiteBrandingConfig {
  brandText: string
  subBrandText: string
  iso: string | null
  copyright: boolean
}

export interface SiteTypographyConfig {
  enabled: FontKey[]
  primary: FontKey
  display: FontKey
  accent: FontKey | ''
}

export type AnimationBlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge'
  | 'color-burn'
  | 'hard-light'
  | 'soft-light'
  | 'difference'
  | 'exclusion'
  | 'hue'
  | 'saturation'
  | 'color'
  | 'luminosity'
  | 'plus-lighter'

export type AnimationSlot = 'body' | 'main'

export interface AnimationSlotConfig {
  effects: string[]
  desktop: boolean
  mobile: boolean
  blendMode: AnimationBlendMode
  opacity: number
}

export interface SiteAnimationsConfig {
  body: AnimationSlotConfig
  main: AnimationSlotConfig
}

export interface SiteContactConfig {
  formId: string
}

export interface SiteCategoryItem {
  slug: string
  label: string
}

export interface SiteIntegrationsConfig {
  gtagId: string
  metaPixelId: string
  googleMapsApiKey: string
}

export interface SiteVisibilityConfig {
  hiddenSlugs: string[]
}

export interface SiteSeoConfig {
  homeTitle: string
  homeDescription: string
  profileTitleTemplate: string
  profileDescriptionTemplate: string
  keywords: string
}

export interface SiteLayoutConfig {
  homeTabsMinContent: number
}

export interface SiteStatsConfig {
  contentCount: number
}

export interface SiteFailoverConfig {
  readMode: 'auto' | 'static'
  snapshotBaseUrl: string
  active: boolean
  commerceDisabled: boolean
}

export interface SiteConfig {
  site: SiteMetaConfig
  branding: SiteBrandingConfig
  typography: SiteTypographyConfig
  animations: SiteAnimationsConfig
  theme: SiteThemeModes
  contact: SiteContactConfig
  categories: SiteCategoryItem[]
  customCss: string
  customJs: string
  integrations: SiteIntegrationsConfig
  visibility: SiteVisibilityConfig
  seo: SiteSeoConfig
  layout: SiteLayoutConfig
  stats: SiteStatsConfig
  failover: SiteFailoverConfig
}

/** @deprecated Use SiteConfig instead */
export type SiteThemeConfig = SiteConfig

const HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/
const RGB_COLOR_RE = /^rgba?\(\s*[\d.\s,%\/]+\)$/
const PX_SIZE_RE = /^\d+(?:\.\d+)?px$/

const VALID_BLEND_MODES = new Set<string>([
  'normal',
  'multiply',
  'screen',
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
  'hue',
  'saturation',
  'color',
  'luminosity',
  'plus-lighter',
])

export const DEFAULT_SITE_THEME: SiteThemeModes = defaultThemeJson.theme

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  site: defaultThemeJson.site,
  branding: defaultThemeJson.branding,
  typography: {
    enabled: defaultThemeJson.typography.enabled.filter(isFontKey),
    primary: isFontKey(defaultThemeJson.typography.primary)
      ? defaultThemeJson.typography.primary
      : 'montserrat',
    display: isFontKey(defaultThemeJson.typography.display)
      ? defaultThemeJson.typography.display
      : 'six-caps',
    accent: isFontKey(defaultThemeJson.typography.accent)
      ? defaultThemeJson.typography.accent
      : '',
  },
  animations: {
    body: {
      effects: defaultThemeJson.animations.body.effects,
      desktop: defaultThemeJson.animations.body.desktop,
      mobile: defaultThemeJson.animations.body.mobile,
      blendMode: VALID_BLEND_MODES.has(defaultThemeJson.animations.body.blendMode)
        ? (defaultThemeJson.animations.body.blendMode as AnimationBlendMode)
        : 'difference',
      opacity: defaultThemeJson.animations.body.opacity,
    },
    main: {
      effects: defaultThemeJson.animations.main.effects,
      desktop: defaultThemeJson.animations.main.desktop,
      mobile: defaultThemeJson.animations.main.mobile,
      blendMode: VALID_BLEND_MODES.has(defaultThemeJson.animations.main.blendMode)
        ? (defaultThemeJson.animations.main.blendMode as AnimationBlendMode)
        : 'normal',
      opacity: defaultThemeJson.animations.main.opacity,
    },
  },
  theme: DEFAULT_SITE_THEME,
  contact: defaultThemeJson.contact,
  categories: Array.isArray(defaultThemeJson.categories)
    ? defaultThemeJson.categories
    : [],
  customCss: defaultThemeJson.customCss ?? '',
  customJs: defaultThemeJson.customJs ?? '',
  integrations: {
    gtagId: defaultThemeJson.integrations?.gtagId ?? 'G-GDY39XBR13',
    metaPixelId: defaultThemeJson.integrations?.metaPixelId ?? '',
    googleMapsApiKey: defaultThemeJson.integrations?.googleMapsApiKey ?? '',
  },
  visibility: {
    hiddenSlugs: Array.isArray(defaultThemeJson.visibility?.hiddenSlugs)
      ? defaultThemeJson.visibility.hiddenSlugs
      : [],
  },
  seo: {
    homeTitle: '{{marca}} {{submarca}} – Adult Entertainment Network',
    homeDescription:
      'Explora perfiles verificados, fotos, videos exclusivos y servicios en {{marca}} {{submarca}}.',
    profileTitleTemplate: '{{nombre}} en {{comuna}} – {{marca}} {{submarca}}',
    profileDescriptionTemplate:
      'Conoce a {{nombre}} en {{comuna}}. Fotos, videos exclusivos y servicios en {{marca}} {{submarca}}.',
    keywords: '',
  },
  layout: {
    homeTabsMinContent: 5,
  },
  stats: {
    contentCount: 0,
  },
  failover: {
    readMode: 'auto',
    snapshotBaseUrl: '',
    active: false,
    commerceDisabled: false,
  },
}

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

function sanitizeCssValue(
  key: keyof SiteThemeModePalette,
  value: unknown,
  fallback: string
): string {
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

function mergePaletteMode(
  defaults: SiteThemeModePalette,
  raw: unknown
): SiteThemeModePalette {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const result = { ...defaults }

  for (const key of Object.keys(defaults) as Array<keyof SiteThemeModePalette>) {
    result[key] = sanitizeCssValue(key, src[key], defaults[key])
  }

  return result
}

function mergeAnimationSlot(
  defaults: AnimationSlotConfig,
  raw: unknown
): AnimationSlotConfig {
  if (!raw || typeof raw !== 'object') return defaults
  const src = raw as Record<string, unknown>

  const effects = Array.isArray(src.effects)
    ? src.effects.filter((v): v is string => typeof v === 'string' && v.trim() !== '')
    : defaults.effects

  const desktop = typeof src.desktop === 'boolean' ? src.desktop : defaults.desktop
  const mobile = typeof src.mobile === 'boolean' ? src.mobile : defaults.mobile
  const blendMode =
    typeof src.blendMode === 'string' && VALID_BLEND_MODES.has(src.blendMode)
      ? (src.blendMode as AnimationBlendMode)
      : defaults.blendMode

  const rawOpacity = typeof src.opacity === 'number' ? src.opacity : Number(src.opacity)
  const opacity = Number.isFinite(rawOpacity)
    ? Math.max(0, Math.min(1, rawOpacity))
    : defaults.opacity

  return { effects, desktop, mobile, blendMode, opacity }
}

function sanitizeCustomCss(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  return raw
    .replace(/<\/?style\b[^>]*>/gi, '')
    .replace(/<\/?script\b[^>]*>/gi, '')
    .trim()
    .slice(0, 65536)
}

function sanitizeCustomJs(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  return raw
    .replace(/<\/?script\b[^>]*>/gi, '')
    .trim()
    .slice(0, 65536)
}

function sanitizeGtagId(raw: unknown, fallback: string): string {
  if (raw === undefined) return fallback
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim().toUpperCase()
  if (trimmed === '') return ''
  return /^(G|AW|GT|DC)-[A-Z0-9]{4,20}$/.test(trimmed) ? trimmed : ''
}

function sanitizeMetaPixelId(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  const digits = raw.replace(/\D+/g, '').slice(0, 25)
  return /^\d{5,25}$/.test(digits) ? digits : ''
}

function sanitizeHiddenSlugs(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  const seen = new Set<string>()
  const result: string[] = []
  for (const item of raw) {
    if (typeof item !== 'string') continue
    const slug = item.trim().toLowerCase()
    if (slug && !seen.has(slug)) {
      seen.add(slug)
      result.push(slug)
    }
  }
  return result
}

function sanitizeCategories(
  raw: unknown,
  fallback: SiteCategoryItem[]
): SiteCategoryItem[] {
  if (!Array.isArray(raw)) return fallback
  const seen = new Set<string>()
  const result: SiteCategoryItem[] = []
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue
    const obj = entry as Record<string, unknown>
    const slug = typeof obj.slug === 'string' ? obj.slug.trim().toLowerCase() : ''
    const label = typeof obj.label === 'string' ? obj.label.trim() : ''
    if (!slug || !label || seen.has(slug)) continue
    seen.add(slug)
    result.push({ slug, label })
  }
  return result.length > 0 ? result : fallback
}

/**
 * Safely merges a remote `/wp-json/mp/v1/site-config` payload over `DEFAULT_SITE_CONFIG`.
 */
export function mergeSiteConfig(remote?: unknown): SiteConfig {
  if (!remote || typeof remote !== 'object') {
    return DEFAULT_SITE_CONFIG
  }

  const data = remote as Record<string, unknown>
  const remoteSite =
    data.site && typeof data.site === 'object' ? (data.site as Record<string, unknown>) : {}
  const remoteBranding =
    data.branding && typeof data.branding === 'object'
      ? (data.branding as Record<string, unknown>)
      : {}
  const remoteTypo =
    data.typography && typeof data.typography === 'object'
      ? (data.typography as Record<string, unknown>)
      : {}
  const remoteAnims =
    data.animations && typeof data.animations === 'object'
      ? (data.animations as Record<string, unknown>)
      : {}
  const remoteTheme =
    data.theme && typeof data.theme === 'object' ? (data.theme as Record<string, unknown>) : {}
  const remoteContact =
    data.contact && typeof data.contact === 'object'
      ? (data.contact as Record<string, unknown>)
      : {}
  const remoteIntegrations =
    data.integrations && typeof data.integrations === 'object'
      ? (data.integrations as Record<string, unknown>)
      : {}
  const remoteVisibility =
    data.visibility && typeof data.visibility === 'object'
      ? (data.visibility as Record<string, unknown>)
      : {}
  const remoteSeo =
    data.seo && typeof data.seo === 'object'
      ? (data.seo as Record<string, unknown>)
      : {}
  const remoteLayout =
    data.layout && typeof data.layout === 'object'
      ? (data.layout as Record<string, unknown>)
      : {}
  const remoteStats =
    data.stats && typeof data.stats === 'object'
      ? (data.stats as Record<string, unknown>)
      : {}
  const remoteFailover =
    data.failover && typeof data.failover === 'object'
      ? (data.failover as Record<string, unknown>)
      : {}

  const rawTabsMin = Number(remoteLayout.homeTabsMinContent)
  const homeTabsMinContent = Number.isFinite(rawTabsMin)
    ? Math.max(0, Math.min(500, Math.round(rawTabsMin)))
    : DEFAULT_SITE_CONFIG.layout.homeTabsMinContent

  const rawContentCount = Number(remoteStats.contentCount)
  const contentCount = Number.isFinite(rawContentCount)
    ? Math.max(0, Math.round(rawContentCount))
    : DEFAULT_SITE_CONFIG.stats.contentCount

  const readMode = remoteFailover.readMode === 'static' ? 'static' : 'auto'
  const snapshotBaseUrl =
    typeof remoteFailover.snapshotBaseUrl === 'string'
      ? remoteFailover.snapshotBaseUrl.trim().replace(/\/+$/, '')
      : ''

  const enabledFonts = Array.isArray(remoteTypo.enabled)
    ? remoteTypo.enabled.filter(isFontKey).slice(0, 3)
    : DEFAULT_SITE_CONFIG.typography.enabled
  const finalEnabled =
    enabledFonts.length > 0 ? enabledFonts : DEFAULT_SITE_CONFIG.typography.enabled

  const primaryFont =
    isFontKey(remoteTypo.primary) && finalEnabled.includes(remoteTypo.primary)
      ? remoteTypo.primary
      : finalEnabled[0]

  const displayFont =
    isFontKey(remoteTypo.display) && finalEnabled.includes(remoteTypo.display)
      ? remoteTypo.display
      : primaryFont

  const accentFont =
    isFontKey(remoteTypo.accent) && finalEnabled.includes(remoteTypo.accent)
      ? remoteTypo.accent
      : ''

  const rawIso =
    typeof remoteBranding.iso === 'string' && remoteBranding.iso.trim() !== ''
      ? remoteBranding.iso.trim()
      : null

  return {
    site: {
      slug:
        typeof remoteSite.slug === 'string' && remoteSite.slug.trim() !== ''
          ? remoteSite.slug.trim()
          : DEFAULT_SITE_CONFIG.site.slug,
      brandName:
        typeof remoteSite.brandName === 'string' && remoteSite.brandName.trim() !== ''
          ? remoteSite.brandName.trim()
          : DEFAULT_SITE_CONFIG.site.brandName,
      label:
        typeof remoteSite.label === 'string' && remoteSite.label.trim() !== ''
          ? remoteSite.label.trim()
          : DEFAULT_SITE_CONFIG.site.label,
      namespace:
        typeof remoteSite.namespace === 'string' ? remoteSite.namespace : undefined,
      url: typeof remoteSite.url === 'string' ? remoteSite.url : undefined,
      cdnDomain:
        typeof remoteSite.cdnDomain === 'string' ? remoteSite.cdnDomain : null,
      analyticsId:
        typeof remoteSite.analyticsId === 'string' ? remoteSite.analyticsId : null,
    },
    branding: {
      brandText:
        typeof remoteBranding.brandText === 'string' && remoteBranding.brandText.trim() !== ''
          ? remoteBranding.brandText.trim()
          : DEFAULT_SITE_CONFIG.branding.brandText,
      subBrandText:
        typeof remoteBranding.subBrandText === 'string' &&
        remoteBranding.subBrandText.trim() !== ''
          ? remoteBranding.subBrandText.trim()
          : DEFAULT_SITE_CONFIG.branding.subBrandText,
      iso: rawIso,
      copyright:
        typeof remoteBranding.copyright === 'boolean'
          ? remoteBranding.copyright
          : DEFAULT_SITE_CONFIG.branding.copyright,
    },
    typography: {
      enabled: finalEnabled,
      primary: primaryFont,
      display: displayFont,
      accent: accentFont,
    },
    animations: {
      body: mergeAnimationSlot(DEFAULT_SITE_CONFIG.animations.body, remoteAnims.body),
      main: mergeAnimationSlot(DEFAULT_SITE_CONFIG.animations.main, remoteAnims.main),
    },
    theme: {
      light: mergePaletteMode(DEFAULT_SITE_THEME.light, remoteTheme.light),
      dark: mergePaletteMode(DEFAULT_SITE_THEME.dark, remoteTheme.dark),
    },
    contact: {
      formId:
        typeof remoteContact.formId === 'string'
          ? remoteContact.formId.trim()
          : DEFAULT_SITE_CONFIG.contact.formId,
    },
    categories: sanitizeCategories(data.categories, DEFAULT_SITE_CONFIG.categories),
    customCss: sanitizeCustomCss(data.customCss),
    customJs: sanitizeCustomJs(data.customJs),
    integrations: {
      gtagId: sanitizeGtagId(
        remoteIntegrations.gtagId,
        DEFAULT_SITE_CONFIG.integrations.gtagId
      ),
      metaPixelId: sanitizeMetaPixelId(remoteIntegrations.metaPixelId),
      googleMapsApiKey:
        typeof remoteIntegrations.googleMapsApiKey === 'string'
          ? remoteIntegrations.googleMapsApiKey.trim()
          : DEFAULT_SITE_CONFIG.integrations.googleMapsApiKey,
    },
    visibility: {
      hiddenSlugs: sanitizeHiddenSlugs(remoteVisibility.hiddenSlugs),
    },
    seo: {
      homeTitle:
        typeof remoteSeo.homeTitle === 'string' && remoteSeo.homeTitle.trim() !== ''
          ? remoteSeo.homeTitle.trim()
          : DEFAULT_SITE_CONFIG.seo.homeTitle,
      homeDescription:
        typeof remoteSeo.homeDescription === 'string' &&
        remoteSeo.homeDescription.trim() !== ''
          ? remoteSeo.homeDescription.trim()
          : DEFAULT_SITE_CONFIG.seo.homeDescription,
      profileTitleTemplate:
        typeof remoteSeo.profileTitleTemplate === 'string' &&
        remoteSeo.profileTitleTemplate.trim() !== ''
          ? remoteSeo.profileTitleTemplate.trim()
          : DEFAULT_SITE_CONFIG.seo.profileTitleTemplate,
      profileDescriptionTemplate:
        typeof remoteSeo.profileDescriptionTemplate === 'string' &&
        remoteSeo.profileDescriptionTemplate.trim() !== ''
          ? remoteSeo.profileDescriptionTemplate.trim()
          : DEFAULT_SITE_CONFIG.seo.profileDescriptionTemplate,
      keywords:
        typeof remoteSeo.keywords === 'string' ? remoteSeo.keywords.trim() : '',
    },
    layout: {
      homeTabsMinContent,
    },
    stats: {
      contentCount,
    },
    failover: {
      readMode,
      snapshotBaseUrl,
      active: Boolean(remoteFailover.active),
      commerceDisabled: Boolean(remoteFailover.commerceDisabled),
    },
  }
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
 * Generates an inline `:root { ... } .dark { ... }` CSS block with validated brand & font tokens.
 */
export function buildThemeCss(
  overrides?: SiteThemeOverrides | null,
  typography?: Partial<SiteTypographyConfig> | null
): string {
  const light = DEFAULT_SITE_THEME.light
  const dark = DEFAULT_SITE_THEME.dark
  const lightOv = overrides?.light
  const darkOv = overrides?.dark

  const primaryKey = isFontKey(typography?.primary)
    ? typography.primary
    : DEFAULT_SITE_CONFIG.typography.primary
  const displayKey = isFontKey(typography?.display)
    ? typography.display
    : DEFAULT_SITE_CONFIG.typography.display
  const accentKey = isFontKey(typography?.accent) ? typography.accent : null

  const primaryEntry = FONT_REGISTRY[primaryKey]
  const displayEntry = FONT_REGISTRY[displayKey]
  const accentValue = accentKey
    ? `var(${FONT_REGISTRY[accentKey].cssVar}), ${FONT_REGISTRY[accentKey].fallbackStack}`
    : 'var(--site-font-primary)'

  const fixedDeclarations = [
    `--site-font-primary:var(${primaryEntry.cssVar}), ${primaryEntry.fallbackStack};`,
    `--site-font-display:var(${displayEntry.cssVar}), var(--site-font-primary);`,
    `--site-font-accent:${accentValue};`,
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
