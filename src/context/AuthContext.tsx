"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { isSupabaseConfigured } from "@/lib/supabase"

export interface AuthContextType {
  user: { id: string; email: string } | null
  isSupabaseConfigured: boolean
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null)

  // TODO(Yatharth): wire Supabase auth session + providers (Phase 2).
  // This is intentionally a no-op stub until Supabase credentials are configured.
  const signIn = async () => {
    if (!isSupabaseConfigured) {
      console.warn("[Auth] Supabase not configured — sign-in is a stub")
      return
    }
    throw new Error("sign-in not implemented yet")
  }

  const signOut = async () => {
    setUser(null)
  }

  useEffect(() => {
    // Persist/restore session here once Supabase auth is wired.
  }, [])

  return (
    <AuthContext.Provider value={{ user, isSupabaseConfigured, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}