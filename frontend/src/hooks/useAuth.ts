import { useContext } from 'react'
import { AuthContext, User } from '../context/AuthContext'

export function useAuth() {
  const context = useContext(AuthContext)
  
  return {
    user: context.user,
    token: context.token,
    loading: context.loading,
    error: context.error,
    login: context.login,
    logout: context.logout,
    refetchUser: context.refetchUser,
    isAuthenticated: !!context.user && !!context.token,
    isLoading: context.loading
  }
}