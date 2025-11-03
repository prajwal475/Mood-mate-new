"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { supabase } from "./supabase"
import { useAuth } from "./auth-context"

export interface MoodData {
  mood: string
  intensity: number
  activities: string[]
  notes: string
  reason?: string
  positiveThought?: string
  moodColor?: string
  timestamp: Date
}

interface MoodContextType {
  currentMood: MoodData | null
  setMood: (mood: MoodData) => Promise<void>
  moodHistory: MoodData[]
  isLoading: boolean
  refreshMoodHistory: () => Promise<void>
}

const MoodContext = createContext<MoodContextType | undefined>(undefined)

export function MoodProvider({ children }: { children: React.ReactNode }) {
  const [currentMood, setCurrentMood] = useState<MoodData | null>(null)
  const [moodHistory, setMoodHistory] = useState<MoodData[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { user } = useAuth()

  // Load mood data from Supabase when user is available
  useEffect(() => {
    if (user) {
      refreshMoodHistory()
    }
  }, [user])

  const refreshMoodHistory = async () => {
    if (!user) return

    try {
      setIsLoading(true)
      const { data: moods, error } = await supabase
        .from('moods')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(30) // Get last 30 entries

      if (error) {
        console.error('Error loading mood history:', error)
        return
      }

      const moodData = moods?.map((mood) => ({
        mood: mood.mood,
        intensity: mood.intensity,
        activities: mood.activities || [],
        notes: mood.notes || '',
        reason: mood.reason || '',
        positiveThought: mood.positive_thought || '',
        moodColor: mood.mood_color || '',
        timestamp: new Date(mood.created_at),
      })) || []

      setMoodHistory(moodData)
    } catch (error) {
      console.error('Error refreshing mood history:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const setMood = async (mood: MoodData) => {
    if (!user) {
      throw new Error('User must be logged in to save mood')
    }

    try {
      setIsLoading(true)
      
      const { data: newMoodEntry, error } = await supabase
        .from('moods')
        .insert({
          user_id: user.id,
          mood: mood.mood,
          intensity: mood.intensity,
          activities: mood.activities,
          notes: mood.notes,
          reason: mood.reason,
          positive_thought: mood.positiveThought,
          mood_color: mood.moodColor,
          latitude: user.location?.latitude,
          longitude: user.location?.longitude,
        })
        .select()
        .single()

      if (error) {
        console.error('Error saving mood:', error)
        throw error
      }

      const newMood = {
        ...mood,
        timestamp: new Date(newMoodEntry.created_at),
      }

      setCurrentMood(newMood)
      
      // Refresh mood history to get the latest data
      await refreshMoodHistory()
    } catch (error) {
      console.error('Error setting mood:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <MoodContext.Provider value={{ 
      currentMood, 
      setMood, 
      moodHistory, 
      isLoading, 
      refreshMoodHistory 
    }}>
      {children}
    </MoodContext.Provider>
  )
}

export function useMood() {
  const context = useContext(MoodContext)
  if (context === undefined) {
    throw new Error("useMood must be used within MoodProvider")
  }
  return context
}
