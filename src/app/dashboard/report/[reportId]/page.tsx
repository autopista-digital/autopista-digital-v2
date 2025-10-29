
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { 
    GenerateMaturityReportOutput, 
    CultureAndWellbeingAgentOutput, 
    ProcessesAndComplianceAgentOutput,
    StrategyAndOkrsAgentOutput, 
    FinanceAgentOutput, 
    PredictiveSimulationAgentOutput, 
    CausalityLabAgentOutput,
    DecisionTheaterAgentOutput, 
    AutonomousAgentOutput, 
    AIGovernanceAgentOutput, 
    StrategicOrchestratorOutput,
    Anexo,
    MarketingAgentOutput,
    MarketIntelligenceAgentOutput,
    BenchmarkingAgentOutput,
} from '@/lib/types/questionnaire';
import { Loader2, ArrowLeft, BarChart3, Bot, Trash2, AlertTriangle, Lightbulb, PlayCircle, Drama, Shield, Star, ThumbsUp, ThumbsDown, GitMerge, FileText, Landmark, HeartHandshake, Target, ShieldCheck, Telescope, Scale, LineChart, FlaskConical, BrainCircuit, ArrowRight, CheckCircle2, Megaphone, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Bar as RechartsBar, BarChart as RechartsBarChart, XAxis, YAxis, Tooltip, Legend } from '@/components/ui/charts';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from '@/hooks/use-toast';
import { runStrategicOrchestrator } from '@/actions/strategic-orchestrator-agent';
import Link from 'next/link';
import { MarketingExperiment } from '@/lib/types/marketing';

type ReportData = GenerateMaturityReportOutput['report'];

// --- Agent Info Mapping ---
export const agentInfo: { [key: string]: { icon: React.ElementType, href: string } } = {
  'Finanzas': { icon: Landmark, href: '/dashboard/agents/finance' },
  'Cultura & Bienestar': { icon: HeartHandshake, href: '/dashboard/agents/culture' },
  'Estrategia y OKRs': { icon: Target, href: '/dashboard/agents/strategy-and-okrs' },
  'Procesos y Cumplimiento': { icon: ShieldCheck, href: '/dashboard/agents/processes-and-compliance' },
  'Análisis Predictivo y Simulación': { icon: LineChart, href: '/dashboard/agents/predictive-analysis' },
  'Inteligencia de Mercado': { icon: Telescope, href: '/dashboard/agents/market-intelligence' },
  'Marketing & Growth': { icon: Megaphone, href: '/dashboard/agents/marketing' },
  'Laboratorio de Causalidad': { icon: FlaskConical, href: '/dashboard/agents/causal-lab' },
  'Teatro de Decisiones': { icon: Drama, href: '/dashboard/agents/decision-theater' },
  'Benchmarking Competitivo': { icon: Scale, href: '/dashboard/agents/benchmarking'},
  'Agente Autónomo': { icon: Bot, href: '/dashboard/agents/autonomous-agent' },
  'Gobernanza de IA': { icon: BrainCircuit, href: '/dashboard/agents/ai-governance' },
};


