import { z } from 'zod';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
const team=z.object({name:z.string()});
const fixture=z.object({id:z.number(),utcDate:z.string(),status:z.string(),lastUpdated:z.string().optional(),area:z.object({name:z.string()}).optional(),competition:z.object({name:z.string(),code:z.string().nullable().optional()}),homeTeam:team,awayTeam:team,score:z.object({fullTime:z.object({home:z.number().nullable(),away:z.number().nullable()})})});
async function providerRead(path:string){const key=process.env['UDC_FOOTBALL_DATA_ORG_API_KEY'];const auth=process.env['LOVABLE_API_KEY'];if(!key||!auth)throw new Error('Credencial do fornecedor indisponível.');const response=await fetch(`https://connector-gateway.lovable.dev/udc_football_data_org/v4/${path}`,{headers:{Authorization:`Bearer ${auth}`,'X-Connection-Api-Key':key}});if(!response.ok){const body=await response.text();console.error(`Football provider [${response.status}]: ${body}`);throw new Error(`Fornecedor [${response.status}]: ${body}`)}return response.json()}
export async function syncFootball(){
 const now=new Date();const from=new Date(now);from.setUTCDate(from.getUTCDate()-1);const to=new Date(now);to.setUTCDate(to.getUTCDate()+7);
 try{
 const payload=z.object({matches:z.array(fixture)}).parse(await providerRead(`matches?dateFrom=${from.toISOString().slice(0,10)}&dateTo=${to.toISOString().slice(0,10)}`));
 const coverage=z.object({competitions:z.array(z.object({id:z.number(),name:z.string(),code:z.string().nullable(),area:z.object({name:z.string()}).optional()}))}).parse(await providerRead('competitions'));
 const stamp=new Date().toISOString(); const rows=payload.matches.map(m=>({id:m.id,source_id:'football-data',home_team:m.homeTeam.name,away_team:m.awayTeam.name,competition:m.competition.name,competition_code:m.competition.code??null,country:m.area?.name??null,kickoff:m.utcDate,status:m.status,home_score:m.score.fullTime.home,away_score:m.score.fullTime.away,provider_updated_at:m.lastUpdated??null,verified_at:stamp,updated_at:stamp}));
 if(rows.length){const {error}=await supabaseAdmin.from('matches').upsert(rows,{onConflict:'id'});if(error)throw error;}
 const {error}=await supabaseAdmin.from('data_sources').update({enabled:true,status:'connected',last_sync_at:stamp,coverage:coverage.competitions}).eq('id','football-data');if(error)throw error;
 const log=await supabaseAdmin.from('sync_logs').insert({source_id:'football-data',status:'success',found:rows.length,updated:rows.length});if(log.error)throw log.error;
 return {found:rows.length,updated:rows.length,competitions:coverage.competitions.length,at:stamp};
 }catch(error){const message=error instanceof Error?error.message:String(error);await supabaseAdmin.from('sync_logs').insert({source_id:'football-data',status:'error',error:message});await supabaseAdmin.from('data_sources').update({status:'error'}).eq('id','football-data');throw error;}
}
