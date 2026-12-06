import {createFileRoute} from '@tanstack/react-router';
import {Shell,PageHeading,EmptyState,metadata} from '@/components/footscope/shell';
import {FileText} from 'lucide-react';
export const Route=createFileRoute('/boletins')({head:()=>metadata('Meus boletins','Boletins de análise com histórico original das previsões preservado.'),component:()=> <Shell><PageHeading eyebrow="AS SUAS SELEÇÕES" title="Meus boletins" description="O registo original de cada previsão será preservado."/><div className="content-band"><EmptyState icon={FileText} title="Ainda não é possível criar boletins" description="Primeiro precisamos de verificar os jogos reais e as análises estatísticas. O sistema de boletins será implementado depois dessa validação."/></div></Shell>});
