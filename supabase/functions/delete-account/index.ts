import { createClient, type SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const maxAuthenticationAgeSeconds = 5 * 60

function respond(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function getAuthenticationTime(token: string): number | null {
  try {
    const encoded = token.split('.')[1]
    if (!encoded) return null
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const payload = JSON.parse(atob(padded)) as { auth_time?: unknown }
    return typeof payload.auth_time === 'number' ? payload.auth_time : null
  } catch {
    return null
  }
}

async function listUserFiles(admin: SupabaseClient, folder: string): Promise<string[]> {
  const bucket = admin.storage.from('crop-reports')
  const files: string[] = []

  for (let offset = 0; ; offset += 100) {
    const { data, error } = await bucket.list(folder, { limit: 100, offset })
    if (error) throw new Error('Could not inspect private storage before account deletion.')

    for (const entry of data ?? []) {
      const path = `${folder}/${entry.name}`
      if (entry.id === null) files.push(...await listUserFiles(admin, path))
      else files.push(path)
    }

    if (!data || data.length < 100) break
  }

  return files
}

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (request.method !== 'POST') return respond({ error: 'Method not allowed.' }, 405)

  const authorization = request.headers.get('Authorization')
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1]
  if (!token) return respond({ error: 'A valid signed-in session is required.' }, 401)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error('delete-account is missing required server-side Supabase configuration.')
    return respond({ error: 'Account deletion is not configured.' }, 503)
  }

  const callerClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data: { user }, error: authError } = await callerClient.auth.getUser(token)
  if (authError || !user) return respond({ error: 'A valid signed-in session is required.' }, 401)

  const authenticatedAt = getAuthenticationTime(token)
  const authAge = authenticatedAt === null ? Number.POSITIVE_INFINITY : Date.now() / 1000 - authenticatedAt
  if (authAge < 0 || authAge > maxAuthenticationAgeSeconds) {
    return respond({ error: 'Sign in again before deleting your account.' }, 403)
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  let phase: 'storage_cleanup' | 'auth_deletion' = 'storage_cleanup'
  try {
    const filePaths = await listUserFiles(admin, user.id)
    for (let offset = 0; offset < filePaths.length; offset += 100) {
      const { error } = await admin.storage.from('crop-reports').remove(filePaths.slice(offset, offset + 100))
      if (error) throw new Error('Could not remove private files before account deletion.')
    }

    const remainingFiles = await listUserFiles(admin, user.id)
    if (remainingFiles.length > 0) throw new Error('Private files remain after the deletion request.')

    phase = 'auth_deletion'
    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id)
    if (deleteError) throw new Error('Supabase Auth could not delete the account.')

    return respond({ deleted: true, removedStorageObjects: filePaths.length })
  } catch (error) {
    console.error(`delete-account failed during ${phase}.`)
    return respond({
      error: error instanceof Error ? error.message : 'Account deletion failed.',
      phase,
    }, 500)
  }
})
