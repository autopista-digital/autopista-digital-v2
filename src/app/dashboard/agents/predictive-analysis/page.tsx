'use client';

import { Suspense, useState, useEffect, useCallback, ChangeEvent } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, BarChart2, FileText, Download, PlayCircle, LineChart, AlertTriangle, UploadCloud, File, X, Save } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from '@/components/ui/charts';
import GenerateSubReport from '@/components/generate-sub-report';
import { predictiveSimulationAgent } from '@/actions/predictive-simulation-agent';
import { PredictiveSimulationAgentOutput, PredictiveSimulationAgentInput, GenerateMaturityReportOutput } from '@/lib/types/questionnaire';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

export const maxDuration = 120;

const chartConfig = {
  impact: {
    label: "Impacto",
    color: "hsl(var(--primary))",
  },
};

const initialProjectionData = [
    { month: 'Jul', base: 4000, scenario: 4000 },
    { month: 'Ago', base: 4200, scenario: 4300 },
    { month: 'Sep', base: 4410, scenario: 4621 },
    { month: 'Oct', base: 4630, scenario: 4966 },
    { month: 'Nov', base: 4861, scenario: 5338 },
    { month: 'Dic', base: 5104, scenario: 5737 },
];

function PredictiveAnalysisPageComponent() {
    const { toast } = useToast();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [simulationResult, setSimulationResult] = useState<PredictiveSimulationAgentOutput | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [simulationContext, setSimulationContext] = useState('');
    const [files, setFiles] = useState<File[]>([]);
    const [agentContext, setAgentContext] = useState<{ mission?: string; report?: any, reportId?: string }>({});
    const [isAnexoMode, setIsAnexoMode] = useState(false);
    const [isAnexoAttached, setIsAnexoAttached] = useState(false);
    const [sliderValues, setSliderValues] = useState<number[]>([]);
    const [projectionData, setProjectionData] = useState(initialProjectionData);

    useEffect(() => {
        const mission = searchParams.get('mission');
        const reportId = searchParams.get('reportId');
        if (mission && reportId) {
            setAgentContext({ mission, reportId });
            setSimulationContext(`Análisis de misión específica: ${mission}`);
            setIsAnexoMode(true);
        } else if (reportId) {
            setIsAnexoMode(true);
            const storedReportsString = sessionStorage.getItem('maturityReports');
            if (storedReportsString) {
                const reports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
                const report = reports.find((r: any) => r.report.portada.version === reportId);
                if (report) {
                    setSimulationContext(`Análisis basado en los datos y hallazgos del reporte ${reportId}: ${report.report.resumenEjecutivo.hallazgos}`);
                    setAgentContext({ report: report.report, reportId });
                }
            }
        }
    }, [searchParams]);

    useEffect(() => {
        if(simulationResult?.analisisSensibilidad?.datos) {
            setSliderValues(new Array(simulationResult.analisisSensibilidad.datos.length).fill(0));
        }
    }, [simulationResult]);

    const handleSliderChange = (index: number, value: number[]) => {
      const newSliderValues = [...sliderValues];
      newSliderValues[index] = value[0];
      setSliderValues(newSliderValues);
      updateProjectionData(newSliderValues);
    };

    const updateProjectionData = (newSliderValues: number[]) => {
      const totalImpactFactor = newSliderValues.reduce((acc, val) => acc + val / 100, 1);
      
      const newProjectionData = initialProjectionData.map(d => ({
        ...d,
        scenario: Math.round(d.base * totalImpactFactor),
      }));

      setProjectionData(newProjectionData);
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


    const handleSimulationGenerated = (result: any) => {
        setSimulationResult(result as PredictiveSimulationAgentOutput);
        setProjectionData(initialProjectionData); // Reset chart data on new analysis
        setIsLoading(false);
        setIsAnexoAttached(false);
         toast({
            title: "Simulación Completada",
            description: "Los resultados del análisis predictivo están listos.",
        });
    };
    
    const clearSimulation = () => {
        setSimulationResult(null);
    }
    
    const handleAnexar = () => {
        if (!isAnexoMode || !agentContext.reportId || !simulationResult) return;
    
        const storedReportsString = sessionStorage.getItem('maturityReports');
        if (storedReportsString) {
            let reports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
            const reportIndex = reports.findIndex(r => r.report.portada.version === agentContext.reportId);
            
            if (reportIndex !== -1) {
                if (!reports[reportIndex].report.anexos) {
                    reports[reportIndex].report.anexos = [];
                }
                reports[reportIndex].report.anexos!.push(simulationResult);
                sessionStorage.setItem('maturityReports', JSON.stringify(reports));
    
                toast({
                    title: 'Anexo Guardado',
                    description: `El análisis Predictivo ha sido anexado al reporte ${agentContext.reportId}.`,
                });
                setIsAnexoAttached(true);
            }
        }
      };

    const handleGenerate = useCallback(async () => {
        setIsLoading(true);
        try {
            const orgContext = JSON.parse(sessionStorage.getItem('organizationContext') || '{}');
            const contextDescription = simulationContext.trim() !== '' ? simulationContext : "Simulación de escenario de crecimiento de ventas con aumento de CAC.";

            const documentsDataUri: string[] = await Promise.all(files.map(file => toDataURL(file)));

            const input: PredictiveSimulationAgentInput = {
                organizationType: orgContext.organizationType || 'PyME',
                sector: orgContext.organizationSector || 'Tecnología',
                reporte_cuestionario: agentContext.report ? JSON.stringify(agentContext.report) : contextDescription,
                documentos_adjuntos: documentsDataUri
            };
            const result = await predictiveSimulationAgent(input);
            handleSimulationGenerated(result);
        } catch (error) {
            console.error("Error generating simulation:", error);
            toast({ title: "Error en la simulación", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    }, [simulationContext, files, agentContext, toast]);

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="space-y-6">
                    <Skeleton className="h-24 w-full" />
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-1 space-y-6">
                            <Skeleton className="h-64 w-full" />
                            <Skeleton className="h-40 w-full" />
                        </div>
                        <div className="lg:col-span-2 space-y-6">
                           <Skeleton className="h-96 w-full" />
                           <Skeleton className="h-80 w-full" />
                        </div>
                    </div>
                </div>
            );
        }

        if (!simulationResult) {
            return (
                <Card>
                    <CardHeader>
                        <CardTitle>Configuración de la Simulación</CardTitle>
                        <CardDescription>
                            Describe el escenario que quieres analizar y/o adjunta un documento. Si dejas los campos en blanco, el agente ejecutará una simulación de demostración.
                             {isAnexoMode && <span className="block mt-2 font-bold text-primary">Modo Anexo: La simulación se basará en los datos y hallazgos del reporte <span className="font-mono">{agentContext.reportId}</span>.</span>}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                       <div className="space-y-2">
                            <Label htmlFor="simulation-context">Contexto o Escenario a Simular</Label>
                            <Textarea
                                id="simulation-context"
                                placeholder="Ej: 'Simular el impacto en el runway si el CAC aumenta un 20% y el churn baja un 5% durante los próximos 12 meses...'"
                                className="min-h-[120px]"
                                value={simulationContext}
                                onChange={(e) => setSimulationContext(e.target.value)}
                                disabled={!!agentContext.report || !!agentContext.mission}
                            />
                            {agentContext.report && <p className="text-sm text-muted-foreground">Análisis basado en el reporte de madurez: <span className="font-semibold">{agentContext.report.resumenEjecutivo.hallazgos}</span></p>}
                        </div>
                        <div>
                            <Label>Adjuntar Documento de Contexto (Opcional)</Label>
                            <p className="text-sm text-muted-foreground mb-2">Sube un reporte financiero, plan estratégico o cualquier PDF para un análisis más robusto (máx. 10MB).</p>
                             <div 
                                className="relative flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50"
                                onClick={() => document.getElementById('file-upload')?.click()}
                            >
                                <UploadCloud className="w-10 h-10 text-muted-foreground" />
                                <p className="mt-2 text-sm text-muted-foreground">
                                    <span className="font-semibold">Click para subir</span> o arrastra y suelta
                                </p>
                                <p className="text-xs text-muted-foreground">PDF</p>
                                <Input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept="application/pdf" multiple />
                            </div>
                            {files.length > 0 && (
                                <div className="mt-4 space-y-2">
                                    <h4 className="font-medium text-sm">Archivos adjuntos:</h4>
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
                            agentName="Análisis Predictivo"
                            onGenerate={handleGenerate}
                            isLoading={isLoading}
                        />
                    </CardFooter>
                </Card>
            );
        }
        
        const mainScenario = simulationResult.escenarios_simulados?.[0];
        const sensitivityData = (simulationResult.analisisSensibilidad?.datos || []).map(d => ({
            variable: d.variable,
            impact: d.impacto_en_varianza * 100
        })).sort((a,b) => b.impact - a.impact);
        
        const causalLabMission = `Validar causalmente la hipótesis del escenario predictivo: "${simulationResult.resumen}"`;
        const causalLabHref = `/dashboard/agents/causal-lab?reportId=${agentContext.reportId}&mission=${encodeURIComponent(causalLabMission)}`;


        return (
            <div className="space-y-8">
                {/* Executive Summary & Key Data */}
                <Card className="bg-primary/5 border-primary/20">
                    <CardHeader>
                        <CardTitle>{simulationResult.titulo}</CardTitle>
                        <CardDescription>{simulationResult.resumen}</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(mainScenario?.proyecciones || []).map((data, i) => (
                            <div key={i} className={`p-3 border rounded-lg ${i === 0 ? 'bg-red-500/10' : 'bg-muted/50'}`}>
                                <p className={`text-sm font-medium ${i === 0 ? 'text-red-600' : 'text-muted-foreground'}`}>{data.metrica}</p>
                                <p className="text-xl font-bold">{data.valor}</p>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Controls & Recommendations */}
                    <div className="lg:col-span-1 flex flex-col gap-8">
                         <Card>
                            <CardHeader>
                                <CardTitle>Panel de Simulación</CardTitle>
                                <CardDescription>Ajusta las variables clave y observa el impacto.</CardDescription>
                            </CardHeader>
                             <CardContent className="space-y-6">
                                {(simulationResult.analisisSensibilidad?.datos || []).slice(0, 4).map((d, i) => (
                                <div key={i} className="space-y-2">
                                    <Label htmlFor={`slider-${i}`}>{d.variable} ({sliderValues[i]}%)</Label>
                                    <Slider id={`slider-${i}`} defaultValue={[0]} value={[sliderValues[i]]} onValueChange={(value) => handleSliderChange(i, value)} max={25} min={-25} step={5} />
                                </div>
                                ))}
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader><CardTitle className="text-lg">Recomendaciones del Agente</CardTitle></CardHeader>
                            <CardContent>
                                <ul className="list-decimal list-inside space-y-3 text-sm">
                                    {(simulationResult.recomendaciones_generales || []).map((rec, index) => (
                                        <li key={index}>{rec}</li>
                                    ))}
                                </ul>
                                <div className="mt-6 flex flex-col gap-2">
                                    <Button variant="outline" asChild>
                                      <Link href={causalLabHref}>
                                        <FileText className="mr-2 h-4 w-4" /> 
                                        Enviar a Laboratorio Causal
                                      </Link>
                                    </Button>
                                    <Button variant="outline"><Download className="mr-2 h-4 w-4" /> Exportar a Reporte</Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Charts */}
                    <div className="lg:col-span-2 flex flex-col gap-8">
                        {/* Projection Chart */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Proyección de KPI Principal</CardTitle>
                                <CardDescription>Proyección a 6 meses del KPI seleccionado en el escenario base vs. el escenario simulado.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={350}>
                                    <BarChart data={projectionData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="base" fill="hsl(var(--muted-foreground))" name="Proyección Base" />
                                        <Bar dataKey="scenario" fill="hsl(var(--primary))" name="Escenario Simulado" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                        
                         {/* Sensitivity Analysis */}
                        {simulationResult.analisisSensibilidad && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><AlertTriangle className="text-amber-500"/>Análisis de Sensibilidad (Tornado Chart)</CardTitle>
                                    <CardDescription>{simulationResult.analisisSensibilidad.resumen}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={sensitivityData} layout="vertical" margin={{ left: 120 }}>
                                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                            <XAxis type="number" unit="%" />
                                            <YAxis dataKey="variable" type="category" width={120} tick={{ fontSize: 12 }} />
                                            <Tooltip formatter={(value) => `${(value as number).toFixed(2)}%`} />
                                            <Bar dataKey="impact" name="Contribución a la Varianza" fill="var(--color-impact)" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        );
    }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <LineChart className="h-10 w-10 text-primary" />
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
              Análisis Predictivo y Simulación
            </h1>
            <p className="text-muted-foreground">
              Explorando escenarios futuros para anticipar riesgos y oportunidades.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
            {simulationResult && (
                <Button variant="outline" onClick={clearSimulation} disabled={isLoading}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Limpiar Simulación
                </Button>
            )}
            {isAnexoMode && simulationResult && !isAnexoAttached && (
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


export default function PredictiveAnalysisPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <PredictiveAnalysisPageComponent />
        </Suspense>
    )
}
