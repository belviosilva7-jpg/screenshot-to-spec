import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { Database, ExternalLink, ShieldCheck, RefreshCw } from 'lucide-react';
import { Shell, PageHeading, metadata } from '@/components/footscope/shell';
import { Button } from '@/components/ui/button';
import { getCalendar } from '@/lib/calendar.functions';

const monitoringQuery = queryOptions({
  queryKey: ['calendar', 'monitoring'],
  queryFn: () => {
    const from = new Date(0);
    const to = new Date();
    to.setFullYear(to.getFullYear() + 2);
    return getCalendar({ data: { from: from.toISOString(), to: to.toISOString() } });
  },
  staleTime: 30_000,
});

export const Route = createFileRoute('/monitorizacao')({
  head: () => metadata('Monitorização de dados', 'Fontes de futebol, cobertura, ligação e transparência dos dados do FootScope.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(monitoringQuery),
  component: Monitoring,
});

function Monitoring() {
  const { data, refetch, isFetching } = useSuspenseQuery(monitoringQuery);
  const source = data.sources.find((item) => item.id === 'football-data');
  const connected = source?.enabled === true && source.status === 'connected';
  const coverageCount = Array.isArray(source?.coverage) ? source.coverage.length : 0;
  const matchesCount = data.matches.length;

  return <Shell>
    <section className="heading-row">
      <PageHeading eyebrow="ORIGEM E TRANSPARÊNCIA" title="Monitorização de dados" description="Cada partida começa numa fonte verificável." />
      <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}><RefreshCw className={isFetching ? 'spin' : ''} />Atualizar</Button>
    </section>
    <section className="content-band">
      <div className="section-title"><h2>Fornecedor inicial</h2><Database size={18} /></div>
      <div className="provider-row">
        <div><h3>football-data.org</h3><p><span className={connected ? 'status-dot connected' : 'status-dot'} /> {connected ? 'Ligação confirmada' : 'A aguardar sincronização'}</p></div>
        <div><h3>Competições confirmadas</h3><p>{coverageCount} devolvidas pelo fornecedor</p></div>
        <div><h3>Partidas no calendário</h3><p>{matchesCount} partidas guardadas no período consultado</p></div>
      </div>
      <div className="provider-row">
        <div><h3>Última sincronização</h3><p>{source?.last_sync_at ? new Date(source.last_sync_at).toLocaleString('pt-PT') : 'Ainda não registada'}</p></div>
        <div><h3>Estado</h3><p>{source?.status ?? 'Não configurado'}</p></div>
        <div><h3>Atualização automática</h3><p>Requer um agendador no alojamento e CRON_SECRET configurado.</p></div>
      </div>
    </section>
    <div className="notice"><ShieldCheck size={18} /><p>A chave da API é lida apenas no servidor através de API_AUTH_TOKEN. Nunca a coloques em ficheiros do frontend ou commits do GitHub.</p></div>
    <Button asChild variant="outline"><a href="https://www.football-data.org/pricing" target="_blank" rel="noreferrer">Consultar planos e cobertura<ExternalLink /></a></Button>
  </Shell>;
}
