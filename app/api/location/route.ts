import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// GET /api/location - Get user's current location
export async function GET(request: NextRequest) {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Get user's current location
    const { data: location, error } = await supabase
      .from('user_locations')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_current', true)
      .single()

    if (error && error.code !== 'PGRST116') {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      location: location || null
    })

  } catch (error) {
    console.error('Get location API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/location - Update user's location
export async function POST(request: NextRequest) {
  try {
    const locationData = await request.json()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const {
      latitude,
      longitude,
      city,
      state,
      country = 'India'
    } = locationData

    if (!latitude || !longitude) {
      return NextResponse.json(
        { error: 'Latitude and longitude are required' },
        { status: 400 }
      )
    }

    // First, set all existing locations to not current
    await supabase
      .from('user_locations')
      .update({ is_current: false })
      .eq('user_id', user.id)

    // Insert new current location
    const { data: location, error } = await supabase
      .from('user_locations')
      .insert({
        user_id: user.id,
        latitude,
        longitude,
        city,
        state,
        country,
        is_current: true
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
      location
    })

  } catch (error) {
    console.error('Update location API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}