// --- Type Guards ---
function isCultureReport(anexo: Anexo): anexo is CultureAndWellbeingAgentOutput {
    return 'area_principal' in anexo && anexo.area_principal === 'Cultura & Bienestar';
}
function isProcessReport(anexo: Anexo): anexo is ProcessesAndComplianceAgentOutput {
    return 'area_principal' in anexo && anexo.area_principal === 'Procesos & Cumplimiento';
}
function isStrategyReport(anexo: Anexo): anexo is StrategyAndOkrsAgentOutput {
    return 'area_principal' in anexo && anexo.area_principal === 'Estrategia & OKRs';
}
function isFinanceReport(anexo: Anexo): anexo is FinanceAgentOutput {
    return 'analyzedArea' in anexo && anexo.analyzedArea === 'Finanzas';
}
function isPredictiveSimulationReport(anexo: Anexo): anexo is PredictiveSimulationAgentOutput {
    return 'origen' in anexo && anexo.origen === 'Análisis Predictivo y Simulación';
}
function isStrategicOrchestratorReport(anexo: Anexo): anexo is StrategicOrchestratorOutput {
    return 'area_principal' in anexo && anexo.area_principal === 'Orquestador Estratégico';
}
function isMarketingReport(anexo: Anexo): anexo is MarketingAgentOutput {
    return 'area_principal' in anexo && anexo.area_principal === 'Marketing & Growth';
}
function isMarketIntelligenceReport(anexo: Anexo): anexo is MarketIntelligenceAgentOutput {
    return 'area_principal' in anexo && anexo.area_principal === 'Inteligencia de Mercado';
}
function isBenchmarkingReport(anexo: Anexo): anexo is BenchmarkingAgentOutput {
    return 'area_principal' in anexo && anexo.area_principal === 'Benchmarking Competitivo';
}
function isCausalityLabReport(anexo: Anexo): anexo is CausalityLabAgentOutput {
    return 'area_principal' in anexo && anexo.area_principal === 'Laboratorio de Causalidad';
}
function isDecisionTheaterReport(anexo: Anexo): anexo is DecisionTheaterAgentOutput {
    return 'area_principal' in anexo && anexo.area_principal === 'Teatro de Decisiones';
}
function isAutonomousAgentReport(anexo: Anexo): anexo is AutonomousAgentOutput {
    return 'area_principal' in anexo && anexo.area_principal === 'Agente Autónomo';
}
function isAIGovernanceReport(anexo: Anexo): anexo is AIGovernanceAgentOutput {
    return 'area_principal' in anexo && anexo.area_principal === 'Gobernanza de IA';
}

interface StandardAnexoProps {
    agentName: string;
    icon: React.ElementType;
    executiveSummary: string;
    benchmark?: {
        metric: string;
        yourValue: string;
        benchmarkValue: string;
        gap?: string;
    };
    rootCause?: string;
    keyMetrics?: { metric: string; value: string }[];
    recommendations: string[];
}

