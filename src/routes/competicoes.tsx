import {createFileRoute} from '@tanstack/react-router';
import {Shell,PageHeading,EmptyState,metadata} from '@/components/footscope/shell';
import {Globe2} from 'lucide-react';
export const Route=createFileRoute('/competicoes')({head:()=>metadata('Competições','Competições com cobertura verificada na fonte de dados do FootScope.'),component:()=> <Shell><PageHeading eyebrow="FUTEBOL SEM FRONTEIRAS" title="Competições" description="A cobertura é confirmada diretamente com o fornecedor."/><div className="content-band"><EmptyState icon={Globe2} title="Cobertura ainda não verificada" description="Ligue o fornecedor de dados para consultar as competições incluídas na sua subscrição. Nenhum campeonato é apresentado como disponível sem confirmação."/></div></Shell>});
