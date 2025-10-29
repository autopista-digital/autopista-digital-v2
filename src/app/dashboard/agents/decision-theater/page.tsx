'use client';

import { Suspense, useState, useEffect, useCallback, useRef, ChangeEvent } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Drama, Save, Loader2, RefreshCw, FileDown, GitBranch, Maximize, UploadCloud, File, X } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import GenerateSubReport from '@/components/generate-sub-report';
import { decisionTheaterAgent, generateDecisionTheaterReport } from '@/actions/decision-theater-agent';
import { GenerateMaturityReportOutput } from '@/lib/types/questionnaire';
import type { DecisionTheaterAgentOutput, DecisionTheaterAgentInput } from '@/lib/types/decision-theater-agent';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

export const maxDuration = 120;

type DecisionLogEntry = {
    id: string;
    user: string;
    name: string;
    reason: string;
    timestamp: string;
    data: DecisionTheaterAgentOutput;
};

function DecisionTheaterPageComponent() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const router = useRouter();
  
  const [missions, setMissions] = useState<any[]>([]);
  const [analysisResult, setAnalysisResult] = useState<DecisionTheaterAgentOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [agentContext, setAgentContext] = useState<{ report?: any, reportId?: string, mission?: string }>({});
  const [isAnexoMode, setIsAnexoMode] = useState(false);
  const [isAnexoAttached, setIsAnexoAttached] = useState(false);
  const [decisionLog, setDecisionLog] = useState<DecisionLogEntry[]>([]);
  const [scenarioName, setScenarioName] = useState('');
  const [scenarioReason, setScenarioReason] = useState('');
  const [scenarioContext, setScenarioContext] = useState('');
  const [files, setFiles] = useState<File[]>([]);


  // Ref for fullscreen mode
  const theaterRef = useRef<HTMLDivElement>(null);

  // State for interactive simulation
  const [levers, setLevers] = useState<{[key: string]: number}>({});
  const [simulatedKpis, setSimulatedKpis] = useState<{[key: string]: number} | null>(null);
  const baseKpis = { revenue: 500, costs: 300, ebitda: 200 };

  const initializeLevers = useCallback(() => {
    const initialLevers: {[key: string]: number} = {};
    const defaultLevers = ['Inversión Marketing', 'Ajuste Precios', 'Nuevas Contrataciones'];
    const leversToUse = missions.length > 0 ? missions.map(m => m.accion) : defaultLevers;
    
    leversToUse.forEach(leverName => {
        initialLevers[leverName] = 50; // Default to 50%
    });
    setLevers(initialLevers);
    runSimulation(initialLevers);
  }, [missions]);

  useEffect(() => {
    if(analysisResult){
      initializeLevers();
    }
  }, [analysisResult, initializeLevers]);

  const runSimulation = (currentLevers: {[key: string]: number}) => {
      // Simplified client-side simulation logic
      let newRevenue = baseKpis.revenue;
      let newCosts = baseKpis.costs;

      Object.entries(currentLevers).forEach(([lever, value]) => {
          const factor = (value - 50) / 50; // from -1 to 1
          if (lever.toLowerCase().includes('marketing') || lever.toLowerCase().includes('precios')) {
              newRevenue *= (1 + factor * 0.2); // max 20% impact
          }
          if (lever.toLowerCase().includes('contrataciones') || lever.toLowerCase().includes('marketing')) {
              newCosts *= (1 + factor * 0.15); // max 15% impact
          }
           if (lever.toLowerCase().includes('costos') || lever.toLowerCase().includes('proveedores')) {
              newCosts *= (1 - factor * 0.1); // max 10% impact
          }
      });
      
      const newEbitda = newRevenue - newCosts;
      
      setSimulatedKpis({
          revenue: newRevenue,
          costs: newCosts,
          ebitda: newEbitda
      });
  };

  const handleLeverChange = (leverName: string, value: number) => {
    const newLevers = { ...levers, [leverName]: value };
    setLevers(newLevers);
    runSimulation(newLevers);
  }

  const toDataURL = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
  });

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFiles(prevFiles => [...prevFiles, ...Array.from(event.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
  };


  useEffect(() => {
    const id = searchParams.get('reportId');
    const mission = searchParams.get('mission');
    if(mission && id) {
        setScenarioContext(`Simular la misión: "${mission}" usando el contexto del reporte ${id}.`);
        setIsAnexoMode(true);
        setAgentContext(prev => ({...prev, mission, reportId: id}));
    } else if (id) {
        setIsAnexoMode(true);
        const storedReportsString = sessionStorage.getItem('maturityReports');
        if(storedReportsString) {
            try {
                const reports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
                const report = reports.find(r => r.report.portada.version === id);
                if (report) {
                    setAgentContext({ report: report.report, reportId: id });
                    const orchestratorAnexo = report.report.anexos?.find(anexo => 'area_principal' in anexo && anexo.area_principal === 'Orquestador Estratégico');
                    if(orchestratorAnexo && 'plan_accion_maestro' in orchestratorAnexo) {
                        setMissions(orchestratorAnexo.plan_accion_maestro);
                        setScenarioContext(`Simular el impacto del Plan de Acción Maestro del reporte ${id}.`);
                    } else {
                        setScenarioContext(`Realizar una simulación basada en el reporte de madurez ${id}.`);
                    }
                }
            } catch (error) {
                console.error("Failed to parse reports or find orchestrator anexo", error);
            }
        }
    }
     const storedDecisionLog = sessionStorage.getItem('decisionLog');
      if (storedDecisionLog) {
        setDecisionLog(JSON.parse(storedDecisionLog));
      }
  }, [searchParams]);

  const handleAnalysisGenerated = (result: any) => {
    setAnalysisResult(result as DecisionTheaterAgentOutput);
    setIsLoading(false);
    setIsAnexoAttached(false);
  };
  
  const clearAnalysis = () => {
    setAnalysisResult(null);
  };
  
  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    try {
        const orgContext = JSON.parse(sessionStorage.getItem('organizationContext') || '{}');
        const documentsDataUri = await Promise.all(files.map(file => toDataURL(file)));
        
        const input: DecisionTheaterAgentInput = {
          organizationType: orgContext.organizationType || 'PyME',
          reporte_cuestionario: agentContext.report ? JSON.stringify(agentContext.report) : scenarioContext || 'Simulación de escenario base con palancas de decisión.',
          palancas_estrategicas: missions.length > 0 ? missions.map(m => m.accion) : ['Ajuste de Precios', 'Inversión en Marketing', 'Nuevas Contrataciones'],
          documentos_adjuntos: documentsDataUri
        };

        const result = await decisionTheaterAgent(input);
        handleAnalysisGenerated(result);
    } catch (e) {
        console.error("Error in Decision Theater generation:", e);
        toast({ title: 'Error en Simulación', description: 'No se pudo completar la simulación del agente.', variant: 'destructive'});
    } finally {
        setIsLoading(false);
    }
  }, [agentContext, missions, scenarioContext, files, toast]);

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
                description: `La simulación del Teatro de Decisiones ha sido anexada al reporte ${agentContext.reportId}.`,
            });
            setIsAnexoAttached(true);
        }
    }
  };

  const handleSaveScenario = () => {
    if (!scenarioName || !scenarioReason || !analysisResult) {
        toast({
            title: 'Campos requeridos',
            description: 'Asegúrate de que haya un análisis y que asignes un nombre y una justificación al escenario.',
            variant: 'destructive',
        });
        return;
    }
    const newEntry: DecisionLogEntry = {
        id: `esc-${Date.now()}`,
        user: 'CEO', // This would be dynamic in a real app
        name: scenarioName,
        reason: scenarioReason,
        timestamp: new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }),
        data: analysisResult,
    };
    const updatedLog = [newEntry, ...decisionLog];
    setDecisionLog(updatedLog);
    sessionStorage.setItem('decisionLog', JSON.stringify(updatedLog));

    setScenarioName('');
    setScenarioReason('');
    toast({
        title: 'Escenario Guardado',
        description: `"${scenarioName}" ha sido añadido al registro de decisiones.`,
    });
  };

  const handleDownloadReport = async () => {
      if(!analysisResult) {
        toast({ title: 'Sin datos', description: 'Ejecuta un análisis primero.', variant: 'destructive' });
        return;
      }
      setIsDownloading(true);
      toast({ title: 'Generando Reporte...', description: 'El agente está formateando la simulación.'});
      try {
        const reportContent = await generateDecisionTheaterReport(analysisResult);

        const blob = new Blob([reportContent], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `decision-theater-report-${Date.now()}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        toast({ title: 'Reporte Descargado', description: 'Tu reporte en formato Markdown ha sido guardado.'});

      } catch (error) {
        console.error("Error downloading report", error);
        toast({ title: 'Error al Descargar', variant: 'destructive' });
      } finally {
        setIsDownloading(false);
      }
  }

  const handlePresentationMode = () => {
    if (theaterRef.current) {
        if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            theaterRef.current.requestFullscreen().catch(err => {
                toast({
                    title: 'Modo Presentación no disponible',
                    description: 'Tu navegador podría no ser compatible con esta función.',
                    variant: 'destructive'
                });
                console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
            });
        }
    }
  };

  const renderComparisonDialog = () => {
    if (decisionLog.length < 1) {
        return null;
    }

    const allMetrics = new Set<string>();
    decisionLog.forEach(log => {
        const areas = log.data.escenarios[0]?.impactos_estimados;
        if(areas) {
            Object.values(areas).forEach(area => {
                area.datosClave.forEach(kpi => allMetrics.add(kpi.metrica));
            });
        }
    });

    const metricsArray = Array.from(allMetrics);

    return (
        <DialogContent className="max-w-4xl">
            <DialogHeader>
                <DialogTitle>Comparación de Escenarios</DialogTitle>
                <DialogDescription>Compara el impacto de los diferentes escenarios que has guardado.</DialogDescription>
            </DialogHeader>
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Métrica</TableHead>
                            {decisionLog.map(log => <TableHead key={log.id} className="text-center">{log.name}</TableHead>)}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {metricsArray.map((metric, index) => (
                            <TableRow key={index}>
                                <TableCell className="font-semibold">{metric}</TableCell>
                                {decisionLog.map(log => {
                                    const areas = log.data.escenarios[0]?.impactos_estimados;
                                    let value = "N/A";
                                    if (areas) {
                                      for (const area of Object.values(areas)) {
                                          const kpi = area.datosClave.find(k => k.metrica === metric);
                                          if (kpi) {
                                              value = kpi.valor;
                                              break;
                                          }
                                      }
                                    }
                                    return <TableCell key={log.id} className="text-center">{value}</TableCell>
                                })}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </DialogContent>
    );
};

  const renderContent = () => {
     if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>
     }
    
     if (!analysisResult) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Configuración de la Simulación</CardTitle>
            <CardDescription>
              Describe el escenario que deseas simular o adjunta documentos de contexto. Si se ha ejecutado un Orquestador en el reporte, sus misiones se usarán como palancas.
              {isAnexoMode && <span className="block mt-2 font-bold text-primary">Modo Anexo: El agente analizará el reporte de madurez para generar este anexo.</span>}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
             <div className="space-y-2">
                <Label htmlFor="scenario-context">Contexto del Escenario</Label>
                <Textarea
                    id="scenario-context"
                    placeholder="Ej: 'Simular el impacto de un aumento del 15% en el presupuesto de marketing y una reducción de costos del 5% en proveedores...'"
                    className="min-h-[100px]"
                    value={scenarioContext}
                    onChange={(e) => setScenarioContext(e.target.value)}
                    disabled={!!agentContext.mission || !!agentContext.report}
                />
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
                  <p className="text-xs text-muted-foreground">PDFs (Planes, Reportes Financieros, etc.)</p>
                  <Input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept="application/pdf" multiple />
              </div>
              {files.length > 0 && (
                  <div className="mt-4 space-y-2">
                      <h4 className="text-sm font-medium">Archivos adjuntos:</h4>
                      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
                agentName="Teatro de Decisiones"
                onGenerate={handleGenerate}
                isLoading={isLoading}
            />
          </CardFooter>
        </Card>
      );
    }
    
    const primaryScenario = analysisResult.escenarios?.[0];

    return (
      <div ref={theaterRef} className="space-y-6 bg-background p-4 rounded-lg fullscreen:p-8">
        <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
                <CardTitle>Resumen del Escenario: "{analysisResult.titulo}"</CardTitle>
                <CardDescription>{analysisResult.resumen_ejecutivo}</CardDescription>
            </CardHeader>
        </Card>
        
        <Card>
            <CardHeader>
            <CardTitle>Panel de Simulación Ejecutiva</CardTitle>
            <CardDescription>Manipula las palancas estratégicas y observa el impacto en tiempo real en los KPIs clave.</CardDescription>
            </CardHeader>
            <CardContent className="grid lg:grid-cols-3 gap-6">
                {/* Levers */}
                <div className="lg:col-span-1 space-y-6 p-4 border rounded-lg">
                    <h3 className="font-semibold">Palancas Estratégicas</h3>
                    {Object.keys(levers).map((leverName, index) => (
                         <div key={leverName} className="space-y-2">
                            <label className="text-sm font-medium">{leverName}</label>
                            <div className="flex items-center gap-2">
                                <Slider 
                                  value={[levers[leverName]]} 
                                  onValueChange={(val) => handleLeverChange(leverName, val[0])}
                                  max={100} 
                                  step={1} />
                                <span className="font-bold w-12 text-right">{levers[leverName]}%</span>
                            </div>
                        </div>
                    ))}
                </div>
                {/* KPIs Table */}
                <div className="lg:col-span-2">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Métrica</TableHead>
                        <TableHead>Caso Base</TableHead>
                        <TableHead>Escenario Sugerido</TableHead>
                        <TableHead className="text-primary">Tu Simulación</TableHead>
                      </TableRow>
                    </TableHeader>
                     <TableBody>
                        <TableRow>
                            <TableCell>Ingresos (miles)</TableCell>
                            <TableCell>${baseKpis.revenue.toFixed(0)}</TableCell>
                            <TableCell>${(primaryScenario?.impactos_estimados.Finanzas.datosClave.find(k => k.metrica.toLowerCase().includes('ingreso'))?.valor || '550').replace(/[^0-9.]/g, '')}</TableCell>
                            <TableCell className="font-bold text-primary">${simulatedKpis?.revenue.toFixed(0)}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>Costos (miles)</TableCell>
                            <TableCell>${baseKpis.costs.toFixed(0)}</TableCell>
                            <TableCell>${(primaryScenario?.impactos_estimados.Finanzas.datosClave.find(k => k.metrica.toLowerCase().includes('costo'))?.valor || '320').replace(/[^0-9.]/g, '')}</TableCell>
                            <TableCell className="font-bold text-primary">${simulatedKpis?.costs.toFixed(0)}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell className="font-bold">EBITDA (miles)</TableCell>
                            <TableCell className="font-bold">${baseKpis.ebitda.toFixed(0)}</TableCell>
                            <TableCell className="font-bold">${(primaryScenario?.impactos_estimados.Finanzas.datosClave.find(k => k.metrica.toLowerCase().includes('ebitda'))?.valor || '230').replace(/[^0-9.]/g, '')}</TableCell>
                            <TableCell className="font-bold text-primary">${simulatedKpis?.ebitda.toFixed(0)}</TableCell>
                        </TableRow>
                    </TableBody>
                  </Table>
                  {primaryScenario && (
                        <div className="mt-4 md:col-span-2 p-3 bg-primary/10 rounded-lg text-sm text-primary font-semibold">
                        Recomendación del Agente: {primaryScenario.acciones_recomendadas[0]}
                        </div>
                    )}
                </div>
            </CardContent>
            <CardFooter className="gap-2">
                <Dialog>
                    <DialogTrigger asChild>
                        <Button><Save className="mr-2 h-4 w-4" /> Guardar Escenario</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Guardar Escenario</DialogTitle>
                            <DialogDescription>
                                Dale un nombre y una justificación a la simulación actual para guardarla en el registro de decisiones.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="scenario-name">Nombre del Escenario</Label>
                                <Input id="scenario-name" placeholder="Ej: Expansión de mercado Q4" value={scenarioName} onChange={(e) => setScenarioName(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="scenario-reason">Justificación</Label>
                                <Input id="scenario-reason" placeholder="Ej: Simulación para validar el plan de marketing" value={scenarioReason} onChange={(e) => setScenarioReason(e.target.value)} />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleSaveScenario} type="submit">Guardar</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline" disabled={decisionLog.length < 1}><GitBranch className="mr-2 h-4 w-4" /> Comparar Escenarios</Button>
                    </DialogTrigger>
                    {renderComparisonDialog()}
                </Dialog>
                <Button variant="outline" onClick={handleDownloadReport} disabled={isDownloading}>
                    {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <FileDown className="mr-2 h-4 w-4" />}
                    Descargar Reporte
                </Button>
                <Button variant="ghost" onClick={handlePresentationMode}><Maximize className="mr-2 h-4 w-4" /> Modo Presentación</Button>
            </CardFooter>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Registro de Decisiones (Decision Log)</CardTitle>
                <CardDescription>Trazabilidad de los cambios y escenarios guardados en la simulación por el equipo directivo.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Usuario</TableHead>
                            <TableHead>Escenario Guardado</TableHead>
                            <TableHead>Justificación</TableHead>
                            <TableHead>Fecha</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {decisionLog.length > 0 ? (
                            decisionLog.map((log) => (
                                <TableRow key={log.id}>
                                    <TableCell className="font-semibold">{log.user}</TableCell>
                                    <TableCell>{log.name}</TableCell>
                                    <TableCell className="text-muted-foreground">{log.reason}</TableCell>
                                    <TableCell>{log.timestamp}</TableCell>
                                </TableRow>
                            ))
                        ) : (
                             <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">
                                    No hay escenarios guardados.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    );
  }


  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Drama className="h-10 w-10 text-primary" />
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
              Teatro de Decisiones
            </h1>
            <p className="text-muted-foreground">
              Simulando escenarios estratégicos interactivos para visualizar el impacto.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
            {analysisResult && (
                <Button variant="outline" onClick={clearAnalysis} disabled={isLoading}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Limpiar Simulación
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
      
       {missions.length > 0 && !analysisResult && (
         <Card className="bg-primary/5 border-primary/20">
           <CardHeader>
             <CardTitle>Escenario Precargado: Plan de Acción Maestro</CardTitle>
             <CardDescription>
               Las palancas de simulación han sido configuradas con las misiones estratégicas del reporte <span className="font-mono">{agentContext.reportId}</span>. Haz clic en "Ejecutar Análisis" para simular el impacto combinado de este plan.
             </CardDescription>
           </CardHeader>
         </Card>
       )}

      {renderContent()}

    </div>
  );
}


export default function DecisionTheaterPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <DecisionTheaterPageComponent />
        </Suspense>
    )
}
