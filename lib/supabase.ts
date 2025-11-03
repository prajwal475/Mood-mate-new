import { createClient } from '@supabase/supabase-js'

// Environment variables - Add these to your .env.local file
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

// Create Supabase client for client-side operations
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Create Supabase client for server-side operations (API routes)
export const createServerSupabaseClient = () => {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!, // Use service role key for server operations
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  )
}

// Database types based on our schema
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          language: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name: string
          language?: string
        }
        Update: {
          email?: string
          name?: string
          language?: string
        }
      }
      user_profiles: {
        Row: {
          id: string
          user_id: string
          age: number | null
          city: string | null
          favorite_food: string | null
          hobbies: string[] | null
          relaxation_places: string[] | null
          favorite_music: string | null
          general_mood: string | null
          check_in_frequency: 'daily' | 'weekly'
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          age?: number | null
          city?: string | null
          favorite_food?: string | null
          hobbies?: string[] | null
          relaxation_places?: string[] | null
          favorite_music?: string | null
          general_mood?: string | null
          check_in_frequency?: 'daily' | 'weekly'
        }
        Update: {
          age?: number | null
          city?: string | null
          favorite_food?: string | null
          hobbies?: string[] | null
          relaxation_places?: string[] | null
          favorite_music?: string | null
          general_mood?: string | null
          check_in_frequency?: 'daily' | 'weekly'
        }
      }
      user_locations: {
        Row: {
          id: string
          user_id: string
          latitude: number | null
          longitude: number | null
          city: string | null
          state: string | null
          country: string
          is_current: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          latitude?: number | null
          longitude?: number | null
          city?: string | null
          state?: string | null
          country?: string
          is_current?: boolean
        }
        Update: {
          latitude?: number | null
          longitude?: number | null
          city?: string | null
          state?: string | null
          country?: string
          is_current?: boolean
        }
      }
      moods: {
        Row: {
          id: string
          user_id: string
          mood: string
          intensity: number
          activities: string[] | null
          notes: string | null
          reason: string | null
          positive_thought: string | null
          mood_color: string | null
          latitude: number | null
          longitude: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          mood: string
          intensity: number
          activities?: string[] | null
          notes?: string | null
          reason?: string | null
          positive_thought?: string | null
          mood_color?: string | null
          latitude?: number | null
          longitude?: number | null
        }
        Update: {
          mood?: string
          intensity?: number
          activities?: string[] | null
          notes?: string | null
          reason?: string | null
          positive_thought?: string | null
          mood_color?: string | null
          latitude?: number | null
          longitude?: number | null
        }
      }
      user_preferences: {
        Row: {
          id: string
          user_id: string
          preference_type: string
          preference_value: string
          score: number
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          preference_type: string
          preference_value: string
          score?: number
        }
        Update: {
          preference_type?: string
          preference_value?: string
          score?: number
        }
      }
      recommendation_history: {
        Row: {
          id: string
          user_id: string
          mood_id: string | null
          recommendation_type: string
          title: string
          description: string | null
          external_link: string | null
          rating: number | null
          was_clicked: boolean
          was_liked: boolean | null
          created_at: string
        }
        Insert: {
          user_id: string
          mood_id?: string | null
          recommendation_type: string
          title: string
          description?: string | null
          external_link?: string | null
          rating?: number | null
          was_clicked?: boolean
          was_liked?: boolean | null
        }
        Update: {
          recommendation_type?: string
          title?: string
          description?: string | null
          external_link?: string | null
          rating?: number | null
          was_clicked?: boolean
          was_liked?: boolean | null
        }
      }
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']