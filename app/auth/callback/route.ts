// import { createClient } from '@/lib/supabase/server'
// import { NextResponse } from 'next/server'

// export async function GET(request: Request) {
//   const { searchParams, origin } = new URL(request.url)
//   const code = searchParams.get('code')
//   const rawNext = searchParams.get('next') ?? '/'

//   // 🚨 Prevent open redirect: only allow relative paths starting with "/"
//   // and not protocol-relative ("//evil.com")
//   const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/'

//   if (code) {
//     const supabase = await createClient()
//     const { error } = await supabase.auth.exchangeCodeForSession(code)
//     if (!error) {
//       return NextResponse.redirect(`${origin}${next}`)
//     }
//   }

//   return NextResponse.redirect(`${origin}/sign-in?error=auth_failed`)
// }

import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers' // ▶ CHANGED
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin, host } = new URL(request.url) // ▶ CHANGED
  const code = searchParams.get('code')
  const rawNext = searchParams.get('next') ?? '/'

  // 🚨 Prevent open redirect: only allow relative paths starting with "/"
  // and not protocol-relative ("//evil.com")
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/'

  // ▶ CHANGED: record cookie NAMES only (never values) for debugging
  const cookieStore = await cookies()
  const authCookies = cookieStore
    .getAll()
    .map(c => c.name)
    .filter(name => name.startsWith('sb-'))

  // ▶ CHANGED: every failure now says why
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
    url.searchParams.set('reason', reason)
    return NextResponse.redirect(url)
  }

  // ▶ CHANGED: Supabase sends error params instead of a code when it fails
  if (!code) {
    return fail(
      searchParams.get('error_code') ?? searchParams.get('error') ?? 'no_code',
      searchParams.get('error_description') ?? undefined
    )
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  // ▶ CHANGED
  if (error) {
    return fail(
      error.code ?? `${error.name}_${error.status}`,
      `${error.status ?? ''} ${error.message}`
    )
  }

  return NextResponse.redirect(`${origin}${next}`)
}