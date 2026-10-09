import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()

    // getSession() reads the locally available session.
    // It does not independently verify remote connectivity.
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession()

    if (sessionError) {
      console.error('[Supabase health check] Session error:', {
        name: sessionError.name,
        status: sessionError.status,
      })

      return NextResponse.json(
        { status: 'error', service: 'supabase' },
        { status: 503 },
      )
    }

    // Make a remote request that works for authenticated and
    // unauthenticated visitors. A missing user is not an error.
    const { error: userError } = await supabase.auth.getUser()

    if (
      userError &&
      userError.name !== 'AuthSessionMissingError'
    ) {
      console.error('[Supabase health check] Auth request failed:', {
        name: userError.name,
        status: userError.status,
        code: userError.code,
      })

      return NextResponse.json(
        { status: 'error', service: 'supabase' },
        { status: 503 },
      )
    }

    return NextResponse.json({
      status: 'ok',
      service: 'supabase',
      authenticated: Boolean(sessionData.session),
    })
  } catch (error) {
    console.error(
      '[Supabase health check] Unexpected failure:',
      error instanceof Error ? error.message : 'Unknown error',
    )

    return NextResponse.json(
      { status: 'error', service: 'supabase' },
      { status: 503 },
    )
  }
}
