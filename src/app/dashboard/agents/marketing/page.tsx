'use client';

import { useState, Suspense, useCallback, ChangeEvent, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Megaphone, Bot, Loader2, TrendingUp, Filter, TestTube, ArrowRight, RefreshCw, Lightbulb, UploadCloud, File, X, Save, DollarSign, MousePointerClick, TrendingDown, Target as TargetIcon } from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { runMarketingAgent } from '@/actions/marketing-agent';
import {
    MarketingAgentInput,
    MarketingAgentOutput,
    MarketingSnapshot,
    MarketingExperiment
} from '@/lib/types/marketing';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import GenerateSubReport from '@/components/generate-sub-report';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useSearchParams } from 'next/navigation';
import { GenerateMaturityReportOutput } from '@/lib/types/questionnaire';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';


export const maxDuration = 120;

// Mock Data for KPI baseline, this would be fetched in a real scenario
const mockMarketingSnapshot: MarketingSnapshot = {
  dateFrom: "2024-07-01",
  dateTo: "2024-07-31",
  channels: [
    { channel: "google_ads", cost: 5000, impressions: 250000, clicks: 10000, conversions: 200, conversionValue: 30000 },
    { channel: "organic_search", impressions: 500000, clicks: 15000, conversions: 300, conversionValue: 45000 },
    { channel: "email", cost: 500, clicks: 2000, conversions: 50, conversionValue: 7500 },
    { channel: "linkedin_ads", cost: 2000, impressions: 80000, clicks: 1500, conversions: 15, conversionValue: 4500 },
  ],
  totalCost: 7500,
  totalConversions: 565,
  cac: 13.27,
  ltv: 42.50,
  roas: 5.8
};

const getExperimentIcon = (type: MarketingExperiment['type']) => {
    switch (type) {
        case 'landing': return '📄';
        case 'ad_copy': return '✍️';
        case 'audience': return '👥';
        case 'email': return '📧';
        case 'pricing': return '💰';
        case 'awareness': return '📢';
        default: return '🧪';
    }
}

const toDataURL = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
});


