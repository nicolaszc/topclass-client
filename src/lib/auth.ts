import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import type { NextResponse } from 'next/server'

export const SESSION_COOKIE_NAME = 'tc_session'
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14 // 14 days

export interface SessionPayload {
  uid: number
  email: string
  needsPasswordSetup?: boolean
  exp: number
}

function getSessionSecret(): string {
  return (
    process.env.MP_SESSION_SECRET ||
    process.env.MP_COMMERCE_SECRET ||
    'dev-fallback-session-secret-change-in-env'
  ).trim()
}

function sign(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url')
}

export function createSessionToken(data: Omit<SessionPayload, 'exp'>): string {
  const payload: SessionPayload = {
    uid: data.uid,
    email: data.email,
    needsPasswordSetup: Boolean(data.needsPasswordSetup),
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  }
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const signature = sign(encoded)
  return `${encoded}.${signature}`
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 2) return null

  const [encoded, receivedSig] = parts
  if (!encoded || !receivedSig) return null

  const expectedSig = sign(encoded)
  const expectedBuf = Buffer.from(expectedSig, 'utf8')
  const receivedBuf = Buffer.from(receivedSig, 'utf8')
  if (expectedBuf.length !== receivedBuf.length) return null
  if (!crypto.timingSafeEqual(expectedBuf, receivedBuf)) return null

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload
    if (!parsed || typeof parsed.uid !== 'number' || parsed.uid < 1) return null
    if (typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) return null
    return parsed
  } catch {
    return null
  }
}

export function setSessionCookie(
  res: NextResponse,
  data: Omit<SessionPayload, 'exp'>,
  hostname?: string
) {
  const token = createSessionToken(data)
  const isLocal = !hostname || hostname === 'localhost' || hostname.startsWith('127.')

  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: !isLocal,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
}

export async function getServerSession(): Promise<SessionPayload | null> {
  const store = await cookies()
  const raw = store.get(SESSION_COOKIE_NAME)?.value
  return verifySessionToken(raw)
}
