import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Ensures the currently authenticated user has a row in `public.profiles`.
 * Prevents foreign key errors (23503) when new users insert into water_logs,
 * food_logs, sleep_logs, or point_transactions if the DB trigger didn't run.
 */
export async function ensureUserProfile(): Promise<void> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const admin = createAdminClient();
    const { data: existing } = await admin
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();

    if (!existing) {
      const displayName =
        user.user_metadata?.display_name ||
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        (user.email ? user.email.split('@')[0] : 'LifeSync User');

      await admin.from('profiles').insert({
        id: user.id,
        display_name: displayName,
      });
    }
  } catch (err) {
    console.warn('[ensureUserProfile] Non-fatal error:', err);
  }
}
