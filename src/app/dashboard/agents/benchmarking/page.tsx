
'use client';

import { Suspense, useState, useEffect, ChangeEvent, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Scale, Loader2, RefreshCw, TrendingUp, PlusCircle, Trash2, UploadCloud, File, X, Save } from "lucide-react";
import GenerateSubReport from '@/components/generate-sub-report';
import { runBenchmarkingAgent } from '@/actions/benchmarking-agent';
import type { BenchmarkingAgentOutput, BenchmarkingAgentInput } from '@/lib/types/benchmarking-agent';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GenerateMaturityReportOutput } from '@/lib/types/questionnaire';
import { useToast } from '@/hooks/use-toast';

export const maxDuration = 120;

interface Kpi {
  name: string;
  value: string;
}

function BenchmarkingPageComponent() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [analysisResult, setAnalysisResult] = useState<BenchmarkingAgentOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [kpis, setKpis] = useState<Kpi[]>([
    { name: 'CAC', value: '$200' },
    { name: 'LTV:CAC Ratio', value: '2.8' },
  ]);
  const [newKpiName, setNewKpiName] = useState('');
  const [newKpiValue, setNewKpiValue] = useState('');
  const [agentContext, setAgentContext] = useState<{ mission?: string; report?: any, reportId?: string }>({});
  const [isAnexoMode, setIsAnexoMode] = useState(false);
  const [isAnexoAttached, setIsAnexoAttached] = useState(false);


  useEffect(() => {
    const mission = searchParams.get('mission');
    const reportId = searchParams.get('reportId');
    if (mission && reportId) {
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
            setAgentContext({ report: report.report, reportId });
          }
        } catch (e) {
          console.error("Failed to parse maturity reports", e);
        }
      }
    }
  }, [searchParams]);

  const handleAnalysisGenerated = (result: any) => {
    setAnalysisResult(result as BenchmarkingAgentOutput);
    setIsLoading(false);
    setIsAnexoAttached(false);
  };
  
  const clearAnalysis = () => {
    setAnalysisResult(null);
  };

  const handleAddKpi = () => {
    if (newKpiName.trim() && newKpiValue.trim()) {
      setKpis([...kpis, { name: newKpiName.trim(), value: newKpiValue.trim() }]);
      setNewKpiName('');
      setNewKpiValue('');
    }
  };

  const handleRemoveKpi = (index: number) => {
    setKpis(kpis.filter((_, i) => i !== index));
  };

  const getGapVariant = (gap: string): "default" | "secondary" | "destructive" | "outline" => {
    const lowerGap = gap.toLowerCase();
    if (lowerGap.includes('excelente') || lowerGap.includes('saludable')) return 'default';
    if (lowerGap.includes('en línea')) return 'secondary';
    if (lowerGap.includes('crítico') || lowerGap.includes('debajo')) return 'destructive';
    return 'outline';
  }
  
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
                description: `El análisis de Benchmarking ha sido anexado al reporte ${agentContext.reportId}.`,
            });
            setIsAnexoAttached(true);
        }
    }
  };

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    try {
        const orgContext = JSON.parse(sessionStorage.getItem('organizationContext') || '{}');
        
        const input: BenchmarkingAgentInput = {
          sector: orgContext.organizationSector || 'SaaS B2B', // Fallback sector
          kpis: kpis,
        };

        const result = await runBenchmarkingAgent(input);
        handleAnalysisGenerated(result);
    } catch (error) {
        console.error("Error running benchmarking agent:", error);
        toast({ title: "Error en el Análisis", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  }, [kpis, toast]);


  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-6">
            <Card>
              <CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader>
              <CardContent><Skeleton className="h-6 w-full" /></CardContent>
            </Card>
            <Card>
                <CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader>
                <CardContent><Skeleton className="h-40 w-full" /></CardContent>
            </Card>
        </div>
      );
    }
    
    if (!analysisResult) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Configuración del Análisis de Benchmarking</CardTitle>
            <CardDescription>
              Añade los KPIs de tu organización que deseas comparar con los estándares de la industria.
              {isAnexoMode && <span className="block mt-2 font-bold text-primary">Modo Anexo: El agente analizará el reporte de madurez completo para generar este anexo.</span>}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-medium mb-2">KPIs a Analizar</h3>
              {kpis.length > 0 ? (
                <div className="space-y-2">
                  {kpis.map((kpi, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                      <div className="flex items-center gap-4">
                        <span className="font-semibold">{kpi.name}</span>
                        <Badge variant="outline">{kpi.value}</Badge>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleRemoveKpi(index)}>
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-4 border-2 border-dashed rounded-lg">
                  <p>Aún no has añadido ningún KPI.</p>
                </div>
              )}
            </div>
            <div className="space-y-4 p-4 border rounded-lg">
              <h4 className="font-medium">Añadir Nuevo KPI</h4>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="kpi-name">Nombre del KPI</Label>
                  <Input id="kpi-name" placeholder="Ej: Churn Rate Mensual" value={newKpiName} onChange={(e) => setNewKpiName(e.target.value)} />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="kpi-value">Tu Valor Actual</Label>
                  <Input id="kpi-value" placeholder="Ej: 5%" value={newKpiValue} onChange={(e) => setNewKpiValue(e.target.value)} />
                </div>
                <div className="flex items-end">
                   <Button onClick={handleAddKpi} className="w-full sm:w-auto">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Añadir KPI
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
           <CardFooter>
                <GenerateSubReport
                    onGenerate={handleGenerate}
                    isLoading={isLoading}
                    buttonDisabled={kpis.length === 0}
                />
            </CardFooter>
        </Card>
      );
    }

    return (
      <div className="space-y-6">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle>Resumen Ejecutivo del Análisis</CardTitle>
            <CardDescription>{analysisResult.resumen_ejecutivo}</CardDescription>
          </CardHeader>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Análisis de Brechas Competitivas (Gap Analysis)</CardTitle>
                <CardDescription>Tu rendimiento comparado con el estándar de la industria.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>KPI</TableHead>
                            <TableHead>Tu Valor</TableHead>
                            <TableHead>Benchmark del Sector</TableHead>
                            <TableHead>Brecha (Gap)</TableHead>
                            <TableHead className="w-[30%]">Interpretación del Agente</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {analysisResult.benchmark_results?.map(item => (
                            <TableRow key={item.kpi}>
                                <TableCell className="font-bold">{item.kpi}</TableCell>
                                <TableCell>{item.valor_empresa}</TableCell>
                                <TableCell>{item.valor_benchmark}</TableCell>
                                <TableCell><Badge variant={getGapVariant(item.brecha)}>{item.brecha}</Badge></TableCell>
                                <TableCell className="text-muted-foreground text-xs">{item.interpretacion}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
         <Card>
          <CardHeader>
            <CardTitle>Recomendaciones Estratégicas</CardTitle>
            <CardDescription>Acciones sugeridas por el agente para cerrar las brechas de rendimiento.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {analysisResult.recomendaciones?.map((rec, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                <TrendingUp className="h-4 w-4 mt-1 text-primary shrink-0" />
                <p className="text-sm">{rec}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Scale className="h-10 w-10 text-primary" />
            <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
                Benchmarking Competitivo
            </h1>
            <p className="text-muted-foreground">
                Comparando su rendimiento con los líderes de la industria.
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

export default function BenchmarkingPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <BenchmarkingPageComponent />
        </Suspense>
    )
}
