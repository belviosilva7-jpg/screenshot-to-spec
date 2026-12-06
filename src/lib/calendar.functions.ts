import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
export const getCalendar = createServerFn({ method: 'GET' }).inputValidator(z.object({ from: z.string().datetime(), to: z.string().datetime() })).handler(async ({data}) => {
  const url = process.env['SUPABASE_URL']; const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('O serviço de dados não está disponível.');
  const client = createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers); if(key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization'); headers.set('apikey',key); return fetch(input,{...init,headers});}}});
  const [matches,sources] = await Promise.all([client.from('matches').select('id,home_team,away_team,competition,country,kickoff,status,home_score,away_score,updated_at,source_id').gte('kickoff',data.from).lt('kickoff',data.to).order('kickoff').limit(500),client.from('data_sources').select('id,name,enabled,last_sync_at,status,coverage').order('name').limit(20)]);
  if(matches.error || sources.error) throw new Error(matches.error?.message ?? sources.error?.message);
  return {matches:matches.data ?? [],sources:sources.data ?? []};
});
