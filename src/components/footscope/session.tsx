import { createContext,useContext,useEffect,useState,type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import {supabase} from '@/integrations/supabase/client';
const SessionContext=createContext<{user:User|null;loading:boolean}>({user:null,loading:true});
export function SessionProvider({children}:{children:ReactNode}){const [user,setUser]=useState<User|null>(null);const [loading,setLoading]=useState(true);const query=useQueryClient();const router=useRouter();useEffect(()=>{let active=true;void supabase.auth.getUser().then(({data})=>{if(active){setUser(data.user);setLoading(false)}});const {data}=supabase.auth.onAuthStateChange(event=>{if(!['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event))return;setTimeout(()=>{void supabase.auth.getUser().then(({data:result})=>{if(!active)return;setUser(result.user);setLoading(false);void router.invalidate();if(event!=='SIGNED_OUT')void query.invalidateQueries();});},0);});return()=>{active=false;data.subscription.unsubscribe()}},[query,router]);return <SessionContext.Provider value={{user,loading}}>{children}</SessionContext.Provider>}
export function useSession(){return useContext(SessionContext)}
