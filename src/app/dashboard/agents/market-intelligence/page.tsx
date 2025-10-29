'use client';

import { Suspense, useState, ChangeEvent, useCallback, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Telescope, Loader2, TrendingUp, Users, Lightbulb, RefreshCw, UploadCloud, File, X, Save, Search } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import GenerateSubReport from '@/components/generate-sub-report';
import { marketIntelligenceAgent } from '@/ai/flows/market-intelligence-agent';
import type { MarketIntelligenceAgentOutput, MarketIntelligenceAgentInput } from '@/lib/types/market-intelligence-agent';
import { Skeleton } from '@/components/ui/skeleton';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { GenerateMaturityReportOutput } from '@/lib/types/questionnaire';
import { useToast } from '@/hooks/use-toast';

export const maxDuration = 120;

function MarketIntelligencePageComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [analysisResult, setAnalysisResult] = useState<MarketIntelligenceAgentOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisContext, setAnalysisContext] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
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
            const summary = `Análisis de inteligencia de mercado basado en el reporte: ${report.report.resumenEjecutivo.hallazgos}`;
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
    setAnalysisResult(result as MarketIntelligenceAgentOutput);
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
  });
  
  const generateAgentInput = useCallback(async (): Promise<MarketIntelligenceAgentInput> => {
    const orgContext = JSON.parse(sessionStorage.getItem('organizationContext') || '{}');
    const problemDescription = analysisContext.trim() !== '' ? analysisContext : "Análisis general de tendencias y competencia para el sector.";
    
    const documentsDataUri = await Promise.all(files.map(file => toDataURL(file)));
    
    return {
        organizationType: orgContext.organizationType || 'PyME',
        sector: orgContext.organizationSector || 'Tecnología',
        mainProblem: agentContext.report ? JSON.stringify(agentContext.report) : agentContext.mission || problemDescription,
        reporte_cuestionario: agentContext.report ? JSON.stringify(agentContext.report) : undefined,
        documentos_adjuntos: documentsDataUri,
        customSearchQuery: searchQuery || undefined,
    }
  }, [analysisContext, files, agentContext, searchQuery]);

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
                description: `El análisis de Inteligencia de Mercado ha sido anexado al reporte ${agentContext.reportId}.`,
            });
            setIsAnexoAttached(true);
        }
    }
  };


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
            <CardTitle>Parámetros del Análisis de Mercado</CardTitle>
            <CardDescription>
              Describe el problema, tu sector de interés o el área a investigar. Puedes guiar la búsqueda externa o dejar que el agente decida.
              {isAnexoMode && <span className="block mt-2 font-bold text-primary">Modo Anexo: El agente analizará el reporte de madurez completo para generar este anexo.</span>}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="analysis-context">Contexto o Problema a Analizar</Label>
                <Textarea
                    id="analysis-context"
                    placeholder="Ej: 'Nuestra cuota de mercado ha caído. Necesito entender las tendencias de consumo y las acciones de la competencia...'"
                    className="min-h-[100px]"
                    value={analysisContext}
                    onChange={(e) => setAnalysisContext(e.target.value)}
                    disabled={!!agentContext.mission || !!agentContext.report}
                />
                 {agentContext.report && <p className="text-sm text-muted-foreground">Análisis basado en el reporte de madurez: <span className="font-semibold">{agentContext.report.resumenEjecutivo.hallazgos}</span></p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="search-query">Guía de Búsqueda Externa (Opcional)</Label>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        id="search-query"
                        placeholder="Ej: 'tendencias de IA en retail para LATAM'"
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <p className="text-xs text-muted-foreground">Si dejas este campo en blanco, el agente buscará información general sobre tu sector.</p>
            </div>
            <div>
              <Label>Adjuntar Documentos de Contexto (Opcional)</Label>
              <div 
                  className="relative flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 mt-2"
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
                    agentName="Inteligencia de Mercado"
                    agentFunction={marketIntelligenceAgent}
                    getAgentInput={generateAgentInput}
                    onSubReportGenerated={handleAnalysisGenerated}
                    setLoading={setIsLoading}
                />
            </CardFooter>
        </Card>
      );
    }

    return (
      <>
        <Card className="bg-primary/5">
          <CardHeader>
            <CardTitle>Resumen Ejecutivo del Mercado</CardTitle>
            <CardDescription>{analysisResult.resumen_ejecutivo}</CardDescription>
          </CardHeader>
        </Card>
        <Tabs defaultValue="trends">
          <TabsList>
            <TabsTrigger value="trends"><TrendingUp className="mr-2 h-4 w-4" />Tendencias de Mercado</TabsTrigger>
            <TabsTrigger value="competitors"><Users className="mr-2 h-4 w-4" />Análisis de Competidores</TabsTrigger>
            <TabsTrigger value="opportunities"><Lightbulb className="mr-2 h-4 w-4" />Oportunidades Emergentes</TabsTrigger>
          </TabsList>
          <TabsContent value="trends" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Tendencias Clave del Sector</CardTitle>
                <CardDescription>Principales movimientos y cambios en el mercado que pueden impactar a tu organización.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysisResult.tendencias_mercado?.map(item => (
                    <div key={item.id} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start">
                        <h4 className="font-semibold">{item.tendencia}</h4>
                        <Badge>Impacto: {item.impacto}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{item.recomendacion}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="competitors" className="mt-4">
            <Card>
               <CardHeader>
                <CardTitle>Análisis de Competidores</CardTitle>
                <CardDescription>Un vistazo a las fortalezas y debilidades de otros jugadores en el campo.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Competidor</TableHead>
                      <TableHead>Fortalezas</TableHead>
                      <TableHead>Debilidades</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analysisResult.analisis_competidores?.map(c => (
                      <TableRow key={c.id}>
                        <TableCell className="font-bold">{c.competidor}</TableCell>
                        <TableCell className="text-sm text-green-600">{c.fortalezas.join(', ')}</TableCell>
                        <TableCell className="text-sm text-red-600">{c.debilidades.join(', ')}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="opportunities" className="mt-4">
             <Card>
              <CardHeader>
                <CardTitle>Oportunidades Emergentes</CardTitle>
                <CardDescription>Áreas potenciales de crecimiento o innovación identificadas por el agente.</CardDescription>
              </CardHeader>
              <CardContent>
                 <div className="space-y-4">
                  {analysisResult.oportunidades_emergentes?.map(item => (
                    <div key={item.id} className="p-4 border rounded-lg bg-amber-400/10 border-amber-500/30">
                      <div className="flex justify-between items-start">
                        <h4 className="font-semibold text-amber-800">{item.oportunidad}</h4>
                        <Badge variant="secondary">Potencial: {item.potencial_roi}</Badge>
                      </div>
                      <p className="text-sm text-amber-700 mt-1">{item.justificacion}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </>
    );
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Telescope className="h-10 w-10 text-primary" />
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
              Inteligencia de Mercado
            </h1>
            <p className="text-muted-foreground">
              Analizando tendencias, competidores y oportunidades de crecimiento.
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

export default function MarketIntelligencePage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <MarketIntelligencePageComponent />
        </Suspense>
    )
}
