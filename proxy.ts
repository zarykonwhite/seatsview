// import { createServerClient } from '@supabase/ssr'
// import { NextResponse, type NextRequest } from 'next/server'

// export async function proxy(request: NextRequest) {
//   // Skip auth callback entirely — PKCE verifier must not be touched
//   if (request.nextUrl.pathname.startsWith('/auth/callback')) {
//     return NextResponse.next()
//   }

//   let response = NextResponse.next({ request })

//   const supabase = createServerClient(
//     process.env.NEXT_PUBLIC_SUPABASE_URL!,
//     process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
//     {
//       cookies: {
//         getAll() {
//           return request.cookies.getAll()
//         },
//         setAll(cookiesToSet) {
//           cookiesToSet.forEach(({ name, value, options }) => {
//             request.cookies.set(name, value)
//             response.cookies.set(name, value, options)
//           })
//         },
//       },
//     }
//   )

//   const { data: { user } } = await supabase.auth.getUser()

//   const protectedPaths = ['/add', '/profile', '/admin']
//   const isProtected = protectedPaths.some(p => request.nextUrl.pathname.startsWith(p))

//   if (isProtected && !user) {
//     const signInUrl = new URL('/sign-in', request.url)
//     signInUrl.searchParams.set('next', request.nextUrl.pathname + request.nextUrl.search)
//     return NextResponse.redirect(signInUrl)
//   }

//   return response
// }

// export const config = {
//   matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
// }

import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  // Skip auth callback entirely — PKCE verifier must not be touched
  if (request.nextUrl.pathname.startsWith('/auth/callback')) {
    return NextResponse.next()
  }

  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value)
          })
          // ▶ CHANGED: rebuild the response so pages see the refreshed cookies
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  const protectedPaths = ['/add', '/profile', '/admin']
  const isProtected = protectedPaths.some(p => request.nextUrl.pathname.startsWith(p))

  if (isProtected && !user) {
    const signInUrl = new URL('/sign-in', request.url)
    signInUrl.searchParams.set('next', request.nextUrl.pathname + request.nextUrl.search)
    // ▶ CHANGED: keep any cookie updates (e.g. stale session removal)
    const redirect = NextResponse.redirect(signInUrl)
    response.cookies.getAll().forEach(cookie => redirect.cookies.set(cookie))
    return redirect
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}