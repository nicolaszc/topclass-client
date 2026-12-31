import { cookies } from 'next/headers'
import type { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { wpCommerceFetch } from '@/lib/commerce'
import type { CloudFrontSignedCookies, StreamMetaPayload } from '@/interfaces/auth'

export const VIDEO_PASS_COOKIE_NAME = 'tc_video_pass'

export interface StreamAuthorizeResult {
  ok: boolean
  status: number
  role?: string
  cookies?: CloudFrontSignedCookies | null
  stream?: StreamMetaPayload
  message?: string
}

/**
 * Authorizes a product stream server-to-server against WordPress.
 * Checks logged-in user session first, then optional passcode cookie or explicit passcode.
 */
export async function authorizeProductStream(
  productId: number,
  explicitPassword?: string
): Promise<StreamAuthorizeResult> {
  const session = await getServerSession()
  const cookieStore = await cookies()
  const passFromCookie = cookieStore.get(VIDEO_PASS_COOKIE_NAME)?.value || ''
  const accessPassword = (explicitPassword ?? passFromCookie).trim()

  const result = await wpCommerceFetch<{
    authorized?: boolean
    role?: string
    cookies?: CloudFrontSignedCookies | null
    stream?: StreamMetaPayload
    message?: string
  }>('/stream/authorize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId,
      userId: session?.uid ?? 0,
      accessPassword,
    }),
  })

  if (!result.ok || !result.data?.authorized || !result.data?.stream) {
    return {
      ok: false,
      status: result.status || 403,
      message: result.data?.message || 'No tienes acceso a este contenido.',
    }
  }

  return {
    ok: true,
    status: 200,
    role: result.data.role,
    cookies: result.data.cookies ?? null,
    stream: result.data.stream,
  }
}

/**
 * Derives the shared parent cookie domain (e.g. `.topclassclub.com`) so CloudFront
 * signed cookies sent by Next.js are automatically forwarded to `cdn.topclassclub.com`.
 */
function resolveCookieDomain(hostname: string): string | undefined {
  const clean = hostname.split(':')[0].toLowerCase()
  if (!clean || clean === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(clean)) {
    return undefined
  }
  const parts = clean.split('.')
  if (parts.length >= 2) {
    return `.${parts.slice(-2).join('.')}`
  }
  return clean
}

export function applyCloudFrontCookies(
  res: NextResponse,
  signed: CloudFrontSignedCookies | null | undefined,
  hostname: string
) {
  if (!signed || !signed.policy || !signed.signature || !signed.keyPairId) {
    return
  }

  const domain = resolveCookieDomain(hostname)
  const isLocal = !domain
  const baseOptions = {
    httpOnly: true,
    secure: !isLocal,
    sameSite: isLocal ? ('lax' as const) : ('none' as const),
    path: '/',
    expires: new Date(signed.expires * 1000),
    ...(domain ? { domain } : {}),
  }

  res.cookies.set('CloudFront-Policy', signed.policy, baseOptions)
  res.cookies.set('CloudFront-Signature', signed.signature, baseOptions)
  res.cookies.set('CloudFront-Key-Pair-Id', signed.keyPairId, baseOptions)
}

/**
 * Builds a clean CMAF VOD HLS media playlist pointing to CloudFront segments.
 * Access to segments is enforced by CloudFront Signed Cookies (zero tokens in URLs).
 */
export function buildCmafMediaPlaylist(
  hlsBaseUrl: string,
  durationSec: number,
  segmentDuration: number,
  kind: 'video' | 'audio'
): string {
  const safeSeg = segmentDuration > 0 ? segmentDuration : 6
  const totalSec = durationSec > 0 ? durationSec : 60
  const totalChunks = Math.max(1, Math.ceil(totalSec / safeSeg))
  const modifier = kind === 'video' ? '-video' : '-audio'
  const ext = kind === 'video' ? '.cmfv' : '.cmfa'

  const lines = [
    '#EXTM3U',
    '#EXT-X-VERSION:6',
    `#EXT-X-TARGETDURATION:${Math.ceil(safeSeg)}`,
    '#EXT-X-MEDIA-SEQUENCE:1',
    '#EXT-X-PLAYLIST-TYPE:VOD',
    `#EXT-X-MAP:URI="${hlsBaseUrl}${modifier}init${ext}"`,
  ]

  for (let i = 0; i < totalChunks; i++) {
    const rawDur = i === totalChunks - 1 ? totalSec - i * safeSeg : safeSeg
    const dur = rawDur > 0 ? Number(rawDur.toFixed(3)) : safeSeg
    const segNum = String(i + 1).padStart(9, '0')
    lines.push(`#EXTINF:${dur},`)
    lines.push(`${hlsBaseUrl}${modifier}_${segNum}${ext}`)
  }

  lines.push('#EXT-X-ENDLIST')
  return lines.join('\n')
}

function formatVttTimestamp(seconds: number): string {
  const clamped = Math.max(0, seconds)
  const hrs = Math.floor(clamped / 3600)
  const mins = Math.floor((clamped % 3600) / 60)
  const secs = Math.floor(clamped % 60)
  const ms = Math.round((clamped - Math.floor(clamped)) * 1000)
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(3, '0')}`
}

/**
 * Generates dynamic WebVTT cues from live WordPress caption templates.
 * Updating a creator's name or site template updates every video retroactively at zero AWS cost.
 */
export function buildDynamicVtt(
  durationSec: number,
  introCaption: string,
  outroCaption: string
): string {
  const lines = ['WEBVTT', '']

  if (introCaption.trim()) {
    const introEnd = Math.min(6, Math.max(2, durationSec - 1))
    lines.push('1')
    lines.push(`${formatVttTimestamp(0.8)} --> ${formatVttTimestamp(introEnd)} line:86% position:50% align:center`)
    lines.push(introCaption.trim())
    lines.push('')
  }

  if (outroCaption.trim() && durationSec > 12) {
    const outroStart = Math.max(7, durationSec - 6)
    const outroEnd = Math.max(outroStart + 1, durationSec - 0.8)
    lines.push('2')
    lines.push(`${formatVttTimestamp(outroStart)} --> ${formatVttTimestamp(outroEnd)} line:86% position:50% align:center`)
    lines.push(outroCaption.trim())
    lines.push('')
  }

  return lines.join('\n')
}
