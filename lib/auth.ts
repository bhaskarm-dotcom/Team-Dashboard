import { cache } from './cache'

// API Configuration
const PM_API_BASE_URL = process.env.PM_API_BASE_URL || 'https://whitelabeliqpm.whitelabeliq.net'
const PM_LOGIN_EMAIL = process.env.PM_LOGIN_EMAIL || 'bhaskarm@whitelabeliq.com'
const PM_LOGIN_PASSWORD = process.env.PM_LOGIN_PASSWORD || 'Orbit@_2026'

// Cache keys
const TOKEN_CACHE_KEY = 'pm-auth-token'
const TOKEN_VERIFICATION_CACHE_KEY = 'pm-token-verification'
const USER_DATA_CACHE_KEY = 'pm-user-data'

// Cache TTLs (in seconds)
const TOKEN_CACHE_TTL = 3600 // 1 hour (tokens typically last longer, but we'll verify before use)
const TOKEN_VERIFICATION_CACHE_TTL = 60 // 1 minute - cache verification result briefly
const USER_DATA_CACHE_TTL = 60 // 1 minute - cache user data briefly

interface LoginResponse {
  status: boolean
  code: number
  message: string
  data: {
    access_token: string
  }
}

interface TokenCacheEntry {
  token: string
  timestamp: number
}

interface UserData {
  workspace_id: string
  default_workspace_id: string
  accessibleWorkspaces: Array<{ id: string }>
}

interface UserApiResponse {
  status: boolean
  code: number
  message: string
  data: {
    user: {
      workspace_id: string
      default_workspace_id: string
      accessibleWorkspaces: Array<{ id: string }>
    }
  }
}

/**
 * Performs login and retrieves access token
 */
async function login(): Promise<string> {
  const loginUrl = `${PM_API_BASE_URL}/api/v1/login`
  
  console.log('🔐 [AUTH] Starting login process...', { loginUrl, email: PM_LOGIN_EMAIL })
  
  try {
    const response = await fetch(loginUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        email: PM_LOGIN_EMAIL,
        password: PM_LOGIN_PASSWORD,
      }),
      signal: AbortSignal.timeout(10000), // 10 second timeout
    })

    console.log('🔐 [AUTH] Login response status:', response.status, response.statusText)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ [AUTH] Login failed with status:', response.status, 'Response:', errorText.substring(0, 200))
      throw new Error(`Login failed: ${response.status} ${response.statusText}`)
    }

    const data: LoginResponse = await response.json()
    console.log('🔐 [AUTH] Login response data:', { 
      status: data.status, 
      code: data.code, 
      message: data.message,
      hasToken: !!data.data?.access_token 
    })
    
    if (!data.status || !data.data?.access_token) {
      console.error('❌ [AUTH] Invalid login response format:', data)
      throw new Error(`Login failed: ${data.message || 'Invalid response format'}`)
    }

    const token = data.data.access_token
    console.log('🔐 [AUTH] Token received, length:', token.length, 'First 20 chars:', token.substring(0, 20) + '...')
    
    // Store token in cache
    cache.set(TOKEN_CACHE_KEY, { token, timestamp: Date.now() }, TOKEN_CACHE_TTL)
    
    // Clear verification cache when we get a new token
    cache.invalidate(TOKEN_VERIFICATION_CACHE_KEY)
    
    console.log('✅ [AUTH] Successfully logged in and cached access token')
    return token
  } catch (error) {
    console.error('❌ [AUTH] Login error:', error)
    throw error
  }
}

/**
 * Fetches user data from the API and caches it
 */
async function fetchUserData(token: string): Promise<UserData | null> {
  const verifyUrl = `${PM_API_BASE_URL}/api/v1/user`
  
  console.log('👤 [AUTH] Fetching user data...', { verifyUrl })
  
  try {
    const response = await fetch(verifyUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      signal: AbortSignal.timeout(5000), // 5 second timeout
    })

    console.log('👤 [AUTH] User data response status:', response.status, response.statusText)

    if (!response.ok || response.status !== 200) {
      const errorText = await response.text()
      console.error('❌ [AUTH] User data fetch failed:', response.status, 'Response:', errorText.substring(0, 200))
      return null
    }

    const data: UserApiResponse = await response.json()
    console.log('👤 [AUTH] User data response:', { 
      status: data.status, 
      code: data.code,
      hasUser: !!data.data?.user,
      workspaceId: data.data?.user?.workspace_id,
      defaultWorkspaceId: data.data?.user?.default_workspace_id,
      accessibleWorkspacesCount: data.data?.user?.accessibleWorkspaces?.length || 0
    })
    
    if (!data.status || !data.data?.user) {
      console.error('❌ [AUTH] Invalid user data response format:', data)
      return null
    }

    const userData: UserData = {
      workspace_id: data.data.user.workspace_id || data.data.user.default_workspace_id,
      default_workspace_id: data.data.user.default_workspace_id,
      accessibleWorkspaces: data.data.user.accessibleWorkspaces || [],
    }

    console.log('👤 [AUTH] Parsed user data:', {
      workspace_id: userData.workspace_id,
      default_workspace_id: userData.default_workspace_id,
      accessibleWorkspaces: userData.accessibleWorkspaces.map(ws => ws.id)
    })

    // Cache user data
    cache.set(USER_DATA_CACHE_KEY, userData, USER_DATA_CACHE_TTL)
    console.log('✅ [AUTH] User data cached successfully')
    
    return userData
  } catch (error) {
    console.error('❌ [AUTH] User data fetch error:', error)
    return null
  }
}

