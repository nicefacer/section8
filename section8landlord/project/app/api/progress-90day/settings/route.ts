import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

/**
 * GET /api/progress-90day/settings
 * Get reminder settings
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    const { data: settings } = await (supabaseAdmin.from('StudentReminder') as any)
      .select('*')
      .eq('userId', userId)
      .single()

    if (!settings) {
      // Create default settings
      const { data: newSettings } = await (supabaseAdmin.from('StudentReminder') as any)
        .insert({
          userId,
          emailEnabled: true,
          browserEnabled: true,
          reminderFrequency: 'daily',
        })
        .select()
        .single()

      return NextResponse.json({ settings: newSettings })
    }

    return NextResponse.json({ settings })
  } catch (error: any) {
    console.error('Error fetching reminder settings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch settings', details: error.message },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/progress-90day/settings
 * Update reminder settings
 */
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { emailEnabled, browserEnabled, reminderFrequency } = await request.json()

    // Get existing settings or create new
    let { data: existingSettings } = await (supabaseAdmin.from('StudentReminder') as any)
      .select('*')
      .eq('userId', userId)
      .single()

    const updateData: any = {
      updatedAt: new Date().toISOString(),
    }

    if (typeof emailEnabled === 'boolean') updateData.emailEnabled = emailEnabled
    if (typeof browserEnabled === 'boolean') updateData.browserEnabled = browserEnabled
    if (reminderFrequency && ['daily', 'weekly', 'none'].includes(reminderFrequency)) {
      updateData.reminderFrequency = reminderFrequency
    }

    let result
    if (existingSettings) {
      const { data, error } = await (supabaseAdmin.from('StudentReminder') as any)
        .update(updateData)
        .eq('id', existingSettings.id)
        .select()
        .single()

      if (error) throw error
      result = data
    } else {
      const { data, error } = await (supabaseAdmin.from('StudentReminder') as any)
        .insert({
          userId,
          emailEnabled: emailEnabled ?? true,
          browserEnabled: browserEnabled ?? true,
          reminderFrequency: reminderFrequency || 'daily',
          ...updateData,
        })
        .select()
        .single()

      if (error) throw error
      result = data
    }

    return NextResponse.json({
      success: true,
      settings: result,
    })
  } catch (error: any) {
    console.error('Error updating reminder settings:', error)
    return NextResponse.json(
      { error: 'Failed to update settings', details: error.message },
      { status: 500 }
    )
  }
}
