import {createFileRoute} from '@tanstack/react-router';
import {authenticateCronRequest} from '@/integrations/supabase/cron-auth';
export const Route=createFileRoute('/api/public/sync')({server:{handlers:{POST:async({request})=>{const denied=await authenticateCronRequest(request);if(denied)return denied;try{const {syncFootball}=await import('@/lib/provider.server');return Response.json(await syncFootball())}catch(error){return Response.json({error:error instanceof Error?error.message:'Falha na sincronização'},{status:502})}}}}});
