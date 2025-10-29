'use client';

import { Suspense, useState, ChangeEvent, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Target, PlusCircle, GitMerge, AlertCircle, Loader2, RefreshCw, UploadCloud, File, X, Save, ChevronsRight, PieChart, CalendarClock } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { runStrategyAndOkrsAgent } from '@/actions/strategy-and-okrs-agent';
import type { StrategyAndOkrsAgentOutput, StrategyAndOkrsAgentInput, StrategyAndOkrsAgentOutput as StrategyAgentOutput } from '@/lib/types/strategy-agent';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { GenerateMaturityReportOutput } from '@/lib/types/questionnaire';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose
} from "@/components/ui/dialog";
import { v4 as uuidv4 } from 'uuid';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ResponsiveContainer, ScatterChart, CartesianGrid, XAxis, YAxis, Tooltip, Scatter, Legend, ZAxis, BarChart, Bar } from '@/components/ui/charts';
import GenerateSubReport from '@/components/generate-sub-report';


export const maxDuration = 120;

const statusInfo: { [key: string]: { text: string; color: string; icon: React.ReactNode } } = {
  alta: { text: "Prioridad Alta", color: "text-red-500", icon: <AlertCircle className="h-4 w-4" /> },
  media: { text: "Prioridad Media", color: "text-amber-500", icon: <GitMerge className="h-4 w-4" /> },
  baja: { text: "Prioridad Baja", color: "text-green-500", icon: <GitMerge className="h-4 w-4" /> },
};


function StrategyAgentPageComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [analysisResult, setAnalysisResult] = useState<StrategyAndOkrsAgentOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisContext, setAnalysisContext] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [agentContext, setAgentContext] = useState<{ mission?: string; report?: any, reportId?: string }>({});
  const [isAnexoMode, setIsAnexoMode] = useState(false);
  const [isAnexoAttached, setIsAnexoAttached] = useState(false);

  // State for the "Add KR" dialog
  const [isAddKrDialogOpen, setIsAddKrDialogOpen] = useState(false);
  const [newKrDescription, setNewKrDescription] = useState('');
  const [newKrMetric, setNewKrMetric] = useState('');
  const [newKrStartValue, setNewKrStartValue] = useState('');
  const [newKrTargetValue, setNewKrTargetValue] = useState('');
  const [currentObjectiveId, setCurrentObjectiveId] = useState('');

  // State for "Add Objective" dialog
  const [isAddObjectiveDialogOpen, setIsAddObjectiveDialogOpen] = useState(false);
  const [newObjectiveDescription, setNewObjectiveDescription] = useState('');
  const [newObjectivePriority, setNewObjectivePriority] = useState<'alta' | 'media' | 'baja'>('media');
  const [newObjectiveImpact, setNewObjectiveImpact] = useState('');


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
                setAnalysisContext(`Análisis estratégico basado en el reporte de madurez: ${report.report.resumenEjecutivo.hallazgos}`);
            }
        } catch(e) {
            console.error("Failed to parse maturity reports", e);
        }
      }
    }
  }, [searchParams]);

  const handleAnalysisGenerated = (result: any) => {
    setAnalysisResult(result as StrategyAndOkrsAgentOutput);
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
                description: `El análisis de Estrategia y OKRs ha sido anexado al reporte ${agentContext.reportId}.`,
            });
            setIsAnexoAttached(true);
        }
    }
  };
  
  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    try {
        const orgContext = JSON.parse(sessionStorage.getItem('organizationContext') || '{}');
        const documentsDataUri = await Promise.all(files.map(file => toDataURL(file)));
        
        let reportContext: string;
        if (agentContext.report) {
          reportContext = JSON.stringify(agentContext.report);
        } else {
          reportContext = analysisContext || "Generar un conjunto de OKRs de ejemplo para una empresa de tecnología en crecimiento.";
        }

        const input: StrategyAndOkrsAgentInput = {
          organizationType: orgContext.organizationType || 'PyME',
          reporte_cuestionario: reportContext,
          documentos_adjuntos: documentsDataUri,
          flujos_previos: agentContext.report ? [JSON.stringify(agentContext.report)] : [],
        }

        const result = await runStrategyAndOkrsAgent(input);
        handleAnalysisGenerated(result);
    } catch (error) {
        console.error("Error running strategy agent:", error);
        toast({ title: "Error en el Análisis", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  }, [analysisContext, files, agentContext, toast]);


  const handleOpenAddKrDialog = (objectiveId: string) => {
    setCurrentObjectiveId(objectiveId);
    setNewKrDescription('');
    setNewKrMetric('');
    setNewKrStartValue('');
    setNewKrTargetValue('');
    setIsAddKrDialogOpen(true);
  };
  
  const handleSaveNewKr = () => {
      if (!newKrDescription || !newKrMetric || !newKrStartValue || !newKrTargetValue) {
          toast({ title: "Campos incompletos", description: "Por favor, rellena todos los campos para el nuevo Key Result.", variant: "destructive" });
          return;
      }
      
      const newKr = {
        kr_id: `kr-manual-${uuidv4()}`,
        objetivo_asociado: currentObjectiveId,
        descripcion: newKrDescription,
        metrica: newKrMetric,
        valor_inicial: newKrStartValue,
        meta_final: newKrTargetValue,
        frecuencia_reporte: 'mensual' as 'mensual',
        responsable: 'Manager' as 'Manager',
      };
      
      setAnalysisResult(prevResult => {
          if (!prevResult) return null;
          return {
              ...prevResult,
              key_results: [...(prevResult.key_results || []), newKr],
          };
      });
      
      toast({ title: "Key Result Añadido", description: "El nuevo Resultado Clave se ha añadido al objetivo." });
      setIsAddKrDialogOpen(false);
  };

  const handleSaveNewObjective = () => {
    if (!newObjectiveDescription || !newObjectiveImpact) {
        toast({ title: "Campos incompletos", description: "La descripción y el impacto esperado son obligatorios.", variant: "destructive" });
        return;
    }
    
    const newObjective = {
        objetivo_id: `obj-manual-${uuidv4()}`,
        descripcion: newObjectiveDescription,
        prioridad: newObjectivePriority,
        impacto_esperado: newObjectiveImpact,
        horizonte: '3-9m' as const, // Default horizon
    };

    setAnalysisResult(prevResult => {
        if (!prevResult) return null;
        return {
            ...prevResult,
            objetivos_estrategicos: [...(prevResult.objetivos_estrategicos || []), newObjective],
        };
    });

    toast({ title: "Objetivo Añadido", description: "El nuevo objetivo estratégico ha sido añadido al canvas." });
    setIsAddObjectiveDialogOpen(false);
    setNewObjectiveDescription('');
    setNewObjectiveImpact('');
    setNewObjectivePriority('media');
  };

  const InitiativeCard = ({ initiative }: { initiative: StrategyAgentOutput['roadmap_iniciativas'][0] }) => (
    <div className="p-3 bg-muted/50 border rounded-md">
        <p className="font-semibold text-sm">{initiative.descripcion}</p>
        <div className="flex gap-4 text-xs mt-1">
            <Badge variant="secondary">Esfuerzo: {initiative.esfuerzo}</Badge>
            <Badge variant="secondary">Impacto: {initiative.impacto}</Badge>
        </div>
    </div>
  );

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border shadow-sm rounded-lg p-3 text-sm">
          <p className="font-bold mb-1">{data.name}</p>
          <p><strong>Esfuerzo:</strong> {data.esfuerzo}</p>
          <p><strong>Impacto:</strong> {data.impacto}</p>
        </div>
      );
    }
    return null;
  };


  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-6">
          <Card><CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader><CardContent><Skeleton className="h-10 w-full" /></CardContent></Card>
          <Card><CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader><CardContent><Skeleton className="h-48 w-full" /></CardContent></Card>
        </div>
      );
    }
    
    if (!analysisResult) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Parámetros del Análisis Estratégico</CardTitle>
            <CardDescription>
              Describe el foco estratégico, la visión de la empresa, o el problema que deseas que el agente aborde para generar los OKRs.
               {isAnexoMode && <span className="block mt-2 font-bold text-primary">Modo Anexo: El agente analizará el reporte de madurez completo para generar este anexo.</span>}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="analysis-context">Contexto o Foco Estratégico</Label>
              <Textarea
                  id="analysis-context"
                  placeholder="Ej: 'Nuestra prioridad para el próximo año es expandirnos al mercado europeo. Necesitamos OKRs para guiar la entrada, la adquisición de los primeros 100 clientes y la adaptación del producto...'"
                  className="min-h-[120px]"
                  value={analysisContext}
                  onChange={(e) => setAnalysisContext(e.target.value)}
                  disabled={!!agentContext.mission || !!agentContext.report}
              />
              {agentContext.report && <p className="text-sm text-muted-foreground">Análisis basado en el reporte de madurez: <span className="font-semibold">{agentContext.report.resumenEjecutivo.hallazgos}</span></p>}
            </div>
             <div>
              <Label>Adjuntar Documentos Estratégicos (Opcional)</Label>
              <div 
                  className="relative flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 mt-2"
                  onClick={() => document.getElementById('file-upload')?.click()}
              >
                  <UploadCloud className="w-10 h-10 text-muted-foreground" />
                  <p className="mt-2 text-sm text-muted-foreground">
                      <span className="font-semibold">Click para subir</span> o arrastra y suelta
                  </p>
                  <p className="text-xs text-muted-foreground">PDF (Planes de negocio, análisis de mercado, etc.)</p>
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
                agentName="Estrategia y OKRs"
                onGenerate={handleGenerate}
                isLoading={isLoading}
            />
          </CardFooter>
        </Card>
      );
    }
    
    const effortImpactMap: {[key: string]: number} = { bajo: 1, medio: 2, alto: 3 };
    const chartData = (analysisResult.roadmap_iniciativas || []).map(ini => ({
        x: effortImpactMap[ini.esfuerzo],
        y: effortImpactMap[ini.impacto],
        z: ini.impacto === 'alto' ? 300 : 150, // Size of bubble
        name: ini.descripcion,
        esfuerzo: ini.esfuerzo,
        impacto: ini.impacto
    }));
    
    // Process data for Gantt chart
    const roadmapData = (analysisResult.roadmap_iniciativas || []).map((ini, index) => {
        const objective = analysisResult.objetivos_estrategicos.find(obj => obj.objetivo_id === (analysisResult.key_results.find(kr => kr.kr_id === ini.kr_asociado)?.objetivo_asociado));
        const horizon = objective?.horizonte || '0-3m';
        let startQuarter, duration;
        switch (horizon) {
            case '0-3m': startQuarter = 1; duration = 1; break;
            case '3-9m': startQuarter = 2; duration = 2; break;
            case '9-18m': startQuarter = 4; duration = 2; break;
            default: startQuarter = 1; duration = 1;
        }
        // Add some jitter
        startQuarter = (startQuarter + (index % 2)) % 4 + 1;
        
        return {
            name: ini.descripcion.substring(0, 30) + '...',
            range: [startQuarter, startQuarter + duration -1]
        }
    });

    return (
        <>
            <Card className="bg-primary/5">
                <CardHeader>
                <CardTitle>Resumen Ejecutivo del Agente</CardTitle>
                <CardDescription>
                    {analysisResult.resumen_ejecutivo}
                </CardDescription>
                </CardHeader>
            </Card>

            <Tabs defaultValue="canvas">
                <TabsList className="w-full justify-start">
                    <TabsTrigger value="canvas">Canvas de OKRs</TabsTrigger>
                    <TabsTrigger value="visualization"><PieChart className="mr-2 h-4 w-4"/>Cartera de Iniciativas</TabsTrigger>
                    <TabsTrigger value="roadmap"><CalendarClock className="mr-2 h-4 w-4"/>Roadmap de Iniciativas</TabsTrigger>
                </TabsList>
                
                <TabsContent value="canvas" className="mt-6">
                    <div className="flex justify-end mb-4">
                        <Dialog open={isAddObjectiveDialogOpen} onOpenChange={setIsAddObjectiveDialogOpen}>
                            <DialogTrigger asChild>
                                <Button><PlusCircle className="mr-2 h-4 w-4" /> Añadir Nuevo Objetivo</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Crear Nuevo Objetivo Estratégico</DialogTitle>
                                    <DialogDescription>
                                        Define un nuevo pilar para tu estrategia. Luego podrás añadirle Key Results.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="obj-desc">Descripción del Objetivo</Label>
                                        <Textarea id="obj-desc" placeholder="Ej: Convertirse en el líder del mercado en LATAM" value={newObjectiveDescription} onChange={(e) => setNewObjectiveDescription(e.target.value)} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="obj-priority">Prioridad</Label>
                                            <Select value={newObjectivePriority} onValueChange={(v) => setNewObjectivePriority(v as any)}>
                                                <SelectTrigger id="obj-priority">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="alta">Alta</SelectItem>
                                                    <SelectItem value="media">Media</SelectItem>
                                                    <SelectItem value="baja">Baja</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="obj-impact">Impacto Esperado</Label>
                                            <Input id="obj-impact" placeholder="Ej: Aumentar market share en 20%" value={newObjectiveImpact} onChange={(e) => setNewObjectiveImpact(e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <DialogClose asChild><Button variant="outline">Cancelar</Button></DialogClose>
                                    <Button onClick={handleSaveNewObjective}>Guardar Objetivo</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                    <Accordion type="single" collapsible className="w-full" defaultValue={analysisResult.objetivos_estrategicos?.[0]?.objetivo_id}>
                    {(analysisResult.objetivos_estrategicos || []).map(okr => (
                        <AccordionItem value={okr.objetivo_id} key={okr.objetivo_id}>
                            <AccordionTrigger>
                                <div className="flex flex-col md:flex-row md:items-center justify-between w-full pr-4">
                                    <div className="text-left">
                                        <p className="font-bold text-lg">{okr.descripcion}</p>
                                        <div className={`flex items-center gap-2 text-sm ${statusInfo[okr.prioridad]?.color || 'text-muted-foreground'}`}>
                                            {statusInfo[okr.prioridad]?.icon || <GitMerge className="h-4 w-4" />}
                                            <span>{statusInfo[okr.prioridad]?.text || `Prioridad: ${okr.prioridad}`}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 mt-2 md:mt-0">
                                        <span className="text-sm text-muted-foreground">Impacto: {okr.impacto_esperado}</span>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="space-y-6 pl-8 pr-4 py-4 border-l-2 ml-4">
                                    <h4 className="font-semibold">Resultados Clave (Key Results)</h4>
                                    {(analysisResult.key_results || []).filter(kr => kr.objetivo_asociado === okr.objetivo_id).map(kr => (
                                        <div key={kr.kr_id} className="space-y-3">
                                            <div>
                                              <p className="text-sm text-muted-foreground font-medium">{kr.descripcion}</p>
                                              <div className="text-xs font-mono mt-1">
                                                  Métrica: <span className="font-bold">{kr.metrica}</span> |
                                                  Inicial: <span className="font-bold">{kr.valor_inicial}</span> →
                                                  Meta: <span className="font-bold">{kr.meta_final}</span>
                                              </div>
                                            </div>
                                            
                                            <div className="pl-4 border-l-2 border-dashed space-y-2">
                                              <h5 className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-2"><ChevronsRight className="h-4 w-4" />Iniciativas Propuestas</h5>
                                              {(analysisResult.roadmap_iniciativas || []).filter(ini => ini.kr_asociado === kr.kr_id).map(initiative => (
                                                  <InitiativeCard key={initiative.iniciativa_id} initiative={initiative} />
                                              ))}
                                            </div>
                                        </div>
                                    ))}
                                    <div className="pt-2">
                                        <Dialog open={isAddKrDialogOpen && currentObjectiveId === okr.objetivo_id} onOpenChange={setIsAddKrDialogOpen}>
                                          <DialogTrigger asChild>
                                              <Button variant="outline" size="sm" onClick={() => handleOpenAddKrDialog(okr.objetivo_id)}>
                                                  <PlusCircle className="mr-2 h-4 w-4"/> Añadir Key Result
                                              </Button>
                                          </DialogTrigger>
                                          <DialogContent>
                                              <DialogHeader>
                                                  <DialogTitle>Añadir Nuevo Key Result</DialogTitle>
                                                  <DialogDescription>
                                                      Define un nuevo resultado medible para el objetivo: "{okr.descripcion}"
                                                  </DialogDescription>
                                              </DialogHeader>
                                              <div className="grid gap-4 py-4">
                                                  <div className="space-y-2">
                                                      <Label htmlFor="kr-desc">Descripción</Label>
                                                      <Input id="kr-desc" placeholder="Ej: Aumentar la retención de usuarios" value={newKrDescription} onChange={(e) => setNewKrDescription(e.target.value)} />
                                                  </div>
                                                  <div className="space-y-2">
                                                      <Label htmlFor="kr-metric">Métrica</Label>
                                                      <Input id="kr-metric" placeholder="Ej: Tasa de Retención" value={newKrMetric} onChange={(e) => setNewKrMetric(e.target.value)} />
                                                  </div>
                                                  <div className="grid grid-cols-2 gap-4">
                                                      <div className="space-y-2">
                                                          <Label htmlFor="kr-start">Valor Inicial</Label>
                                                          <Input id="kr-start" placeholder="Ej: 80%" value={newKrStartValue} onChange={(e) => setNewKrStartValue(e.target.value)} />
                                                      </div>
                                                       <div className="space-y-2">
                                                          <Label htmlFor="kr-target">Meta Final</Label>
                                                          <Input id="kr-target" placeholder="Ej: 90%" value={newKrTargetValue} onChange={(e) => setNewKrTargetValue(e.target.value)} />
                                                      </div>
                                                  </div>
                                              </div>
                                              <DialogFooter>
                                                <DialogClose asChild>
                                                  <Button variant="outline">Cancelar</Button>
                                                </DialogClose>
                                                <Button onClick={handleSaveNewKr}>Guardar Key Result</Button>
                                              </DialogFooter>
                                          </DialogContent>
                                        </Dialog>
                                    </div>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                    </Accordion>
                </TabsContent>
                <TabsContent value="visualization" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Mapa de Cartera de Iniciativas</CardTitle>
                            <CardDescription>Visualización de las iniciativas propuestas según su impacto y esfuerzo estimado.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <ResponsiveContainer width="100%" height={400}>
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 40, left: 20 }}>
                                    <CartesianGrid />
                                    <XAxis 
                                        type="number" 
                                        dataKey="x" 
                                        name="Esfuerzo" 
                                        domain={[0, 4]} 
                                        ticks={[1, 2, 3]} 
                                        tickFormatter={(tick) => ['Bajo', 'Medio', 'Alto'][tick - 1]}
                                        label={{ value: "Esfuerzo", position: "bottom", offset: 15 }}
                                    />
                                    <YAxis 
                                        type="number" 
                                        dataKey="y" 
                                        name="Impacto" 
                                        domain={[0, 4]} 
                                        ticks={[1, 2, 3]} 
                                        tickFormatter={(tick) => ['Bajo', 'Medio', 'Alto'][tick - 1]}
                                        label={{ value: "Impacto", angle: -90, position: 'insideLeft', offset: 10 }}
                                    />
                                    <ZAxis type="number" dataKey="z" range={[100, 500]} name="size" />
                                    <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
                                    <Scatter name="Iniciativas" data={chartData} fill="hsl(var(--primary))" />
                                </ScatterChart>
                            </ResponsiveContainer>
                             <div className="text-xs text-muted-foreground mt-4 text-center">
                                <strong>Quick Wins:</strong> Esquina superior izquierda (Alto Impacto, Bajo Esfuerzo).
                                <br/>
                                <strong>Proyectos Mayores:</strong> Esquina superior derecha (Alto Impacto, Alto Esfuerzo).
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
                 <TabsContent value="roadmap" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Roadmap de Iniciativas</CardTitle>
                            <CardDescription>Distribución temporal de las iniciativas estratégicas a lo largo de los próximos trimestres.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={400}>
                                <BarChart layout="vertical" data={roadmapData} margin={{ top: 5, right: 20, left: 100, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                    <XAxis type="number" domain={[0, 5]} ticks={[1, 2, 3, 4]} tickFormatter={(tick) => `Q${tick}`} />
                                    <YAxis type="category" dataKey="name" width={100} tick={{fontSize: 12}} />
                                    <Tooltip labelStyle={{fontWeight: 'bold'}} formatter={(value, name, props) => {
                                        if (Array.isArray(value)) {
                                            return [`Q${value[0]} - Q${value[1]}`, "Periodo"];
                                        }
                                        return [value, name];
                                    }}/>
                                    <Bar dataKey="range" name="Periodo" fill="hsl(var(--primary))" barSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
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
          <Target className="h-10 w-10 text-primary" />
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
              Agente de Estrategia y OKRs
            </h1>
            <p className="text-muted-foreground">
              Alineando los objetivos de su equipo con la visión estratégica de la compañía.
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


export default function StrategyAgentPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <StrategyAgentPageComponent />
        </Suspense>
    )
}
