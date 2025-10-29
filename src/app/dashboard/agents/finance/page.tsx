'use client';

import { Suspense, useState, ChangeEvent, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Landmark, TrendingUp, TrendingDown, Loader2, RefreshCw, UploadCloud, File, X, Save } from "lucide-react";
import { runFinanceAgent } from '@/actions/finance-agent';
import type { FinanceAgentOutput, FinanceAgentInput, GenerateMaturityReportOutput } from '@/lib/types/questionnaire';
import { Skeleton } from '@/components/ui/skeleton';
import { Label } from '@/components/ui/label';
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from '@/hooks/use-toast';
import GenerateSubReport from '@/components/generate-sub-report';

export const maxDuration = 120;

function FinanceAgentPageComponent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const [analysisResult, setAnalysisResult] = useState<FinanceAgentOutput | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [analysisContext, setAnalysisContext] = useState('');
    const [files, setFiles] = useState<File[]>([]);
    const [agentContext, setAgentContext] = useState<{ mission?: string; report?: any, reportId?: string }>({});
    const [isAnexoMode, setIsAnexoMode] = useState(false);
    const [isAnexoAttached, setIsAnexoAttached] = useState(false);

    // State for simulation
    const [salesAdjustment, setSalesAdjustment] = useState(15);
    const [costsAdjustment, setCostsAdjustment] = useState(-5);
    const [priceAdjustment, setPriceAdjustment] = useState(10);
    const [simulatedScenario, setSimulatedScenario] = useState<any>(null);

    const baseData = { revenue: 500, costs: 300, ebitda: 200 };

    const runSimulation = () => {
        const newRevenue = baseData.revenue * (1 + salesAdjustment / 100) * (1 + priceAdjustment / 100);
        const newCosts = baseData.costs * (1 + costsAdjustment / 100);
        const newEbitda = newRevenue - newCosts;
        setSimulatedScenario({
            revenue: newRevenue,
            costs: newCosts,
            ebitda: newEbitda,
        });
        toast({
            title: "Simulación Completa",
            description: "El escenario simulado ha sido calculado y añadido a la tabla.",
        });
    };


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
                        setAnalysisContext(`Análisis basado en el reporte de madurez completo: ${report.report.resumenEjecutivo.hallazgos}`);
                    }
                } catch(e) {
                    console.error("Failed to parse maturity reports", e);
                }
            }
        }
    }, [searchParams]);

    const handleAnalysisGenerated = (result: any) => {
        setAnalysisResult(result as FinanceAgentOutput);
        setIsLoading(false);
        setIsAnexoAttached(false); // Reset attachment status on new generation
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
                    description: `El análisis de Finanzas ha sido anexado al reporte ${agentContext.reportId}.`,
                });
                setIsAnexoAttached(true);
            }
        }
    }
    
    const handleGenerate = useCallback(async () => {
        setIsLoading(true);
        toast({
            title: "Análisis Financiero en Progreso...",
            description: `El agente está procesando la información. Esto puede tardar un momento.`,
        });
        try {
            const documentsDataUri = await Promise.all(files.map(file => toDataURL(file)));
            
            let reportContext: string;
            if (agentContext.report) {
                reportContext = JSON.stringify(agentContext.report);
            } else {
                reportContext = analysisContext || "Análisis financiero general solicitado sin un reporte de madurez previo.";
            }
            
            const input: FinanceAgentInput = {
                reporte_cuestionario: reportContext,
                documentos_adjuntos: documentsDataUri,
            };

            const result = await runFinanceAgent(input);
            handleAnalysisGenerated(result);
        } catch (error) {
            console.error("Error running finance agent:", error);
            toast({ title: "Error en el Análisis", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    }, [analysisContext, files, agentContext, toast]);


    const renderContent = () => {
      if (isLoading) {
        return <Skeleton className="h-96 w-full" />
      }

      if (!analysisResult) {
          return (
             <Card>
                <CardHeader>
                    <CardTitle>Parámetros del Análisis</CardTitle>
                    <CardDescription>
                       Proporciona un resumen del problema o el reporte financiero que deseas analizar. Puedes adjuntar documentos para un análisis más robusto.
                        {isAnexoMode && <span className="block mt-2 font-bold text-primary">Modo Anexo: El agente analizará el reporte de madurez completo para generar este anexo.</span>}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="report-summary">Resumen del Problema o Reporte a Analizar</Label>
                        <Textarea
                            id="report-summary"
                            placeholder="Ej: 'Nuestro margen bruto ha caído un 15% en el último trimestre y el flujo de caja es negativo. Necesitamos identificar las causas y un plan de acción para recuperar la rentabilidad...'"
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
                            <p className="text-xs text-muted-foreground">PDF (reportes financieros, balances, etc.)</p>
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
                        agentName="Finanzas"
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
                    <CardTitle>Resumen Ejecutivo del Agente Financiero</CardTitle>
                    <CardDescription>{analysisResult.executiveSummary}</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm font-semibold">Áreas Afectadas: {(analysisResult.affectedSubareas || []).join(', ')}</p>
                </CardContent>
            </Card>

            <Tabs defaultValue="actions">
                <TabsList>
                <TabsTrigger value="actions">Plan de Acción Propuesto</TabsTrigger>
                <TabsTrigger value="simulations">Simulaciones "What-If"</TabsTrigger>
                </TabsList>
                
                <TabsContent value="actions" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Flujo de Trabajo Recomendado</CardTitle>
                            <CardDescription>Pasos priorizados por el agente para abordar el problema de: <span className="font-semibold text-foreground">{analysisResult.mainProblem}</span></CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {(analysisResult.proposedWorkflow || []).map(phase => (
                                <div key={phase.phase}>
                                    <h3 className="font-semibold text-primary">{phase.phase}</h3>
                                    <ul className="list-disc pl-5 mt-1 space-y-1 text-muted-foreground text-sm">
                                        {phase.actions.map(action => <li key={action}>{action}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="simulations" className="mt-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Palancas de Simulación</CardTitle>
                        <CardDescription>Ajuste las variables para crear escenarios.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="sales-slider">Ajuste de Ventas ({salesAdjustment}%)</Label>
                            <Slider id="sales-slider" value={[salesAdjustment]} onValueChange={(val) => setSalesAdjustment(val[0])} max={50} min={-50} step={5} />
                        </div>
                        <div className="space-y-2">
                             <Label htmlFor="costs-slider">Ajuste de Costos ({costsAdjustment}%)</Label>
                             <Slider id="costs-slider" value={[costsAdjustment]} onValueChange={(val) => setCostsAdjustment(val[0])} max={20} min={-20} step={1} />
                        </div>
                         <div className="space-y-2">
                             <Label htmlFor="price-slider">Cambio de Precio ({priceAdjustment}%)</Label>
                             <Slider id="price-slider" value={[priceAdjustment]} onValueChange={(val) => setPriceAdjustment(val[0])} max={25} step={1} />
                        </div>
                        <Button className="w-full" onClick={runSimulation}>Correr Simulación</Button>
                    </CardContent>
                    </Card>

                    <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Comparación de Escenarios</CardTitle>
                        <CardDescription>Impacto estimado de sus decisiones en los KPIs clave.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead>Métrica</TableHead>
                            <TableHead>Caso Base</TableHead>
                            {simulatedScenario && <TableHead className="text-primary">Tu Simulación</TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow>
                                <TableCell>Ingresos (miles)</TableCell>
                                <TableCell>$ {baseData.revenue.toFixed(0)}</TableCell>
                                {simulatedScenario && <TableCell className="font-bold text-primary">$ {simulatedScenario.revenue.toFixed(0)}</TableCell>}
                            </TableRow>
                             <TableRow>
                                <TableCell>Costos (miles)</TableCell>
                                <TableCell>$ {baseData.costs.toFixed(0)}</TableCell>
                                {simulatedScenario && <TableCell className="font-bold text-primary">$ {simulatedScenario.costs.toFixed(0)}</TableCell>}
                            </TableRow>
                             <TableRow>
                                <TableCell className="font-bold">EBITDA (miles)</TableCell>
                                <TableCell className="font-bold">$ {baseData.ebitda.toFixed(0)}</TableCell>
                                {simulatedScenario && <TableCell className="font-bold text-primary">$ {simulatedScenario.ebitda.toFixed(0)}</TableCell>}
                            </TableRow>
                        </TableBody>
                        </Table>
                    </CardContent>
                    </Card>
                </div>
                </TabsContent>
            </Tabs>
          </>
      )
    }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Landmark className="h-10 w-10 text-primary" />
            <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
                Agente de Finanzas
            </h1>
            <p className="text-muted-foreground">
                Optimizando la salud financiera y la rentabilidad de su organización.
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


export default function FinanceAgentPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <FinanceAgentPageComponent />
        </Suspense>
    )
}
