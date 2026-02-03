import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return NextResponse.json(
      { error: 'Server is missing Supabase environment variables.' },
      { status: 500 }
    )
  }

  // Common misconfig: service role key set to publishable/anon key.
  // New Supabase key formats typically look like:
  // - publishable/anon: sb_publishable_...
  // - service role:     sb_secret_...
  if (serviceRoleKey.startsWith('sb_publishable_')) {
    return NextResponse.json(
      {
        error:
          'SUPABASE_SERVICE_ROLE_KEY is set to a publishable (anon) key. Replace it with the service role (secret) key from Supabase Dashboard → Project Settings → API.',
      },
      { status: 500 }
    )
  }

  // Prefer token from JSON body (lets client omit cookies to avoid HTTP 431),
  // but also support Authorization header for compatibility.
  let token = ''
  try {
    const body = await req.json().catch(() => null)
    if (body && typeof body === 'object' && 'access_token' in body && typeof (body as any).access_token === 'string') {
      token = String((body as any).access_token).trim()
    }
  } catch {
    // ignore
  }

  if (!token) {
    const authHeader = req.headers.get('authorization') || ''
    token = authHeader.toLowerCase().startsWith('bearer ')
      ? authHeader.slice('bearer '.length)
      : ''
  }

  token = token.trim()

  if (!token) {
    return NextResponse.json({ error: 'Missing access token.' }, { status: 401 })
  }

  // Verify the caller is authenticated (using the access token)
  const supabaseUserClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  })

  const { data: userData, error: userError } = await supabaseUserClient.auth.getUser()
  if (userError || !userData.user) {
    return NextResponse.json({ error: 'Invalid or expired session.' }, { status: 401 })
  }

  const userId = userData.user.id

  // Perform deletion server-side with service role key (admin privileges)
  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  // Delete profile row (and any dependent rows if you have FK cascade)
  const { error: profileError } = await supabaseAdmin.from('profiles').delete().eq('user_id', userId)
  if (profileError) {
    return NextResponse.json(
      { error: `Failed to delete profile: ${profileError.message}` },
      { status: 500 }
    )
  }

  // Delete the auth user
  const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(userId)
  if (deleteError) {
    return NextResponse.json(
      { error: `Failed to delete account: ${deleteError.message}` },
      { status: 500 }
    )
  }

  return NextResponse.json({ ok: true })
}