const StandardAnexoCard = ({
    agentName,
    icon: Icon,
    executiveSummary,
    benchmark,
    rootCause,
    keyMetrics,
    recommendations
}: StandardAnexoProps) => (
    <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Icon className="h-6 w-6 text-primary"/>Análisis del Agente: {agentName}</CardTitle>
            <CardDescription>{executiveSummary}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            {benchmark && (
                 <div className="p-3 bg-muted rounded-lg">
                    <h4 className="font-semibold text-sm">Benchmark Rápido: {benchmark.metric}</h4>
                    <div className="grid grid-cols-3 text-center mt-1">
                        <div>
                            <p className="text-xs text-muted-foreground">Tu Valor</p>
                            <p className="font-bold text-lg">{benchmark.yourValue}</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">Benchmark del Sector</p>
                            <p className="font-bold text-lg">{benchmark.benchmarkValue}</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">Brecha</p>
                            <p className={`font-bold text-lg ${benchmark.gap && benchmark.gap.startsWith('-') ? 'text-red-500' : 'text-green-500'}`}>{benchmark.gap || 'N/A'}</p>
                        </div>
                    </div>
                </div>
            )}
            
            {rootCause && (
                <div>
                    <h4 className="font-semibold text-sm">Análisis de Causa Raíz</h4>
                    <p className="text-sm text-muted-foreground italic">"{rootCause}"</p>
                </div>
            )}

            {keyMetrics && keyMetrics.length > 0 && (
                 <div>
                    <h4 className="font-semibold text-sm">Métricas Clave Impactadas</h4>
                    <div className="flex flex-wrap gap-2 mt-2">
                        {keyMetrics.map((km, i) => (
                            <Badge key={i} variant="secondary">{km.metric}: {km.value}</Badge>
                        ))}
                    </div>
                </div>
            )}
            
            {recommendations && recommendations.length > 0 && (
                <div>
                    <h4 className="font-semibold text-sm">Acciones Recomendadas</h4>
                    <ul className="list-decimal list-inside text-sm text-muted-foreground pl-4 mt-2 space-y-1">
                        {recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                    </ul>
                </div>
            )}
        </CardContent>
    </Card>
);

function ReportDetailPageClient() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const reportId = Array.isArray(params.reportId) ? params.reportId[0] : params.reportId;
  
  const [report, setReport] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOrchestrating, setIsOrchestrating] = useState(false);
  const [hasOrchestratorRun, setHasOrchestratorRun] = useState(false);

  const loadReportData = useCallback(() => {
    if (!reportId) return;
    const storedReportsString = sessionStorage.getItem('maturityReports');
    if (storedReportsString) {
      try {
        const storedReports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
        const foundReport = storedReports.find(r => r.report.portada.version === reportId);
        if (foundReport) {
          setReport(foundReport.report);
          // Check if orchestrator has already run for this report
          const hasOrchestratorAnexo = foundReport.report.anexos?.some(isStrategicOrchestratorReport);
          const hasActivePlan = sessionStorage.getItem('activeActionPlan');
          if(hasOrchestratorAnexo || (hasActivePlan && JSON.parse(hasActivePlan).sourceReportId === reportId)) {
            setHasOrchestratorRun(true);
          }

        }
      } catch (error) {
        console.error("Failed to parse maturity reports from sessionStorage", error);
      }
    }
    setIsLoading(false);
  }, [reportId]);

  useEffect(() => {
    loadReportData();
  }, [loadReportData, reportId]);

  const handleDeleteAnexo = (anexoIdToDelete: string) => {
    if (!anexoIdToDelete) return;
  
    const storedReportsString = sessionStorage.getItem('maturityReports');
    if (!storedReportsString) return;

    let storedReports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
    const reportIndex = storedReports.findIndex(r => r.report.portada.version === reportId);

    if (reportIndex !== -1) {
      const currentReport = storedReports[reportIndex];
      const updatedAnexos = currentReport.report.anexos?.filter(anexo => {
        if ('trazabilidad' in anexo && anexo.trazabilidad.report_id) {
          return anexo.trazabilidad.report_id !== anexoIdToDelete;
        }
        // Fallback for marketing agent that might not have a unique id
        if (isMarketingReport(anexo) && anexoIdToDelete.startsWith('marketing-anexo-')) {
            return anexoIdToDelete !== `marketing-anexo-${currentReport.report.anexos?.indexOf(anexo)}`;
        }
        return true;
      });

      const updatedReport: GenerateMaturityReportOutput = {
        ...currentReport,
        report: { ...currentReport.report, anexos: updatedAnexos }
      };

      storedReports[reportIndex] = updatedReport;
      sessionStorage.setItem('maturityReports', JSON.stringify(storedReports));
      setReport(updatedReport.report);
    }
  };

  const handleRunOrchestrator = async () => {
    if (!report) {
       toast({
        title: "Reporte no cargado",
        description: "El reporte de madurez no se ha cargado completamente.",
        variant: "destructive",
      });
      return;
    }

    setIsOrchestrating(true);
    toast({
        title: "Activando Orquestador Estratégico...",
        description: "El agente está consolidando hallazgos para generar un Plan de Acción Maestro.",
    });

    try {
        const result = await runStrategicOrchestrator({
            fullMaturityReport: report
        });
        
        const missions = result.plan_accion_maestro.map((p, index) => ({
          id: `M-${reportId.slice(-4)}-${index}`,
          ...p,
          status: "Pendiente",
          feedback: null,
          sourceReportId: reportId,
        }));
        
        const actionPlanPayload = {
            sourceReportId: reportId,
            missions: missions
        };

        sessionStorage.setItem('activeActionPlan', JSON.stringify(actionPlanPayload));
        
        const storedReportsString = sessionStorage.getItem('maturityReports');
        if (storedReportsString) {
          let storedReports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
          const reportIndex = storedReports.findIndex(r => r.report.portada.version === reportId);
          if (reportIndex !== -1) {
            if (!storedReports[reportIndex].report.anexos) {
                storedReports[reportIndex].report.anexos = [];
            }
            storedReports[reportIndex].report.anexos!.push(result);
            sessionStorage.setItem('maturityReports', JSON.stringify(storedReports));
            setReport(storedReports[reportIndex].report);
          }
        }

        toast({
            title: "¡Orquestación Completa!",
            description: "El Plan de Acción Maestro ha sido generado y anexado. Puedes gestionarlo en el Action Center.",
        });
        
        setHasOrchestratorRun(true);

    } catch(e) {
        console.error("Error running orchestrator", e);
        toast({ title: "Error en la Orquestación", description: "No se pudo completar el análisis del orquestador.", variant: "destructive" });
    } finally {
        setIsOrchestrating(false);
    }
  }

  const handleGoToActionCenter = () => {
      router.push('/dashboard/action-center');
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-center">
        <h1 className="text-2xl font-bold">Reporte no Encontrado</h1>
        <p className="text-muted-foreground">No se pudo encontrar el reporte con ID: {reportId}</p>
        <Button onClick={() => router.push('/dashboard/report')} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver al Historial
        </Button>
      </div>
    );
  }

  const renderAnexoComponent = (anexo: Anexo, index: number) => {
    let anexoId: string | null = null;
    if ('trazabilidad' in anexo && anexo.trazabilidad.report_id) {
        anexoId = anexo.trazabilidad.report_id;
    } else if (isMarketingReport(anexo)) {
        anexoId = `marketing-anexo-${index}`;
    }
    
    let ComponentToRender: React.ReactNode = null;

    if (isStrategicOrchestratorReport(anexo)) {
        return (
             <div key={anexoId || index} className="relative group">
                <Card className="bg-primary/5 border-primary/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Drama className="h-6 w-6 text-primary"/>{anexo.area_principal}</CardTitle>
                        <CardDescription>{anexo.resumen_orquestacion}</CardDescription>
                    </CardHeader>
                    <CardContent className="text-center space-y-4">
                        <div>
                            <p className="mb-4 text-muted-foreground">El orquestador ha analizado todos los anexos. El siguiente paso es gestionar el plan de acción maestro o simular su impacto.</p>
                            <div className="flex justify-center gap-4">
                                <Button onClick={handleGoToActionCenter}>
                                    <ArrowRight className="mr-2 h-4 w-4" />
                                    {hasOrchestratorRun ? "Ir al Action Center" : "Generar y Ver Plan Maestro"}
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href={`/dashboard/agents/decision-theater?reportId=${report.portada.version}`}>
                                        <Drama className="mr-2 h-4 w-4" />
                                        Simular Plan en Teatro
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    } 

    const agentName = ('area_principal' in anexo && anexo.area_principal) || 
                      ('analyzedArea' in anexo && anexo.analyzedArea) || 
                      ('origen' in anexo && anexo.origen) || 
                      'Agente Desconocido';
    const Icon = agentInfo[agentName as keyof typeof agentInfo]?.icon || FileText;

    let props: StandardAnexoProps = {
        agentName,
        icon: Icon,
        executiveSummary: ('resumen_ejecutivo' in anexo && anexo.resumen_ejecutivo) || ('executiveSummary' in anexo && anexo.executiveSummary) || ('resumen' in anexo && anexo.resumen) || 'No hay resumen disponible.',
        recommendations: []
    };

    if(isFinanceReport(anexo)) {
        props.keyMetrics = anexo.successMetrics.map(m => ({metric: m, value: 'Pendiente'}));
        props.recommendations = anexo.proposedWorkflow.flatMap(p => p.actions);
        props.rootCause = anexo.mainProblem;
    } else if (isCultureReport(anexo)) {
        props.rootCause = anexo.hallazgos[0]?.causa_raiz;
        props.keyMetrics = [{metric: 'Madurez Cultural', value: anexo.madurez_cultural.nivel}];
        props.recommendations = anexo.quick_wins_0_90d.map(qw => qw.descripcion);
    } else if (isProcessReport(anexo)) {
         props.rootCause = anexo.hallazgos[0]?.causa_raiz;
         props.keyMetrics = [{metric: 'Madurez de Procesos', value: anexo.madurez_procesos.nivel}];
         props.recommendations = anexo.quick_wins_0_90d.map(qw => qw.descripcion);
    } else if (isStrategyReport(anexo)) {
        props.recommendations = anexo.objetivos_estrategicos.map(o => o.descripcion);
        props.keyMetrics = anexo.key_results.map(kr => ({metric: kr.metrica, value: kr.meta_final}));
    } else if (isMarketIntelligenceReport(anexo)) {
        props.recommendations = anexo.oportunidades_emergentes.map(o => o.oportunidad);
        const trend = anexo.tendencias_mercado[0];
        if (trend) {
            props.keyMetrics = [{metric: 'Tendencia Clave', value: trend.tendencia}];
        }
    } else if(isBenchmarkingReport(anexo)){
        const mainBenchmark = anexo.benchmark_results[0];
        if(mainBenchmark) {
            props.benchmark = {
                metric: mainBenchmark.kpi,
                yourValue: mainBenchmark.valor_empresa,
                benchmarkValue: mainBenchmark.valor_benchmark,
                gap: mainBenchmark.brecha
            };
        }
        props.recommendations = anexo.recomendaciones;
    }
    // Add more type guards here to populate props

    ComponentToRender = <StandardAnexoCard {...props} />;
    
    return (
        <div key={anexoId || index} className="relative group">
            {anexoId && !isStrategicOrchestratorReport(anexo) && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="absolute top-4 right-4 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <Trash2 className="h-4 w-4"/>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción es permanente y eliminará este anexo del reporte.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDeleteAnexo(anexoId!)}>Eliminar</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
            {ComponentToRender}
        </div>
    )
  };

  const orchestratorAnexo = report.anexos?.find(isStrategicOrchestratorReport);
  const decisionTheaterAnexo = report.anexos?.find(isDecisionTheaterReport);
  const availableAgents = Object.keys(agentInfo);


  return (
    <div className="flex flex-col gap-8 p-4 md:p-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <Button variant="outline" onClick={() => router.push('/dashboard/report')} className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver al Historial
          </Button>
          <div className="flex items-center gap-4">
            <BarChart3 className="h-10 w-10 text-primary" />
            <div>
              <h1 className="text-4xl font-bold font-headline tracking-tight">Reporte de Madurez</h1>
              <p className="text-muted-foreground font-mono">{report.portada.version}</p>
            </div>
          </div>
        </div>
        <div className="text-right text-sm text-muted-foreground">
          <p className="font-semibold text-foreground">{report.portada.organizationName}</p>
          <p>{report.portada.sector}</p>
          <p>{report.portada.organizationSize}</p>
          <p>Generado el: {report.portada.reportDate}</p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          {/* Executive Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Resumen Ejecutivo</CardTitle>
              <CardDescription>Principales hallazgos y la causa raíz identificada.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                <p className="font-semibold text-primary">Causa Raíz Identificada</p>
                <p className="text-lg font-bold">{report.resumenEjecutivo.causaRaiz}</p>
              </div>
              <p className="text-muted-foreground">{report.resumenEjecutivo.hallazgos}</p>
              <p className="text-muted-foreground"><span className="font-semibold text-foreground">Impacto Estratégico:</span> {report.resumenEjecutivo.impactoEstrategico}</p>
            </CardContent>
          </Card>
          
          {/* Implementation Risks */}
          {report.riesgosImplementacion && report.riesgosImplementacion.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  Riesgos de Implementación y Mitigación
                </CardTitle>
                <CardDescription>Análisis del Agente de Calidad sobre los posibles desafíos del plan de acción.</CardDescription>
              </CardHeader>
              <CardContent>
                {report.riesgosImplementacion.map((risk, index) => (
                  <div key={index} className="p-4 border-l-4 border-amber-500 bg-amber-500/10 mb-4 rounded-r-lg">
                    <p className="font-semibold text-amber-800 dark:text-amber-300">Riesgo: {risk.riesgo}</p>
                    <div className="text-sm text-amber-700 dark:text-amber-400 mt-1 flex items-start gap-2">
                      <Lightbulb className="h-4 w-4 mt-0.5 shrink-0" />
                      <span className="font-medium">Mitigación Sugerida:</span> {risk.mitigacion}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* SWOT Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Análisis SWOT</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                    <h4 className="font-semibold flex items-center gap-2 mb-2"><ThumbsUp className="text-green-500"/> Fortalezas</h4>
                    <ul className="list-disc list-inside text-muted-foreground pl-2 space-y-1">
                        {report.analisisSWOT.fortalezas.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                </div>
                 <div>
                    <h4 className="font-semibold flex items-center gap-2 mb-2"><ThumbsDown className="text-red-500"/> Debilidades</h4>
                    <ul className="list-disc list-inside text-muted-foreground pl-2 space-y-1">
                        {report.analisisSWOT.debilidades.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                </div>
                 <div>
                    <h4 className="font-semibold flex items-center gap-2 mb-2"><Star className="text-yellow-500"/> Oportunidades</h4>
                    <ul className="list-disc list-inside text-muted-foreground pl-2 space-y-1">
                        {report.analisisSWOT.oportunidades.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                </div>
                 <div>
                    <h4 className="font-semibold flex items-center gap-2 mb-2"><Shield className="text-blue-500"/> Amenazas</h4>
                    <ul className="list-disc list-inside text-muted-foreground pl-2 space-y-1">
                        {report.analisisSWOT.amenazas.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                </div>
            </CardContent>
          </Card>

        </div>

        {/* Right Column */}
        <div className="lg:col-span-1 flex flex-col gap-8">
            {/* Orchestrator Section */}
            {!orchestratorAnexo && (
                <div className="space-y-4 text-center p-6 border-2 border-dashed rounded-lg">
                    <h2 className="text-2xl font-bold font-headline tracking-tight">Orquestación Estratégica</h2>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">
                        Activa el Orquestador para analizar todos los hallazgos y generar un Plan de Acción Maestro que podrás gestionar en tu Action Center.
                    </p>
                    <div className="flex justify-center">
                        <Button size="lg" onClick={handleRunOrchestrator} disabled={isOrchestrating}>
                            <Drama className="mr-2 h-5 w-5" />
                            {isOrchestrating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Generar Plan Maestro
                        </Button>
                    </div>
                </div>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Nivel de Madurez General</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                    <p className="text-5xl font-bold text-primary">{report.nivelMadurezGeneral.clasificacion}</p>
                    <p className="text-muted-foreground mt-2">{report.nivelMadurezGeneral.explicacion}</p>
                </CardContent>
            </Card>

          {/* Maturity Radar */}
          <Card>
            <CardHeader>
              <CardTitle>Radar de Madurez</CardTitle>
              <CardDescription>Puntuación en las dimensiones clave de la organización.</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={report.radarMadurez.jsonData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  <PolarRadiusAxis angle={30} domain={[0, 5]} />
                  <Radar name={report.portada.organizationName} dataKey="score" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.6} />
                </RadarChart>
              </ResponsiveContainer>
              <p className="text-sm text-center text-muted-foreground mt-2">{report.radarMadurez.descripcion}</p>
            </CardContent>
          </Card>
        </div>
      </div>
      
       <Separator className="my-8" />
       
        {/* Agent Zone */}
        <div className="space-y-4">
            <div className="text-center">
                <h2 className="text-3xl font-bold font-headline tracking-tight">Zona de Agentes</h2>
                <p className="text-muted-foreground">Ejecuta un análisis profundo con cualquier agente especialista sobre este reporte.</p>
            </div>
            <Card>
                <CardContent className="p-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {availableAgents.map(agentName => {
                            const agent = agentInfo[agentName];
                            if (!agent) return null;
                            const Icon = agent.icon;
                            return (
                                <Button
                                    key={agentName}
                                    variant="outline"
                                    className="flex flex-col h-24 gap-2"
                                    asChild
                                >
                                    <Link href={`${agent.href}?reportId=${reportId}`}>
                                        <Icon className="w-8 h-8 text-primary" />
                                        <span className="text-center text-xs">{agentName}</span>
                                    </Link>
                                </Button>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>
        </div>


       <Separator className="my-8" />


       {/* Detailed Sub-reports Section */}
      {report.anexos && report.anexos.length > 0 && (
        <div className="space-y-8 mt-8">
            <div className="text-center">
                <h2 className="text-3xl font-bold font-headline tracking-tight">Anexos y Análisis Profundos</h2>
                <p className="text-muted-foreground">Análisis detallados generados para este reporte.</p>
            </div>
            <div className="space-y-6">
              {report.anexos.map(renderAnexoComponent)}
            </div>
        </div>
      )}
    </div>
  );
}

export default function ReportDetailPage() {
    return (
        <ReportDetailPageClient />
    )
}
