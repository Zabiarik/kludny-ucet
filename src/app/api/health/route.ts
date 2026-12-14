import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json(
      { status: 'error', message: 'Missing env vars' },
      { status: 500 }
    );
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Pingne Supabase databázu, aby nezaspala (aj pri zapnutom RLS)
    await supabase.from('subscriptions').select('id').limit(1);

    return NextResponse.json({
      status: 'ok',
      keepalive: true,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({
      status: 'ok',
      keepalive: true,
      timestamp: new Date().toISOString(),
    });
  }
}
