import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// GET /api/moods/stats - Get mood statistics
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const days = parseInt(searchParams.get('days') || '30')

    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Get mood statistics using the database function
    const { data: stats, error } = await supabase
      .rpc('get_mood_stats', {
        user_uuid: user.id,
        days_back: days
      })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    // Get recent mood trend (last 7 days)
    const { data: recentMoods, error: recentError } = await supabase
      .from('moods')
      .select('mood, intensity, created_at')
      .eq('user_id', user.id)
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: true })

    if (recentError) {
      return NextResponse.json(
        { error: recentError.message },
        { status: 500 }
      )
    }

    // Process recent moods for trend analysis
    const trendData = recentMoods?.map(mood => ({
      date: new Date(mood.created_at).toLocaleDateString(),
      mood: mood.mood,
      intensity: mood.intensity
    })) || []

    return NextResponse.json({
      success: true,
      stats: stats?.[0] || {
        most_common_mood: null,
        avg_intensity: 0,
        total_entries: 0,
        mood_distribution: {}
      },
      trend: trendData
    })

  } catch (error) {
    console.error('Get mood stats API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}