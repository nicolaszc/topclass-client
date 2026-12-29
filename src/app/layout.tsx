import type { Metadata, Viewport } from "next";


import './globals.css'
import { ThemeProvider } from '@/context/ThemeContext'
import { UIProvider } from '@/context/UIContext'
import LayoutShell from "@/components/layout/LayoutShell"
import {montserrat} from '@/styles/fonts/fonts'
import { buildThemeCss } from '@/lib/theme'
import { config } from '@fortawesome/fontawesome-svg-core'

import '@fortawesome/fontawesome-svg-core/styles.css'

config.autoAddCss = false
export const metadata: Metadata = {
  title: 'TopClass Trans – Adult Entertainment Network',
  description: 'Escort Trans y Travestis en Chile: anuncios de chicas trans con fotos, videos y los servicios de cada anunciante. Encuentra tu cita en TopClassClub.',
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
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};
export default function RootLayout(
  { children }: { children: React.ReactNode}) {
  return (
    <html lang="es" className={`${montserrat.className}`}>
      <head>
        <style
          id="site-theme-vars"
          dangerouslySetInnerHTML={{ __html: buildThemeCss() }}
        />
      </head>
      <body className="font-sans min-h-screen flex flex-col relative">

        <ThemeProvider>
          <UIProvider>
        
            <LayoutShell>{children}</LayoutShell>

          </UIProvider>
        </ThemeProvider >
        
      </body>
    </html>
  )
}