function MarketingAgentPageComponent() {
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const [analysisResult, setAnalysisResult] = useState<MarketingAgentOutput | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [files, setFiles] = useState<File[]>([]);
    const [mission, setMission] = useState('');
    const [agentContext, setAgentContext] = useState<{ mission?: string; report?: any, reportId?: string }>({});
    const [isAnexoMode, setIsAnexoMode] = useState(false);
    const [isAnexoAttached, setIsAnexoAttached] = useState(false);

    useEffect(() => {
        const mission = searchParams.get('mission');
        const reportId = searchParams.get('reportId');
        if (mission && reportId) {
            setMission(mission);
            setAgentContext({ mission, reportId });
            setIsAnexoMode(true);
        } else if (reportId) {
            setIsAnexoMode(true);
            const storedReportsString = sessionStorage.getItem('maturityReports');
            if (storedReportsString) {
                try {
                    const reports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
                    const report = reports.find(r => r.report.portada.version === reportId);
                    if (report) {
                        const summary = `Análisis de marketing basado en el reporte de madurez completo.`;
                        setMission(summary);
                        setAgentContext({ report: report.report, reportId });
                    }
                } catch (e) {
                    console.error("Failed to parse maturity reports", e);
                }
            }
        }
    }, [searchParams]);

    const handleAnalysisGenerated = (result: any) => {
        setAnalysisResult(result as MarketingAgentOutput);
        setIsLoading(false);
        setIsAnexoAttached(false);
    };
    
    const clearAnalysis = () => {
        setAnalysisResult(null);
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            setFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
        }
    };

    const removeFile = (index: number) => {
        setFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
    };

    const handleAnexar = () => {
        if (!isAnexoMode || !agentContext.reportId || !analysisResult) return;

        const storedReportsString = sessionStorage.getItem('maturityReports');
        if (storedReportsString) {
            let reports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
            const reportIndex = reports.findIndex(r => r.report.portada.version === agentContext.reportId);
            
            if (reportIndex !== -1) {
                if (!reports[reportIndex].report.anexos) {
                    reports[reportIndex].report.anexos = [];
                }
                reports[reportIndex].report.anexos!.push(analysisResult);
                sessionStorage.setItem('maturityReports', JSON.stringify(reports));

                toast({
                    title: 'Anexo Guardado',
                    description: `El análisis de Marketing ha sido anexado al reporte ${agentContext.reportId}.`,
                });
                setIsAnexoAttached(true);
            }
        }
    };

    const handleGenerate = useCallback(async () => {
        setIsLoading(true);
        try {
            const documentsDataUri = await Promise.all(files.map(toDataURL));
            const orgContext = JSON.parse(sessionStorage.getItem('organizationContext') || '{}');
            
            const input: MarketingAgentInput = {
              orgId: orgContext.organizationName || "org-123",
              snapshot: mockMarketingSnapshot,
              mission: mission || "Generar un plan de crecimiento general, identificando las 3 mayores fugas del funnel y proponiendo 5 experimentos para abordarlas.",
              documentos_adjuntos: documentsDataUri,
            };
      
            if(agentContext.report) {
              input.preDiagnosisReport = JSON.stringify(agentContext.report);
            }

            const result = await runMarketingAgent(input);
            handleAnalysisGenerated(result);

        } catch (error) {
            console.error("Error running marketing agent:", error);
            toast({ title: "Error en el Análisis", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    }, [files, mission, agentContext, toast]);
    
    const renderContent = () => {
        if (isLoading) {
            return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
        }

        if (!analysisResult) {
            return (
                <Card>
                    <CardHeader>
                        <CardTitle>Parámetros del Análisis de Marketing</CardTitle>
                        <CardDescription>
                            Define una misión específica para el agente o adjunta documentos de contexto. Si no, ejecutará un análisis general.
                            {isAnexoMode && <span className="block mt-2 font-bold text-primary">Modo Anexo: El agente analizará el reporte de madurez completo para generar este anexo.</span>}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                         <div className="space-y-2">
                            <Label htmlFor="mission-context">Misión o Foco del Análisis</Label>
                            <Textarea
                                id="mission-context"
                                placeholder="Ej: 'Analizar la caída del 15% en el ROAS de las campañas de Google Ads y proponer experimentos para optimizar la inversión...'"
                                className="min-h-[100px]"
                                value={mission}
                                onChange={(e) => setMission(e.target.value)}
                                disabled={!!agentContext.mission || !!agentContext.report}
                            />
                            {agentContext.report && <p className="text-sm text-muted-foreground">Análisis basado en el reporte de madurez: <span className="font-semibold">{agentContext.report.resumenEjecutivo.hallazgos}</span></p>}
                        </div>
                        <div>
                            <Label>Adjuntar Documentos (Planes de marketing, estudios de mercado, etc.)</Label>
                             <div 
                                className="relative flex flex-col items-center justify-center w-full p-6 mt-2 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50"
                                onClick={() => document.getElementById('file-upload')?.click()}
                            >
                                <UploadCloud className="w-10 h-10 text-muted-foreground" />
                                <p className="mt-2 text-sm text-muted-foreground">
                                    <span className="font-semibold">Click para subir</span> o arrastra y suelta
                                </p>
                                <p className="text-xs text-muted-foreground">PDFs</p>
                                <Input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept="application/pdf" multiple />
                            </div>
                             {files.length > 0 && (
                                <div className="mt-4 space-y-2">
                                    <h4 className="text-sm font-medium">Archivos adjuntos:</h4>
                                    <ul className="grid grid-cols-1 gap-2">
                                    {files.map((file, index) => (
                                        <li key={index} className="flex items-center justify-between p-2 text-sm rounded-md bg-muted">
                                            <div className="flex items-center gap-2 truncate">
                                                <File className="w-4 h-4" />
                                                <span className="truncate">{file.name}</span>
                                            </div>
                                            <button onClick={() => removeFile(index)} className="p-1 rounded-full hover:bg-background">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </li>
                                    ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </CardContent>
                    <CardFooter>
                         <GenerateSubReport
                            agentName="Marketing & Growth"
                            onGenerate={handleGenerate}
                            isLoading={isLoading}
                        />
                    </CardFooter>
                </Card>
            );
        }

        return (
             <>
                <Card className="bg-primary/5">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Lightbulb className="h-6 w-6 text-primary"/>Resumen Ejecutivo del Agente</CardTitle>
                        <CardDescription>{analysisResult.summary}</CardDescription>
                    </CardHeader>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Plan de Experimentos Recomendados</CardTitle>
                        <CardDescription>Acciones priorizadas por el agente para optimizar el funnel de crecimiento.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Accordion type="single" collapsible className="w-full" defaultValue={analysisResult.recommendedExperiments?.[0]?.id}>
                            {analysisResult.recommendedExperiments.map(exp => (
                                <AccordionItem value={exp.id} key={exp.id}>
                                    <AccordionTrigger>
                                        <div className="flex justify-between items-center w-full pr-4">
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">{getExperimentIcon(exp.type)}</span>
                                                <div className="text-left">
                                                    <p className="font-semibold">{exp.title}</p>
                                                    <p className="text-sm text-muted-foreground">{exp.hypothesis}</p>
                                                </div>
                                            </div>
                                            <Badge>ICE Score: {exp.priorityScore}</Badge>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="pl-12">
                                        <div className="space-y-3">
                                            <h4 className="font-semibold">Pasos para la Implementación:</h4>
                                            <ul className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                                                {exp.steps.map((step, i) => <li key={i}>{step}</li>)}
                                            </ul>
                                            <div className="flex gap-4 text-xs font-mono">
                                                <span>Costo Estimado: ${exp.estimatedCost}</span>
                                                <span>Impacto Potencial: {exp.estimatedImpactPct ?? 'N/A'}%</span>
                                                <span>Responsable: {exp.owner || 'No asignado'}</span>
                                            </div>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>
                
                {analysisResult.recommendedBudgetAllocation && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Asignación de Presupuesto Sugerida</CardTitle>
                            <CardDescription>Distribución óptima del presupuesto disponible según el análisis del agente.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-wrap gap-4">
                            {analysisResult.recommendedBudgetAllocation.map(({ channel, amount }) => (
                                <div key={channel} className="p-4 border rounded-lg text-center bg-muted/50">
                                    <p className="text-sm font-medium text-muted-foreground capitalize">{channel.replace('_', ' ')}</p>
                                    <p className="text-xl font-bold">${amount.toLocaleString()}</p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}
            </>
        );
    }

  return (
    <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
            <Megaphone className="h-10 w-10 text-primary" />
            <div>
                <h1 className="text-4xl font-bold font-headline tracking-tight">
                Agente de Marketing & Growth
                </h1>
                <p className="text-muted-foreground">
                Diagnosticando canales, priorizando experimentos y optimizando el crecimiento.
                </p>
            </div>
            </div>
            <div className="flex items-center gap-2">
                {analysisResult && (
                    <Button variant="outline" onClick={clearAnalysis} disabled={isLoading}>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Limpiar Análisis
                    </Button>
                )}
                {isAnexoMode && analysisResult && !isAnexoAttached && (
                    <Button onClick={handleAnexar}>
                        <Save className="mr-2 h-4 w-4" />
                        Anexar al Reporte
                    </Button>
                )}
                {isAnexoAttached && (
                    <Button disabled>
                        <Save className="mr-2 h-4 w-4" />
                        Anexo Guardado ✔
                    </Button>
                )}
            </div>
        </div>

        {/* Dynamic KPIs based on mockMarketingSnapshot */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <KpiCard title="CAC (Costo Adquisición)" value={`$${mockMarketingSnapshot.cac?.toFixed(2) ?? 'N/A'}`} trend="up" trendValue="+8% vs. Jun" icon={DollarSign} confidence="Alta" source="Snapshot" />
            <KpiCard title="ROAS (Retorno Inversión)" value={`${mockMarketingSnapshot.roas?.toFixed(1) ?? 'N/A'}x`} trend="down" trendValue="-12% vs. Jun" icon={TrendingUp} confidence="Alta" source="Snapshot" />
            <KpiCard title="Leads Generados" value={mockMarketingSnapshot.totalConversions?.toString() ?? 'N/A'} trend="up" trendValue="+5% vs. Jun" icon={TargetIcon} confidence="Alta" source="Snapshot" />
            <KpiCard title="Tasa de Conversión" value={`${(mockMarketingSnapshot.totalConversions ?? 0) / ((mockMarketingSnapshot.channels[0].clicks ?? 0) + (mockMarketingSnapshot.channels[1].clicks ?? 0)) * 100}%`} trend="down" trendValue="-0.3% vs. Jun" icon={MousePointerClick} confidence="Alta" source="Snapshot" />
        </div>
        
        {renderContent()}

    </div>
  );
}

export default function MarketingAgentPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <MarketingAgentPageComponent />
        </Suspense>
    )
}
