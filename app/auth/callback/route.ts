import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin, host } = new URL(request.url)
  const code = searchParams.get('code')
  const rawNext = searchParams.get('next') ?? '/'

  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/'

  const cookieStore = await cookies()
  const authCookies = cookieStore
    .getAll()
    .map(c => c.name)
    .filter(name => name.startsWith('sb-'))

  const isDev = process.env.NODE_ENV === 'development'

  const fail = (reason: string, detail?: string) => {
    console.error('[auth/callback] failed', {
      reason,
      detail,
      host,
      hasCode: Boolean(code),
      authCookies,
    })
    const url = new URL('/sign-in', origin)
    url.searchParams.set('error', 'auth_failed')
    if (isDev) url.searchParams.set('reason', reason)
    return NextResponse.redirect(url)
  }

  if (!code) {
    return fail(
      searchParams.get('error_code') ?? searchParams.get('error') ?? 'no_code',
      searchParams.get('error_description') ?? undefined
    )
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    return fail(
      error.code ?? `${error.name}_${error.status}`,
      `${error.status ?? ''} ${error.message}`
    )
  }

  return NextResponse.redirect(`${origin}${next}`)
}