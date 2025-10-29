'use client';

import { Suspense, useState, ChangeEvent, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HeartHandshake, AlertTriangle, Loader2, RefreshCw, UploadCloud, File, X, Save, Target } from "lucide-react";
import { runCultureAndWellbeingAgent } from '@/actions/culture-and-wellbeing-agent';
import type { CultureAndWellbeingAgentOutput, CultureAndWellbeingAgentInput } from '@/lib/types/culture-agent';
import { Skeleton } from '@/components/ui/skeleton';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { GenerateMaturityReportOutput } from '@/lib/types/questionnaire';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import Link from 'next/link';
import GenerateSubReport from '@/components/generate-sub-report';

export const maxDuration = 120;

function CultureAgentPageComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [analysisResult, setAnalysisResult] = useState<CultureAndWellbeingAgentOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisContext, setAnalysisContext] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [agentContext, setAgentContext] = useState<{ mission?: string; report?: any, reportId?: string }>({});
  const [isAnexoMode, setIsAnexoMode] = useState(false);
  const [isAnexoAttached, setIsAnexoAttached] = useState(false);

  useEffect(() => {
    const mission = searchParams.get('mission');
    const reportId = searchParams.get('reportId');
     if (mission && reportId) {
        setAgentContext({ mission, reportId });
        setAnalysisContext(`Análisis de misión específica: ${mission}`);
        setIsAnexoMode(true);
    } else if (reportId) {
      setIsAnexoMode(true);
      const storedReportsString = sessionStorage.getItem('maturityReports');
      if (storedReportsString) {
        try {
            const reports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
            const report = reports.find(r => r.report.portada.version === reportId);
            if (report) {
                setAgentContext({ report: report.report, reportId });
                setAnalysisContext(`Análisis cultural basado en el reporte de madurez: ${report.report.resumenEjecutivo.hallazgos}`);
            }
        } catch (e) {
            console.error("Failed to parse maturity reports", e);
        }
      }
    }
  }, [searchParams]);

  const handleAnalysisGenerated = (result: any) => {
    setAnalysisResult(result as CultureAndWellbeingAgentOutput);
    setIsLoading(false);
    setIsAnexoAttached(false);
  };

  const clearAnalysis = () => {
    setAnalysisResult(null);
  };
  
  const toDataURL = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files) {
        setFiles(prevFiles => [...prevFiles, ...Array.from(event.target.files!)]);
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
                description: `El análisis de Cultura y Bienestar ha sido anexado al reporte ${agentContext.reportId}.`,
            });
            setIsAnexoAttached(true);
        }
    }
  };
  
  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    toast({
        title: "Análisis de Cultura en Progreso...",
        description: `El agente está procesando la información. Esto puede tardar un momento.`,
    });
    try {
        const documentsDataUri = await Promise.all(files.map(file => toDataURL(file)));
        const orgContext = JSON.parse(sessionStorage.getItem('organizationContext') || '{}');
        
        let reportContext: string;
        if (agentContext.report) {
          reportContext = JSON.stringify(agentContext.report);
        } else {
          reportContext = analysisContext || "Análisis general de cultura solicitado sin un reporte de madurez previo.";
        }

        const input: CultureAndWellbeingAgentInput = {
          reporte_cuestionario: reportContext,
          organizationType: orgContext.organizationType || 'PyME',
          documentos_adjuntos: documentsDataUri
        };

        const result = await runCultureAndWellbeingAgent(input);
        handleAnalysisGenerated(result);
    } catch (error) {
        console.error("Error running culture agent:", error);
        toast({ title: "Error en el Análisis", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  }, [analysisContext, files, agentContext, toast]);

  const mainFinding = analysisResult?.hallazgos?.find(h => h.riesgo === 'alto' || h.riesgo === 'medio');

  const renderContent = () => {
    if (isLoading) {
      return (
         <div className="space-y-6">
            <Card><CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader><CardContent><Skeleton className="h-20 w-full" /></CardContent></Card>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card><CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader><CardContent><Skeleton className="h-64 w-full" /></CardContent></Card>
                <Card><CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader><CardContent><Skeleton className="h-64 w-full" /></CardContent></Card>
            </div>
        </div>
      )
    }

    if (!analysisResult) {
      return (
        <Card>
            <CardHeader>
                <CardTitle>Parámetros del Análisis Cultural</CardTitle>
                <CardDescription>
                    Proporciona un resumen de la situación, los resultados de una encuesta, o el problema que deseas analizar. Puedes adjuntar documentos para un análisis más completo.
                     {isAnexoMode && <span className="block mt-2 font-bold text-primary">Modo Anexo: El agente analizará el reporte de madurez completo para generar este anexo.</span>}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="report-summary">Resumen del Problema o Datos a Analizar</Label>
                    <Textarea
                        id="report-summary"
                        placeholder="Ej: 'Resultados de la encuesta de clima: el engagement del equipo de soporte ha caído 15 puntos. Los comentarios mencionan alta carga de trabajo y falta de reconocimiento...'"
                        className="min-h-[120px]"
                        value={analysisContext}
                        onChange={(e) => setAnalysisContext(e.target.value)}
                        disabled={!!agentContext.mission || !!agentContext.report}
                    />
                    {agentContext.report && <p className="text-sm text-muted-foreground">Análisis basado en el reporte de madurez: <span className="font-semibold">{agentContext.report.resumenEjecutivo.hallazgos}</span></p>}
                </div>
                 <div>
                    <Label>Adjuntar Documentos (Opcional)</Label>
                    <div 
                        className="relative flex flex-col items-center justify-center w-full p-6 mt-2 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50"
                        onClick={() => document.getElementById('file-upload')?.click()}
                    >
                        <UploadCloud className="w-10 h-10 text-muted-foreground" />
                        <p className="mt-2 text-sm text-muted-foreground">
                            <span className="font-semibold">Click para subir</span> o arrastra y suelta
                        </p>
                        <p className="text-xs text-muted-foreground">PDF (encuestas, reportes de clima, etc.)</p>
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
                    agentName="Cultura y Bienestar"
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
                    <CardTitle>Resumen Ejecutivo del Agente</CardTitle>
                    <CardDescription>{analysisResult.resumen_ejecutivo}</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm font-semibold">Nivel de Madurez Cultural: <Badge>{analysisResult.madurez_cultural.nivel}</Badge></p>
                    <p className="text-xs text-muted-foreground italic mt-1">{analysisResult.madurez_cultural.justificacion}</p>
                </CardContent>
            </Card>

            {mainFinding && (
                 <Card className="bg-amber-500/10 border-amber-500">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="h-6 w-6 text-amber-600" />
                            <CardTitle className="text-amber-800">Alerta de Riesgo: {mainFinding.categoria}</CardTitle>
                        </div>
                        <CardDescription className="text-amber-700">
                        {mainFinding.descripcion}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-4">
                             <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="destructive">Ver Detalles del Riesgo</Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Detalles del Riesgo: {mainFinding.categoria}</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            El agente ha identificado la siguiente información crítica sobre este hallazgo.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <div className="space-y-4 my-4 text-sm">
                                        <div><span className="font-semibold">Evidencia:</span> <span className="text-muted-foreground">{mainFinding.evidencia}</span></div>
                                        <div><span className="font-semibold">Causa Raíz Sugerida:</span> <span className="text-muted-foreground">{mainFinding.causa_raiz}</span></div>
                                        <div><span className="font-semibold">Impacto Estimado:</span> <span className="text-muted-foreground">{mainFinding.impacto_estimado}</span></div>
                                    </div>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cerrar</AlertDialogCancel>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                            <Button variant="outline" asChild>
                                <Link href={`/dashboard/agents/strategy-and-okrs?reportId=${agentContext.reportId}&mission=Definir un OKR para mitigar el riesgo de '${mainFinding.descripcion}'`}>
                                    <Target className="mr-2 h-4 w-4" />
                                    Proponer Plan de Acción
                                </Link>
                            </Button>
                        </div>
                        <p className="text-xs text-amber-600 mt-2">Causa Raíz Sugerida: {mainFinding.causa_raiz}</p>
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Plan de Intervención Recomendado</CardTitle>
                    <CardDescription>Acciones priorizadas por el agente para mejorar la cultura y el bienestar.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <h4 className="font-semibold text-primary">Quick Wins (0-90 días)</h4>
                        {(analysisResult.quick_wins_0_90d?.length ?? 0) > 0 ? (
                            <ul className="list-disc pl-5 mt-1 space-y-1 text-muted-foreground text-sm">
                                {analysisResult.quick_wins_0_90d?.map(win => (
                                    <li key={win.accion_id}>{win.descripcion} (Esfuerzo: {win.esfuerzo})</li>
                                ))}
                            </ul>
                        ) : <p className="text-sm text-muted-foreground">No se sugirieron Quick Wins.</p>}
                    </div>
                    {(analysisResult.roadmap_90_180d_y_12m?.length ?? 0) > 0 && (
                        <div>
                        <h4 className="font-semibold text-primary">Roadmap Estratégico</h4>
                        <ul className="list-disc pl-5 mt-1 space-y-1 text-muted-foreground text-sm">
                            {analysisResult.roadmap_90_180d_y_12m?.map(phase => 
                                phase.iniciativas.map(initiative => (
                                    <li key={initiative.iniciativa_id}>{initiative.descripcion} (Horizonte: {phase.horizonte})</li>
                                ))
                            )}
                        </ul>
                        </div>
                    )}
                </CardContent>
            </Card>
        </>
    );
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <HeartHandshake className="h-10 w-10 text-primary" />
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
              Agente de Cultura y Bienestar
            </h1>
            <p className="text-muted-foreground">
              Fortaleciendo el capital humano, el clima y el compromiso organizacional.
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
      
      {renderContent()}

    </div>
  );
}

export default function CultureAgentPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <CultureAgentPageComponent />
        </Suspense>
    )
}
