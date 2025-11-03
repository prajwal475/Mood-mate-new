"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { supabase } from "./supabase"
import type { User as SupabaseUser, Session } from '@supabase/supabase-js'

interface UserProfile {
  name?: string
  age?: number
  city?: string
  favoriteFood?: string
  hobbies?: string[]
  relaxationPlaces?: string[]
  favoriteMusic?: string
  generalMood?: string
  checkInFrequency?: "daily" | "weekly"
}

interface User {
  id: string
  email: string
  name: string
  language: string
  profile?: UserProfile
  location?: {
    latitude: number
    longitude: number
    city: string
  }
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
  updateLocation: (location: User["location"]) => void
  updateLanguage: (language: string) => void
  updateProfile: (profile: UserProfile) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchUserData(session.user)
      } else {
        setIsLoading(false)
      }
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          await fetchUserData(session.user)
        } else {
          setUser(null)
          setIsLoading(false)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const fetchUserData = async (supabaseUser: SupabaseUser) => {
    try {
      // Get user profile
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', supabaseUser.id)
        .single()

      // Get current location
      const { data: location } = await supabase
        .from('user_locations')
        .select('*')
        .eq('user_id', supabaseUser.id)
        .eq('is_current', true)
        .single()

      // Get user data
      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('id', supabaseUser.id)
        .single()

      const userObj: User = {
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        name: userData?.name || supabaseUser.user_metadata?.name || supabaseUser.email?.split('@')[0] || '',
        language: userData?.language || 'en',
        profile: profile || undefined,
        location: location ? {
          latitude: location.latitude,
          longitude: location.longitude,
          city: location.city || ''
        } : undefined
      }

      setUser(userObj)
    } catch (error) {
      console.error('Error fetching user data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        throw error
      }

      // User data will be set by the auth state change listener
      return data
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  const signup = async (email: string, password: string, name: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name
          }
        }
      })

      if (error) {
        throw error
      }

      return data
    } catch (error) {
      console.error('Signup error:', error)
      throw error
    }
  }

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        throw error
      }
      setUser(null)
    } catch (error) {
      console.error('Logout error:', error)
      throw error
    }
  }

  const updateLocation = async (location: User["location"]) => {
    if (user && location) {
      try {
        const { error } = await supabase
          .from('user_locations')
          .upsert({
            user_id: user.id,
            latitude: location.latitude,
            longitude: location.longitude,
            city: location.city,
            is_current: true
          })

        if (error) {
          throw error
        }

        const updatedUser = { ...user, location }
        setUser(updatedUser)
      } catch (error) {
        console.error('Update location error:', error)
      }
    }
  }

  const updateLanguage = async (language: string) => {
    if (user) {
      try {
        const { error } = await supabase
          .from('users')
          .update({ language })
          .eq('id', user.id)

        if (error) {
          throw error
        }

        const updatedUser = { ...user, language }
        setUser(updatedUser)
      } catch (error) {
        console.error('Update language error:', error)
      }
    }
  }

  const updateProfile = async (profile: UserProfile) => {
    if (user) {
      try {
        const { error } = await supabase
          .from('user_profiles')
          .upsert({
            user_id: user.id,
            ...profile
          })

        if (error) {
          throw error
        }

        const updatedUser = { ...user, profile: { ...user.profile, ...profile } }
        setUser(updatedUser)
      } catch (error) {
        console.error('Update profile error:', error)
        throw error
      }
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, signup, logout, updateLocation, updateLanguage, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
