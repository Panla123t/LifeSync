import { NextResponse } from 'next/server';
import { ensureUserProfile } from '@/lib/supabase/ensureProfile';

export async function POST() {
  await ensureUserProfile();
  return NextResponse.json({ ok: true });
}
