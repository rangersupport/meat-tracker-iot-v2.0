import { createClient } from "@supabase/supabase-js"

/**
 * Thrown when Supabase env vars are missing or invalid, or when a client
 * is used in the wrong runtime (e.g. admin client in the browser).
 */
export class SupabaseConfigError extends Error {
  /**
   * @param {string} message
   */
  constructor(message) {
    super(message)
    this.name = "SupabaseConfigError"
  }
}

/**
 * @returns {{ url: string, anonKey: string }}
 */
function getPublicConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || String(url).trim() === "") {
    throw new SupabaseConfigError(
      "NEXT_PUBLIC_SUPABASE_URL is missing or empty. Add it to .env.local.",
    )
  }

  if (!anonKey || String(anonKey).trim() === "") {
    throw new SupabaseConfigError(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY is missing or empty. Add it to .env.local.",
    )
  }

  return { url: String(url).trim(), anonKey: String(anonKey).trim() }
}

/**
 * Public Supabase client (anon key). Safe for browser and server when using RLS.
 * Use in Client Components or anywhere you respect user/session policies.
 *
 * @param {import("@supabase/supabase-js").SupabaseClientOptions} [options] — merged into default client options
 * @returns {import("@supabase/supabase-js").SupabaseClient}
 */
export function createSupabaseClient(options = {}) {
  try {
    const { url, anonKey } = getPublicConfig()

    return createClient(url, anonKey, {
      auth: {
        persistSession: typeof window !== "undefined",
        autoRefreshToken: typeof window !== "undefined",
        detectSessionInUrl: typeof window !== "undefined",
      },
      ...options,
    })
  } catch (err) {
    if (err instanceof SupabaseConfigError) throw err
    const message = err instanceof Error ? err.message : String(err)
    throw new SupabaseConfigError(`Failed to create Supabase client: ${message}`)
  }
}

/** @type {import("@supabase/supabase-js").SupabaseClient | null} */
let browserClientSingleton = null

/**
 * Single browser instance (avoids multiple GoTrue clients in React Strict Mode refreshes).
 * Call only from Client Components or client-side code.
 *
 * @returns {import("@supabase/supabase-js").SupabaseClient}
 */
export function getSupabaseBrowserClient() {
  if (typeof window === "undefined") {
    throw new SupabaseConfigError(
      "getSupabaseBrowserClient() can only be used in the browser. On the server, use createSupabaseClient() with @supabase/ssr or a per-request client.",
    )
  }
  if (!browserClientSingleton) {
    browserClientSingleton = createSupabaseClient()
  }
  return browserClientSingleton
}

/**
 * Service-role client: bypasses RLS. NEVER import or call from Client Components.
 * Requires SUPABASE_SERVICE_ROLE_KEY in server environment only.
 *
 * @param {import("@supabase/supabase-js").SupabaseClientOptions} [options]
 * @returns {import("@supabase/supabase-js").SupabaseClient}
 */
export function createSupabaseAdminClient(options = {}) {
  if (typeof window !== "undefined") {
    throw new SupabaseConfigError(
      "createSupabaseAdminClient() must not run in the browser. Use it only in Route Handlers, Server Actions, or server-only modules.",
    )
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceRoleKey || String(serviceRoleKey).trim() === "") {
    throw new SupabaseConfigError(
      "SUPABASE_SERVICE_ROLE_KEY is missing or empty. Add the service_role key (server-only) to your environment — never NEXT_PUBLIC_*.",
    )
  }

  try {
    const { url } = getPublicConfig()
    return createClient(url, String(serviceRoleKey).trim(), {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      ...options,
    })
  } catch (err) {
    if (err instanceof SupabaseConfigError) throw err
    const message = err instanceof Error ? err.message : String(err)
    throw new SupabaseConfigError(`Failed to create Supabase admin client: ${message}`)
  }
}

/**
 * Server-only client for `/api/weight`: uses service role when set (recommended for ESP32),
 * otherwise the anon key so the route still works if RLS allows the operation.
 *
 * @param {import("@supabase/supabase-js").SupabaseClientOptions} [options]
 * @returns {import("@supabase/supabase-js").SupabaseClient}
 */
export function createSupabaseForWeightApi(options = {}) {
  if (typeof window !== "undefined") {
    throw new SupabaseConfigError("createSupabaseForWeightApi() is server-only.")
  }
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (serviceRoleKey) {
    const { url } = getPublicConfig()
    return createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      ...options,
    })
  }
  return createSupabaseClient({
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    ...options,
  })
}
