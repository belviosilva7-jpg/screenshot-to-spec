import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { Globe2, Trophy } from 'lucide-react';
import { Shell, PageHeading, EmptyState, metadata } from '@/components/footscope/shell';
import { getCalendar } from '@/lib/calendar.functions';

const coverageQuery = queryOptions({
  queryKey: ['calendar', 'coverage'],
  queryFn: () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const to = new Date(today);
    to.setFullYear(to.getFullYear() + 2);
    return getCalendar({ data: { from: new Date(0).toISOString(), to: to.toISOString() } });
  },
  staleTime: 60_000,
});

export const Route = createFileRoute('/competicoes')({
  head: () => metadata('Competições', 'Competições confirmadas na cobertura da fonte de dados do FootScope.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(coverageQuery),
  component: Competitions,
});

function Competitions() {
  const { data } = useSuspenseQuery(coverageQuery);
  const source = data.sources.find((item) => item.id === 'football-data');
  const coverage = Array.isArray(source?.coverage)
    ? source.coverage as Array<{ id?: number; name?: string; code?: string | null; area?: { name?: string } }>
    : [];
  return <Shell>
    <PageHeading eyebrow="FUTEBOL SEM FRONTEIRAS" title="Competições" description="A cobertura é confirmada diretamente com o fornecedor." />
    <div className="content-band">
      <div className="section-title"><h2>Competições disponíveis</h2><span>{coverage.length} confirmadas</span></div>
      {coverage.length ? <div className="provider-row">{coverage.map((item) => <div key={item.code ?? item.id ?? item.name}>
        <h3><Trophy size={16} /> {item.name ?? 'Competição'}</h3>
        <p>{item.area?.name ?? 'Área não indicada'}{item.code ? ` · ${item.code}` : ''}</p>
      </div>)}</div> : <EmptyState icon={Globe2} title="Cobertura ainda não sincronizada" description="As competições aparecerão aqui depois de uma sincronização confirmada com football-data.org." />}
    </div>
  </Shell>;
}
