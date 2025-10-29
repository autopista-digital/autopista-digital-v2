'use client';

import { Suspense, useState, ChangeEvent, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FlaskConical, TestTube, Lightbulb, Users, FilePlus2, Loader2, RefreshCw, UploadCloud, File, X, Save, ArrowRight, Beaker, Calculator } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from '@/components/ui/charts';
import GenerateSubReport from '@/components/generate-sub-report';
import { causalityLabAgent } from '@/ai/flows/causality-lab-agent';
import type { CausalityLabAgentOutput, CausalityLabAgentInput } from '@/lib/types/causality-lab-agent';
import { Skeleton } from '@/components/ui/skeleton';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useSearchParams } from 'next/navigation';
import { GenerateMaturityReportOutput } from '@/lib/types/questionnaire';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { agentInfo } from '@/app/report/[reportId]/page';

export const maxDuration = 120;

function CausalLabPageComponent() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [analysisResult, setAnalysisResult] = useState<CausalityLabAgentOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisContext, setAnalysisContext] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [agentContext, setAgentContext] = useState<{ mission?: string; report?: any, reportId?: string }>({});
  const [isAnexoMode, setIsAnexoMode] = useState(false);
  const [isAnexoAttached, setIsAnexoAttached] = useState(false);

  const [baselineConversion, setBaselineConversion] = useState('15');
  const [mde, setMde] = useState('2');
  const [sampleSize, setSampleSize] = useState<number | string>('--');

  useEffect(() => {
    const mission = searchParams.get('mission');
    const reportId = searchParams.get('reportId');
    if (mission && reportId) {
      setAnalysisContext(mission);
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
            const summary = `Análisis causal basado en el reporte: ${report.report.resumenEjecutivo.hallazgos}`;
            setAnalysisContext(summary);
            setAgentContext({ report: report.report, reportId });
          }
        } catch (e) {
          console.error("Failed to parse maturity reports", e);
        }
      }
    }
  }, [searchParams]);

  const handleAnalysisGenerated = (result: any) => {
    setAnalysisResult(result as CausalityLabAgentOutput);
    setIsLoading(false);
    setIsAnexoAttached(false);
  };

  const clearAnalysis = () => {
    setAnalysisResult(null);
    setAnalysisContext('');
    setFiles([]);
  };

  const toDataURL = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
  });

  const generateAgentInput = useCallback(async (): Promise<CausalityLabAgentInput> => {
    const orgContext = JSON.parse(sessionStorage.getItem('organizationContext') || '{}');
    const documentsDataUri = await Promise.all(files.map(file => toDataURL(file)));
    return {
        organizationType: orgContext.organizationType || 'PyME',
        reporte_cuestionario: agentContext.report ? JSON.stringify(agentContext.report) : analysisContext || agentContext.mission || "Análisis causal de una campaña de marketing de Q2 sobre la retención de clientes.",
        flujos_previos: agentContext.report ? [JSON.stringify(agentContext.report)] : [],
        documentos_adjuntos: documentsDataUri
    };
  }, [analysisContext, files, agentContext]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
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
                description: `El análisis de Laboratorio Causal ha sido anexado al reporte ${agentContext.reportId}.`,
            });
            setIsAnexoAttached(true);
        }
    }
  };

  const calculateSampleSize = () => {
    const p1 = parseFloat(baselineConversion) / 100; // Baseline conversion rate
    const minEffect = parseFloat(mde) / 100; // Minimum detectable effect

    if (isNaN(p1) || isNaN(minEffect) || p1 <= 0 || p1 >= 1 || minEffect <= 0) {
      toast({
        title: 'Valores inválidos',
        description: 'Por favor, introduce valores válidos para la tasa de conversión (0-100) y el MDE (>0).',
        variant: 'destructive',
      });
      setSampleSize('--');
      return;
    }

    const p2 = p1 + minEffect * p1; // Target conversion rate

    if (p2 >= 1) {
        toast({
            title: 'Efecto demasiado grande',
            description: 'La tasa de conversión objetivo no puede ser mayor o igual al 100%.',
            variant: 'destructive',
        });
        setSampleSize('--');
        return;
    }
    
    // Z-scores for 95% confidence (alpha=0.05) and 80% power (beta=0.20)
    const zAlpha = 1.96; 
    const zBeta = 0.84; 

    const part1 = Math.pow(zAlpha, 2) * p1 * (1 - p1);
    const part2 = Math.pow(zBeta, 2) * p2 * (1 - p2);
    const denominator = Math.pow(p2 - p1, 2);

    const n = Math.ceil((part1 + part2) / denominator);

    setSampleSize(n.toLocaleString());
  };

  const renderContent = () => {
    if (isLoading) {
        return (
            <div className="space-y-6">
                <Card><CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader><CardContent><Skeleton className="h-24 w-full" /></CardContent></Card>
                <Card><CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader><CardContent><Skeleton className="h-64 w-full" /></CardContent></Card>
            </div>
        );
    }
    
    if (!analysisResult) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Parámetros del Análisis Causal</CardTitle>
            <CardDescription>
              Describe la intervención, hipótesis o pregunta que deseas investigar. Puedes adjuntar documentos con datos o contexto.
              {isAnexoMode && <span className="block mt-2 font-bold text-primary">Modo Anexo: El agente analizará el reporte de madurez completo para generar este anexo.</span>}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="analysis-context">Hipótesis o Intervención a Analizar</Label>
                <Textarea
                    id="analysis-context"
                    placeholder="Ej: '¿La implementación del nuevo programa de onboarding (variable A) tuvo un efecto causal en la reducción de la tasa de churn (variable B) en los primeros 30 días? Adjunto los datos de las cohortes...'."
                    className="min-h-[120px]"
                    value={analysisContext}
                    onChange={(e) => setAnalysisContext(e.target.value)}
                     disabled={!!agentContext.mission || !!agentContext.report}
                />
                 {agentContext.report && <p className="text-sm text-muted-foreground">Análisis basado en el reporte de madurez: <span className="font-semibold">{agentContext.report.resumenEjecutivo.hallazgos}</span></p>}
            </div>
            <div>
              <Label>Adjuntar Documentos (Datos, Reportes, etc.)</Label>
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
                    agentName="Laboratorio Causal"
                    getAgentInput={generateAgentInput}
                    onSubReportGenerated={handleAnalysisGenerated}
                    setLoading={setIsLoading}
                />
            </CardFooter>
        </Card>
      );
    }

    const mainInsight = analysisResult.datosClave?.[0];
    const initiative = analysisResult.iniciativas?.[0];
    
    const parseEffect = (effectString: string | undefined): number => {
        if (!effectString) return 0;
        const match = effectString.match(/[+-]?\s*(\d+(\.\d+)?)/);
        return match ? parseFloat(match[1]) : NaN;
    };
    
    const baseUplift = parseEffect(initiative?.efecto_causal_estimado);

    const upliftData = !isNaN(baseUplift) 
        ? (initiative?.segmentacion || []).map((seg) => ({
            segment: seg,
            uplift: baseUplift * (1 + (Math.random() - 0.5) * 0.4),
        }))
        : [];

    const winningSegment = upliftData.length > 0 ? upliftData.reduce((max, current) => (current.uplift > max.uplift ? current : max), upliftData[0]) : null;
    
    const suggestedAgentName = initiative?.agente_sugerido_siguiente_paso;
    const NextAgentIcon = (suggestedAgentName ? agentInfo[suggestedAgentName as keyof typeof agentInfo]?.icon : null) || ArrowRight;
    const nextAgentHref = (suggestedAgentName ? agentInfo[suggestedAgentName as keyof typeof agentInfo]?.href : '#') || '#';

    const nextStepMission = initiative ? 
      `Implementar plan basado en el hallazgo causal de '${initiative.descripcion}' que demostró un efecto de ${initiative.efecto_causal_estimado}.` 
      : "Implementar plan basado en hallazgos del Laboratorio Causal.";

    const nextStepHref = `${nextAgentHref}?reportId=${agentContext.reportId}&mission=${encodeURIComponent(nextStepMission)}`;


    return (
        <>
            {mainInsight && (
                <Card className="bg-blue-500/10 border-blue-500">
                    <CardHeader>
                    <div className="flex items-center gap-3">
                        <Lightbulb className="h-6 w-6 text-blue-600" />
                        <CardTitle className="text-blue-800">Insight Causal Clave: {mainInsight.metrica}</CardTitle>
                    </div>
                    <CardDescription className="text-blue-700">
                        {analysisResult.titulo}
                    </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-lg font-semibold">El agente ha estimado un impacto de <span className="font-bold">{mainInsight.valor}</span>.</p>
                        <p className="text-sm text-muted-foreground">{analysisResult.resumen_ejecutivo}</p>
                        {suggestedAgentName && (
                        <div className="mt-4">
                            <Button asChild>
                                <Link href={nextStepHref}>
                                    <NextAgentIcon className="mr-2 h-4 w-4" />
                                    Implementar con {suggestedAgentName}
                                </Link>
                            </Button>
                        </div>
                        )}
                    </CardContent>
                </Card>
            )}

            <Tabs defaultValue="experiments">
                <TabsList>
                <TabsTrigger value="experiments">Resultados de Experimentos</TabsTrigger>
                <TabsTrigger value="designer">Diseñador de Experimentos (A/B Test)</TabsTrigger>
                </TabsList>
                
                <TabsContent value="experiments" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Gráfico de Uplift por Segmento</CardTitle>
                            <CardDescription>Impacto causal estimado por el agente en diferentes segmentos de la población (datos de ejemplo).</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={350}>
                                <BarChart data={upliftData}>
                                    <XAxis dataKey="segment" />
                                    <YAxis label={{ value: 'Uplift Estimado (p.p.)', angle: -90, position: 'insideLeft' }}/>
                                    <Tooltip formatter={(value) => typeof value === 'number' ? value.toFixed(2) : value} />
                                    <Legend />
                                    <Bar dataKey="uplift" name="Efecto Causal (Uplift)" fill="#8884d8" />
                                </BarChart>
                            </ResponsiveContainer>
                            {initiative && (
                                <div className="mt-4 p-3 bg-muted rounded-lg text-sm">
                                    <Badge variant="outline" className="mb-2">Detalles del Análisis</Badge>
                                    <p>
                                        El agente analizó la iniciativa <span className="font-semibold">"{initiative.descripcion}"</span>, 
                                        midiendo el efecto de <span className="font-semibold">"{initiative.variables_causa.join(', ')}"</span> sobre <span className="font-semibold">"{initiative.variables_resultado.join(', ')}"</span>.
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="designer" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Diseñador de Experimentos (A/B Test)</CardTitle>
                            <CardDescription>Define una hipótesis, los parámetros y calcula el tamaño muestral necesario para obtener resultados estadísticamente significativos.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="hypothesis">Hipótesis</Label>
                                    <Textarea id="hypothesis" placeholder="Ej: Cambiar el titular de la landing page de 'Ahorra tiempo' a 'Gana más dinero' aumentará la tasa de registro en un 10%." />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="control-group">Grupo de Control (A)</Label>
                                        <Input id="control-group" defaultValue="50%" disabled />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="treatment-group">Grupo de Tratamiento (B)</Label>
                                        <Input id="treatment-group" defaultValue="50%" disabled />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="primary-metric">Métrica Principal a Medir</Label>
                                    <Input id="primary-metric" placeholder="Ej: Tasa de conversión de registro" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="secondary-metrics">Métricas Secundarias (opcional)</Label>
                                    <Input id="secondary-metrics" placeholder="Ej: Tasa de rebote, tiempo en página" />
                                </div>
                            </div>
                            <div className="space-y-6">
                                <Card className="bg-muted/50">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-lg"><Calculator className="h-5 w-5" />Calculadora de Tamaño Muestral</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="baseline-conversion">Tasa de Conversión Base (%)</Label>
                                            <Input id="baseline-conversion" type="number" value={baselineConversion} onChange={(e) => setBaselineConversion(e.target.value)} placeholder="15" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="mde">Efecto Mínimo Detectable (Relativo, %)</Label>
                                            <Input id="mde" type="number" value={mde} onChange={(e) => setMde(e.target.value)} placeholder="2" />
                                        </div>
                                         <Button className="w-full" onClick={calculateSampleSize}>Calcular Tamaño Muestral</Button>
                                    </CardContent>
                                    <CardFooter className="text-center flex-col items-center">
                                        <p className="text-sm text-muted-foreground">Tamaño de muestra requerido por grupo:</p>
                                        <p className="text-2xl font-bold text-primary">{sampleSize}</p>
                                    </CardFooter>
                                </Card>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <FlaskConical className="h-10 w-10 text-primary" />
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
              Laboratorio de Causalidad
            </h1>
            <p className="text-muted-foreground">
              Diferenciando correlación de causalidad para tomar decisiones basadas en evidencia.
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

export default function CausalLabPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <CausalLabPageComponent />
        </Suspense>
    )
}
