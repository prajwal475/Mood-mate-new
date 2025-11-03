import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// GET /api/moods - Get user's mood history
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '30')
    const days = parseInt(searchParams.get('days') || '30')

    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Get mood history for the user
    const { data: moods, error } = await supabase
      .from('moods')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      moods: moods || []
    })

  } catch (error) {
    console.error('Get moods API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/moods - Create new mood entry
export async function POST(request: NextRequest) {
  try {
    const moodData = await request.json()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const {
      mood,
      intensity,
      activities = [],
      notes = '',
      reason = '',
      positive_thought = '',
      mood_color = '',
      latitude = null,
      longitude = null
    } = moodData

    if (!mood || !intensity) {
      return NextResponse.json(
        { error: 'Mood and intensity are required' },
        { status: 400 }
      )
    }

    if (intensity < 1 || intensity > 10) {
      return NextResponse.json(
        { error: 'Intensity must be between 1 and 10' },
        { status: 400 }
      )
    }

    const { data: newMood, error } = await supabase
      .from('moods')
      .insert({
        user_id: user.id,
        mood,
        intensity,
        activities,
        notes,
        reason,
        positive_thought,
        mood_color,
        latitude,
        longitude
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      mood: newMood
    })

  } catch (error) {
    console.error('Create mood API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}