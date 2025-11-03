/**
 * Data Migration Utility for MoodMate
 * Migrates data from localStorage to Supabase database
 */

import { supabase } from './supabase'

interface LocalStorageUser {
  id: string
  email: string
  name: string
  language: string
  profile?: {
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
  location?: {
    latitude: number
    longitude: number
    city: string
  }
}

interface LocalStorageMood {
  mood: string
  intensity: number
  activities: string[]
  notes: string
  reason?: string
  positiveThought?: string
  moodColor?: string
  timestamp: string | Date
}

export class DataMigration {
  /**
   * Check if there's data to migrate from localStorage
   */
  static hasLocalData(): boolean {
    const userData = localStorage.getItem('user')
    const moodHistory = localStorage.getItem('moodHistory')
    return !!(userData || moodHistory)
  }

  /**
   * Get local data summary
   */
  static getLocalDataSummary(): {
    hasUser: boolean
    hasMoods: boolean
    moodCount: number
    userEmail?: string
  } {
    const userData = localStorage.getItem('user')
    const moodHistory = localStorage.getItem('moodHistory')
    
    let user: LocalStorageUser | null = null
    let moods: LocalStorageMood[] = []

    try {
      if (userData) {
        user = JSON.parse(userData)
      }
      if (moodHistory) {
        moods = JSON.parse(moodHistory)
      }
    } catch (error) {
      console.error('Error parsing local data:', error)
    }

    return {
      hasUser: !!user,
      hasMoods: moods.length > 0,
      moodCount: moods.length,
      userEmail: user?.email
    }
  }

  /**
   * Migrate all data from localStorage to Supabase
   */
  static async migrateAllData(): Promise<{
    success: boolean
    migratedUser?: boolean
    migratedMoods?: number
    errors?: string[]
  }> {
    const errors: string[] = []
    let migratedUser = false
    let migratedMoods = 0

    try {
      // Check if user is authenticated
      const { data: { user: currentUser }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !currentUser) {
        errors.push('User must be authenticated to migrate data')
        return { success: false, errors }
      }

      console.log('Starting data migration for user:', currentUser.id)

      // Migrate user profile data
      const userMigrationResult = await this.migrateUserProfile(currentUser.id)
      if (userMigrationResult.success) {
        migratedUser = true
      } else {
        errors.push(...(userMigrationResult.errors || []))
      }

      // Migrate mood history
      const moodMigrationResult = await this.migrateMoodHistory(currentUser.id)
      if (moodMigrationResult.success) {
        migratedMoods = moodMigrationResult.count || 0
      } else {
        errors.push(...(moodMigrationResult.errors || []))
      }

      // Clear localStorage after successful migration
      if (errors.length === 0) {
        this.clearLocalData()
      }

      return {
        success: errors.length === 0,
        migratedUser,
        migratedMoods,
        errors: errors.length > 0 ? errors : undefined
      }

    } catch (error) {
      console.error('Migration error:', error)
      errors.push(`Unexpected error: ${error}`)
      return { success: false, errors }
    }
  }

