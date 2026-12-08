import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const category = typeof body.category === 'string' ? body.category : 'bug';

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const admin = createAdminClient();
    const { data: existing } = await admin
      .from('notification_settings')
      .select('reminder_preferences')
      .eq('user_id', user.id)
      .maybeSingle();

    const currentPrefs = (existing?.reminder_preferences as Record<string, unknown>) || {};
    const existingReports = Array.isArray(currentPrefs.feedback_reports)
      ? currentPrefs.feedback_reports
      : [];

    const newReport = {
      id: `fb_${Date.now()}`,
      category,
      message,
      created_at: new Date().toISOString(),
      user_agent: req.headers.get('user-agent') || '',
    };

    await admin
      .from('notification_settings')
      .upsert(
        {
          user_id: user.id,
          reminder_preferences: {
            ...currentPrefs,
            feedback_reports: [...existingReports.slice(-19), newReport],
          },
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

    console.log('[User Feedback]', { userId: user.id, email: user.email, ...newReport });

    return NextResponse.json({ success: true, report: newReport });
  } catch (err) {
    console.error('[User Feedback Error]:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
