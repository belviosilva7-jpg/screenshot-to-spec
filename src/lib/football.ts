export type Match = { id: number; home_team: string; away_team: string; competition: string; country: string | null; kickoff: string; status: string; home_score: number | null; away_score: number | null; updated_at: string; source_id: string };
export function dateKey(date: Date) { return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }
export function shiftDate(date: Date, days: number) { const result = new Date(date); result.setDate(result.getDate()+days); return result; }
export function filterMatches(matches: Match[], search: string, competition: string, status: string) {
  const query = search.toLocaleLowerCase('pt');
  return matches.filter(match => `${match.home_team} ${match.away_team} ${match.competition} ${match.country ?? ''}`.toLocaleLowerCase('pt').includes(query) && (competition === 'all' || match.competition === competition) && (status === 'all' || (status === 'live' ? ['IN_PLAY','PAUSED'].includes(match.status) : status === 'finished' ? match.status === 'FINISHED' : ['SCHEDULED','TIMED'].includes(match.status))));
}
export const statusLabels: Record<string,string> = { SCHEDULED:'Agendado',TIMED:'Agendado',IN_PLAY:'Em direto',PAUSED:'Intervalo',FINISHED:'Terminado',POSTPONED:'Adiado',CANCELLED:'Cancelado',SUSPENDED:'Suspenso' };