  /**
   * Migrate user profile from localStorage
   */
  private static async migrateUserProfile(userId: string): Promise<{
    success: boolean
    errors?: string[]
  }> {
    const errors: string[] = []

    try {
      const userData = localStorage.getItem('user')
      if (!userData) {
        return { success: true } // No user data to migrate
      }

      const localUser: LocalStorageUser = JSON.parse(userData)

      // Update users table
      if (localUser.name || localUser.language) {
        const { error: userError } = await supabase
          .from('users')
          .update({
            name: localUser.name,
            language: localUser.language || 'en'
          })
          .eq('id', userId)

        if (userError) {
          errors.push(`User update error: ${userError.message}`)
        }
      }

      // Migrate profile data
      if (localUser.profile) {
        const { error: profileError } = await supabase
          .from('user_profiles')
          .upsert({
            user_id: userId,
            age: localUser.profile.age,
            city: localUser.profile.city,
            favorite_food: localUser.profile.favoriteFood,
            hobbies: localUser.profile.hobbies,
            relaxation_places: localUser.profile.relaxationPlaces,
            favorite_music: localUser.profile.favoriteMusic,
            general_mood: localUser.profile.generalMood,
            check_in_frequency: localUser.profile.checkInFrequency || 'daily'
          })

        if (profileError) {
          errors.push(`Profile migration error: ${profileError.message}`)
        }
      }

      // Migrate location data
      if (localUser.location) {
        const { error: locationError } = await supabase
          .from('user_locations')
          .upsert({
            user_id: userId,
            latitude: localUser.location.latitude,
            longitude: localUser.location.longitude,
            city: localUser.location.city,
            is_current: true
          })

        if (locationError) {
          errors.push(`Location migration error: ${locationError.message}`)
        }
      }

      return { success: errors.length === 0, errors: errors.length > 0 ? errors : undefined }

    } catch (error) {
      console.error('User profile migration error:', error)
      return { success: false, errors: [`Profile migration failed: ${error}`] }
    }
  }

  /**
   * Migrate mood history from localStorage
   */
  private static async migrateMoodHistory(userId: string): Promise<{
    success: boolean
    count?: number
    errors?: string[]
  }> {
    const errors: string[] = []
    let migratedCount = 0

    try {
      const moodHistoryData = localStorage.getItem('moodHistory')
      if (!moodHistoryData) {
        return { success: true, count: 0 } // No mood data to migrate
      }

      const localMoods: LocalStorageMood[] = JSON.parse(moodHistoryData)

      for (const mood of localMoods) {
        try {
          const { error } = await supabase
            .from('moods')
            .insert({
              user_id: userId,
              mood: mood.mood,
              intensity: mood.intensity,
              activities: mood.activities,
              notes: mood.notes || '',
              reason: mood.reason || '',
              positive_thought: mood.positiveThought || '',
              mood_color: mood.moodColor || '',
              created_at: new Date(mood.timestamp).toISOString()
            })

          if (error) {
            errors.push(`Mood entry error: ${error.message}`)
          } else {
            migratedCount++
          }
        } catch (moodError) {
          errors.push(`Failed to migrate mood entry: ${moodError}`)
        }
      }

      return {
        success: errors.length === 0,
        count: migratedCount,
        errors: errors.length > 0 ? errors : undefined
      }

    } catch (error) {
      console.error('Mood history migration error:', error)
      return { success: false, errors: [`Mood migration failed: ${error}`] }
    }
  }

  /**
   * Clear localStorage data after successful migration
   */
  static clearLocalData(): void {
    localStorage.removeItem('user')
    localStorage.removeItem('moodHistory')
    console.log('Local data cleared after successful migration')
  }

  /**
   * Create a backup of localStorage data
   */
  static createLocalDataBackup(): string {
    const userData = localStorage.getItem('user')
    const moodHistory = localStorage.getItem('moodHistory')
    
    const backup = {
      timestamp: new Date().toISOString(),
      user: userData ? JSON.parse(userData) : null,
      moodHistory: moodHistory ? JSON.parse(moodHistory) : []
    }

    return JSON.stringify(backup, null, 2)
  }

  /**
   * Download backup as JSON file
   */
  static downloadBackup(): void {
    const backup = this.createLocalDataBackup()
    const blob = new Blob([backup], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    
    const a = document.createElement('a')
    a.href = url
    a.download = `moodmate-backup-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }
}

// Hook to use data migration
export function useDataMigration() {
  const migrateData = async () => {
    return await DataMigration.migrateAllData()
  }

  const hasLocalData = () => {
    return DataMigration.hasLocalData()
  }

  const getDataSummary = () => {
    return DataMigration.getLocalDataSummary()
  }

  const downloadBackup = () => {
    DataMigration.downloadBackup()
  }

  return {
    migrateData,
    hasLocalData,
    getDataSummary,
    downloadBackup
  }
}