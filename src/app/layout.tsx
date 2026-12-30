import type { Metadata, Viewport } from 'next'

import './globals.css'
import { ThemeProvider } from '@/context/ThemeContext'
import { UIProvider } from '@/context/UIContext'
import { SiteConfigProvider } from '@/context/SiteConfigContext'
import LayoutShell from '@/components/layout/LayoutShell'
import { getHtmlFontClasses } from '@/styles/fonts/fonts'
import { buildThemeCss } from '@/lib/theme'
import { fetchSiteConfig } from '@/lib/api'
import { config } from '@fortawesome/fontawesome-svg-core'

import '@fortawesome/fontawesome-svg-core/styles.css'

config.autoAddCss = false

export const metadata: Metadata = {
  title: 'TopClass Trans – Adult Entertainment Network',
  description:
    'Escort Trans y Travestis en Chile: anuncios de chicas trans con fotos, videos y los servicios de cada anunciante. Encuentra tu cita en TopClassClub.',
  icons: {
    icon: [
      {
        url: '/icon-light.svg',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark.svg',
        media: '(prefers-color-scheme: dark)',
      },
    ],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-content',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const siteConfig = await fetchSiteConfig()
  const htmlFontClasses = getHtmlFontClasses(siteConfig.typography)
  const themeCss = buildThemeCss(siteConfig.theme, siteConfig.typography)

  return (
    <html lang="es" className={htmlFontClasses}>
      <head>
        <style
          id="site-theme-vars"
          dangerouslySetInnerHTML={{ __html: themeCss }}
        />
        {siteConfig.customCss ? (
          <style
            id="site-custom-css"
            dangerouslySetInnerHTML={{ __html: siteConfig.customCss }}
          />
        ) : null}
      </head>
      <body className="font-sans min-h-screen flex flex-col relative">
        <SiteConfigProvider config={siteConfig}>
          <ThemeProvider>
            <UIProvider>
              <LayoutShell>{children}</LayoutShell>
            </UIProvider>
          </ThemeProvider>
        </SiteConfigProvider>
      </body>
    </html>
  )
}
