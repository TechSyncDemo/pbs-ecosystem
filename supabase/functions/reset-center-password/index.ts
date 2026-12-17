import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { replaceCenterPassword } from './account.ts';

const BodySchema = z.object({
  centerId: z.string().uuid(),
  newPassword: z.string().min(6, 'Password must be at least 6 characters').max(256),
});
const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  try {
    const authorization = req.headers.get('Authorization');
    if (!authorization?.startsWith('Bearer ')) return reply({ error: 'Unauthorized' }, 401);
    const caller = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error } = await caller.auth.getUser(authorization.slice(7));
    if (error || !user) return reply({ error: 'Unauthorized' }, 401);
    const { data: allowed, error: roleError } = await caller.rpc('has_role', { _user_id: user.id, _role: 'super_admin' });
    if (roleError || !allowed) return reply({ error: 'Only super admins can reset passwords' }, 403);
    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return reply({ error: parsed.error.issues[0].message }, 400);
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    return reply(await replaceCenterPassword(admin, parsed.data.centerId, parsed.data.newPassword));
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : 'Unable to reset password. Please try again.' }, 400);
  }
});
