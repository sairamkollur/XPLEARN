import { 
  createContext, 
  useState, 
  useEffect, 
  useCallback, 
  useMemo, 
  ReactNode, 
  useContext 
} from 'react'
import apiClient from '../api/client'

// ✅ COMPLETE USER TYPE (matches backend)
export interface User {
  id: string
  email: string
  username: string
  total_xp: number
  level: number
  streak_count: number
  avatar?: string
}

interface AuthState {
  user: User | null
  token: string | null
  loading: boolean
  error: string | null
}

interface AuthContextType {
  user: User | null
  token: string | null
  loading: boolean
  error: string | null
  login: (user: User, token: string) => void
  logout: () => void
  refetchUser: () => void
}

// ✅ TYPE-SAFE DEFAULTS
const defaultAuthState: AuthContextType = {
  user: null,
  token: null,
  loading: true,
  error: null,
  login: () => {},
  logout: () => {},
  refetchUser: () => {}
}

export const AuthContext = createContext<AuthContextType>(defaultAuthState)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    loading: true,
    error: null
  })

  // ✅ PERSISTENT STORAGE KEYS
  const STORAGE_KEYS = {
    user: 'xplearn_user',
    token: 'xplearn_token'
  } as const

  // ✅ SECURE STORAGE HELPERS
  const getStoredData = useCallback((): { user: User | null; token: string | null } => {
    try {
      const userStr = localStorage.getItem(STORAGE_KEYS.user)
      const token = localStorage.getItem(STORAGE_KEYS.token)
      
      if (!userStr || !token) return { user: null, token: null }
      
      const user: User = JSON.parse(userStr)
      return { user, token }
    } catch (error) {
      // Clear corrupt data
      localStorage.removeItem(STORAGE_KEYS.user)
      localStorage.removeItem(STORAGE_KEYS.token)
      return { user: null, token: null }
    }
  }, [])

  const saveToStorage = useCallback((user: User, token: string) => {
    try {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user))
      localStorage.setItem(STORAGE_KEYS.token, token)
    } catch (error) {
      console.error('Failed to save auth data:', error)
    }
  }, [])

  const clearStorage = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.user)
    localStorage.removeItem(STORAGE_KEYS.token)
  }, [])

  // ✅ LOGIN FUNCTION
  const login = useCallback((userData: User, tokenData: string) => {
    saveToStorage(userData, tokenData)
    setState({ user: userData, token: tokenData, loading: false, error: null })
    
    // ✅ SYNC WITH API CLIENT
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${tokenData}`
    
    toast.success('Welcome back! 🎉')
  }, [saveToStorage])

  // ✅ LOGOUT FUNCTION
  const logout = useCallback(() => {
    clearStorage()
    setState({ user: null, token: null, loading: false, error: null })
    
    // ✅ CLEAR API CLIENT
    delete apiClient.defaults.headers.common['Authorization']
    
    toast.success('See you soon! 👋')
  }, [clearStorage])

  // ✅ REFETCH USER (for profile updates)
  const refetchUser = useCallback(async () => {
    if (!state.user?.id || !state.token) return
    
    try {
      setState(prev => ({ ...prev, loading: true }))
      // Update user from profile API
      const res = await apiClient.get(`/auth/profile/${state.user.id}`)
      const updatedUser = res.data
      saveToStorage(updatedUser, state.token!)
      setState({ user: updatedUser, token: state.token, loading: false, error: null })
    } catch (error) {
      console.error('Failed to refetch user:', error)
      logout()
    }
  }, [state.user?.id, state.token, saveToStorage, logout])

  // ✅ INITIAL LOAD
  useEffect(() => {
    const { user, token } = getStoredData()
    
    if (user && token) {
      // ✅ VALIDATE TOKEN WITH API
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      // Quick token validation
      apiClient.get('/auth/me')
        .then((res) => {
          login(res.data.user, token)
        })
        .catch(() => {
          // Invalid token - clear
          clearStorage()
          setState({ user: null, token: null, loading: false, error: null })
        })
    } else {
      setState({ user: null, token: null, loading: false, error: null })
    }
  }, [])

  // ✅ MEMOIZED VALUE
  const value = useMemo(() => ({
    user: state.user,
    token: state.token,
    loading: state.loading,
    error: state.error,
    login,
    logout,
    refetchUser
  }), [state.user, state.token, state.loading, state.error, login, logout, refetchUser])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}