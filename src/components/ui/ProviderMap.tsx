'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface GoogleLatLngLiteral {
  lat: number
  lng: number
}

interface GoogleMapInstance {
  setCenter: (pos: GoogleLatLngLiteral) => void
  setZoom: (zoom: number) => void
}

interface GoogleMarkerInstance {
  setPosition: (pos: GoogleLatLngLiteral) => void
}

interface GoogleMapsApi {
  Map: new (el: HTMLElement, opts: Record<string, unknown>) => GoogleMapInstance
  Marker: new (opts: Record<string, unknown>) => GoogleMarkerInstance
  MapTypeId: { ROADMAP: string }
  ControlPosition: { RIGHT_BOTTOM: number }
  ColorScheme?: { DARK: string }
}

declare global {
  interface Window {
    google?: {
      maps?: GoogleMapsApi
    }
  }
}

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
const GOOGLE_MAPS_MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID
const DEFAULT_ZOOM = 14

let googleMapsLoaderPromise: Promise<GoogleMapsApi> | null = null

function loadGoogleMapsScript(apiKey: string): Promise<GoogleMapsApi> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Maps can only load in the browser'))
  }

  if (window.google?.maps?.Map) {
    return Promise.resolve(window.google.maps)
  }

  if (!googleMapsLoaderPromise) {
    googleMapsLoaderPromise = new Promise<GoogleMapsApi>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>('script[data-google-maps-sdk]')
      if (existing) {
        existing.addEventListener('load', () => {
          if (window.google?.maps) resolve(window.google.maps)
          else reject(new Error('Google Maps failed to initialize'))
        })
        existing.addEventListener('error', () => reject(new Error('Failed to load Google Maps script')))
        return
      }

      const script = document.createElement('script')
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`
      script.async = true
      script.defer = true
      script.dataset.googleMapsSdk = 'true'
      script.onload = () => {
        if (window.google?.maps) resolve(window.google.maps)
        else reject(new Error('Google Maps failed to initialize'))
      }
      script.onerror = () => {
        googleMapsLoaderPromise = null
        reject(new Error('Failed to load Google Maps script'))
      }
      document.head.appendChild(script)
    })
  }

  return googleMapsLoaderPromise
}

interface ProviderMapProps {
  lat?: number
  lng?: number
  location: string
  zoom?: number
  className?: string
}

export default function ProviderMap({
  lat,
  lng,
  location,
  zoom = DEFAULT_ZOOM,
  className,
}: ProviderMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<GoogleMapInstance | null>(null)
  const markerInstanceRef = useRef<GoogleMarkerInstance | null>(null)
  const [sdkError, setSdkError] = useState(false)

  const hasCoords =
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng)

  const useJsSdk = Boolean(GOOGLE_MAPS_API_KEY) && hasCoords && !sdkError

  useEffect(() => {
    if (!useJsSdk || !GOOGLE_MAPS_API_KEY) return
    if (typeof lat !== 'number' || typeof lng !== 'number') return

    let cancelled = false
    const center: GoogleLatLngLiteral = { lat, lng }

    loadGoogleMapsScript(GOOGLE_MAPS_API_KEY)
      .then((maps) => {
        if (cancelled || !mapContainerRef.current) return

        if (!mapInstanceRef.current) {
          const mapArgs: Record<string, unknown> = {
            zoom,
            center,
            mapTypeId: maps.MapTypeId.ROADMAP,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true,
            fullscreenControlOptions: {
              position: maps.ControlPosition.RIGHT_BOTTOM,
            },
          }

          if (maps.ColorScheme?.DARK) {
            mapArgs.colorScheme = maps.ColorScheme.DARK
          }
          if (GOOGLE_MAPS_MAP_ID) {
            mapArgs.mapId = GOOGLE_MAPS_MAP_ID
          }

          mapInstanceRef.current = new maps.Map(mapContainerRef.current, mapArgs)
          markerInstanceRef.current = new maps.Marker({
            position: center,
            map: mapInstanceRef.current,
          })
        } else {
          mapInstanceRef.current.setCenter(center)
          mapInstanceRef.current.setZoom(zoom)
          markerInstanceRef.current?.setPosition(center)
        }
      })
      .catch(() => {
        if (!cancelled) setSdkError(true)
      })

    return () => {
      cancelled = true
    }
  }, [useJsSdk, lat, lng, zoom])

  useEffect(() => {
    return () => {
      mapInstanceRef.current = null
      markerInstanceRef.current = null
    }
  }, [])

  const embedQuery = hasCoords ? `${lat},${lng}` : `${location}, Chile`
  const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(embedQuery)}&z=${zoom}&output=embed`

  return (
    <div className={cn('relative w-full h-full bg-(--brand-bg-dark)', className)}>
      {useJsSdk ? (
        <div ref={mapContainerRef} className="w-full h-full" />
      ) : (
        <iframe
          title={`Mapa de ${location}`}
          src={embedSrc}
          className="w-full h-full border-0 invert-90 hue-rotate-180 brightness-90 contrast-110"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      )}
    </div>
  )
}