/**
 * Verifies if a token is valid by calling the user endpoint
 * Also fetches and caches user data during verification
 */
async function verifyToken(token: string): Promise<boolean> {
  // Check verification cache first
  const cachedVerification = cache.get<boolean>(TOKEN_VERIFICATION_CACHE_KEY)
  if (cachedVerification !== null) {
    return cachedVerification
  }

  // Fetch user data (this also verifies the token)
  const userData = await fetchUserData(token)
  const isValid = userData !== null
  
  // Cache verification result
  cache.set(TOKEN_VERIFICATION_CACHE_KEY, isValid, TOKEN_VERIFICATION_CACHE_TTL)
  
  return isValid
}

/**
 * Gets a valid token, verifying it first and re-logging in if expired
 */
export async function getValidToken(): Promise<string> {
  console.log('🔑 [AUTH] Getting valid token...')
  
  // Try to get cached token
  const cached = cache.get<TokenCacheEntry>(TOKEN_CACHE_KEY)
  
  if (cached && cached.token) {
    console.log('🔑 [AUTH] Found cached token, verifying...')
    // Verify the token is still valid
    const isValid = await verifyToken(cached.token)
    
    if (isValid) {
      console.log('✅ [AUTH] Cached token is valid, using it')
      return cached.token
    } else {
      console.log('⚠️  [AUTH] Cached token is invalid, re-authenticating...')
      // Token is invalid, clear cache and re-login
      cache.invalidate(TOKEN_CACHE_KEY)
      cache.invalidate(TOKEN_VERIFICATION_CACHE_KEY)
    }
  } else {
    console.log('🔑 [AUTH] No cached token found')
  }
  
  // No valid token in cache, perform login
  console.log('🔐 [AUTH] No valid token found, performing login...')
  return await login()
}

/**
 * Gets user data from cache or fetches it if not available
 */
export async function getUserData(): Promise<UserData | null> {
  // Check cache first
  const cached = cache.get<UserData>(USER_DATA_CACHE_KEY)
  if (cached) {
    return cached
  }

  // Get valid token and fetch user data
  try {
    const token = await getValidToken()
    return await fetchUserData(token)
  } catch (error) {
    console.error('Error getting user data:', error)
    return null
  }
}

/**
 * Gets the current workspace_id from user data
 */
export async function getWorkspaceId(): Promise<string> {
  console.log('🏢 [AUTH] Getting workspace_id...')
  const userData = await getUserData()
  if (!userData) {
    console.error('❌ [AUTH] Unable to fetch user data. Cannot determine workspace_id.')
    throw new Error('Unable to fetch user data. Cannot determine workspace_id.')
  }
  const workspaceId = userData.workspace_id || userData.default_workspace_id
  console.log('✅ [AUTH] Workspace ID:', workspaceId)
  return workspaceId
}

/**
 * Gets all accessible workspace IDs for the POST body
 */
export async function getAccessibleWorkspaceIds(): Promise<string[]> {
  console.log('🏢 [AUTH] Getting accessible workspace IDs...')
  const userData = await getUserData()
  if (!userData || !userData.accessibleWorkspaces || userData.accessibleWorkspaces.length === 0) {
    console.log('⚠️  [AUTH] No accessible workspaces found, using default workspace_id')
    // Fallback to default workspace_id if accessibleWorkspaces is empty
    const workspaceId = await getWorkspaceId()
    console.log('✅ [AUTH] Using single workspace ID:', workspaceId)
    return [workspaceId]
  }
  const workspaceIds = userData.accessibleWorkspaces.map(ws => ws.id)
  console.log('✅ [AUTH] Accessible workspace IDs:', workspaceIds)
  return workspaceIds
}

/**
 * Clears the authentication token cache (useful for manual refresh)
 */
export function clearAuthCache(): void {
  cache.invalidate(TOKEN_CACHE_KEY)
  cache.invalidate(TOKEN_VERIFICATION_CACHE_KEY)
  cache.invalidate(USER_DATA_CACHE_KEY)
  console.log('🗑️  Authentication cache cleared')
}

