import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Shell, PageHeading, EmptyState, metadata } from '@/components/footscope/shell';
import { FileText, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSession } from '@/components/footscope/session';
import { supabase } from '@/integrations/supabase/client';

type PickRow = {
  id: string; match_id: number; market: string; selection: string; status: string; created_at: string;
  matches: { home_team: string; away_team: string; competition: string; kickoff: string; status: string; home_score: number | null; away_score: number | null } | null;
};

export const Route = createFileRoute('/boletins')({
  head: () => metadata('Meus boletins', 'Os teus palpites gratuitos e o respetivo histórico.'),
  component: Bulletins,
});

function Bulletins() {
  const { user, loading } = useSession();
  const [picks, setPicks] = useState<PickRow[]>([]);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('');

  async function load() {
    if (!user) { setPicks([]); setBusy(false); return; }
    setBusy(true);
    const { data, error } = await supabase.from('user_picks').select('id,match_id,market,selection,status,created_at,matches(home_team,away_team,competition,kickoff,status,home_score,away_score)').eq('user_id', user.id).order('created_at', { ascending: false });
    if (error) setMessage('Não foi possível carregar os palpites. Confirma se a migração 0002 foi aplicada.');
    else setPicks((data ?? []) as unknown as PickRow[]);
    setBusy(false);
  }

  useEffect(() => { void load(); }, [user]);

  async function remove(id: string) {
    const { error } = await supabase.from('user_picks').delete().eq('id', id);
    if (error) setMessage(error.message);
    else setPicks(current => current.filter(pick => pick.id !== id));
  }

  return <Shell>
    <PageHeading eyebrow="AS TUAS PREVISÕES" title="Meus boletins" description="Guarda palpites gratuitos, acompanha os jogos e consulta o teu histórico." />
    {!user && !loading ? <div className="content-band"><EmptyState icon={FileText} title="Entra para guardar os teus palpites" description="O acesso é gratuito e feito através de um código enviado para o teu email." /></div>
      : busy ? <p>A carregar os teus palpites…</p>
      : picks.length === 0 ? <div className="content-band"><EmptyState icon={FileText} title="Ainda não tens palpites" description="Volta ao calendário, escolhe um jogo e guarda o teu primeiro palpite gratuito." /></div>
      : <div className="content-band"><div className="section-title"><h2>Palpites guardados</h2><span>{picks.length} seleções</span></div><div className="grid gap-3">{picks.map(pick => <article key={pick.id} className="rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><span className="text-xs text-muted-foreground">{pick.matches?.competition ?? 'Competição'}</span><h3 className="font-semibold">{pick.matches ? pick.matches.home_team + ' vs ' + pick.matches.away_team : 'Partida indisponível'}</h3><p className="text-sm text-muted-foreground">{pick.matches ? new Date(pick.matches.kickoff).toLocaleString('pt-PT') : ''}</p></div><Button variant="ghost" size="icon" aria-label="Apagar palpite" onClick={() => void remove(pick.id)}><Trash2 size={17}/></Button></div>
        <div className="mt-3 flex flex-wrap items-center gap-2"><span className="rounded-md bg-secondary px-2 py-1 text-sm">{pick.market}</span><strong>{pick.selection}</strong><span className="ml-auto text-xs text-muted-foreground">{pick.matches?.status === 'FINISHED' ? 'Jogo terminado · resultado disponível' : 'Pendente'}</span></div>
        {pick.matches?.status === 'FINISHED' && pick.matches.home_score !== null && pick.matches.away_score !== null && <p className="mt-2 text-sm text-muted-foreground">Resultado final: {pick.matches.home_score}–{pick.matches.away_score}. A avaliação automática será ativada numa próxima etapa.</p>}
      </article>)}</div></div>}
    {message && <p role="status" className="auth-message">{message}</p>}
  </Shell>;
}
