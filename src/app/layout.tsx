import type { Metadata, Viewport } from 'next'
import Script from 'next/script'

import './globals.css'
import { ThemeProvider } from '@/context/ThemeContext'
import { UIProvider } from '@/context/UIContext'
import { SiteConfigProvider } from '@/context/SiteConfigContext'
import { SearchProvider } from '@/context/SearchContext'
import LayoutShell from '@/components/layout/LayoutShell'
import { getHtmlFontClasses } from '@/styles/fonts/fonts'
import { buildThemeCss } from '@/lib/theme'
import { fetchProvidersSummary, fetchSiteConfig, isSlugHidden } from '@/lib/api'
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
  const [siteConfig, providersRaw] = await Promise.all([
    fetchSiteConfig(),
    fetchProvidersSummary(),
  ])
  const hiddenSlugs = siteConfig.visibility.hiddenSlugs
  const visibleProviders = hiddenSlugs.length
    ? providersRaw.filter((p) => !isSlugHidden(p.slug, hiddenSlugs))
    : providersRaw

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
          <SearchProvider initialProviders={visibleProviders}>
            <ThemeProvider>
              <UIProvider>
                <LayoutShell>{children}</LayoutShell>
              </UIProvider>
            </ThemeProvider>
          </SearchProvider>
        </SiteConfigProvider>

        {siteConfig.integrations.gtagId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(siteConfig.integrations.gtagId)}`}
              strategy="afterInteractive"
            />
            <Script id="site-gtag-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(siteConfig.integrations.gtagId)});`}
            </Script>
          </>
        ) : null}

        {siteConfig.integrations.metaPixelId ? (
          <Script id="site-meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', ${JSON.stringify(siteConfig.integrations.metaPixelId)});
fbq('track', 'PageView');`}
          </Script>
        ) : null}

        {siteConfig.customJs ? (
          <Script id="site-custom-js" strategy="afterInteractive">
            {siteConfig.customJs}
          </Script>
        ) : null}
      </body>
    </html>
  )
}
