'use client';

import * as React from 'react';
import { Suspense, useState, ChangeEvent, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ShieldCheck, Workflow, Bot, AlertTriangle, Cpu, ArrowRight, Loader2, RefreshCw, UploadCloud, File, X, Save, CheckCircle2, PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { runProcessesAndComplianceAgent } from '@/actions/processes-and-compliance-agent';
import type { ProcessesAndComplianceAgentOutput, ProcessesAndComplianceAgentInput } from '@/lib/types/process-agent';
import { Skeleton } from '@/components/ui/skeleton';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { GenerateMaturityReportOutput } from '@/lib/types/questionnaire';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';


export const maxDuration = 120;

// Static data for demonstration if no analysis is performed yet
const processNodesMock = [
  { id: 'start', label: 'Inicio Pedido', status: 'ok' },
  { id: 'approval', label: 'Aprobación Gerente', status: 'bottleneck' },
  { id: 'stock', label: 'Verificación Stock', status: 'ok' },
  { id: 'dispatch', label: 'Despacho', status: 'risk' },
  { id: 'end', label: 'Cliente Recibe', status: 'ok' },
];

const statusColors: { [key: string]: string } = {
  ok: 'bg-green-500/20 text-green-700 border-green-500',
  bottleneck: 'bg-yellow-500/20 text-yellow-700 border-yellow-500 animate-pulse',
  risk: 'bg-red-500/20 text-red-700 border-red-500',
};

interface ComplianceCheck {
    id: string;
    framework: string;
    control_requerido: string;
    brecha_detectada: string;
    checked: boolean;
}

function ProcessesAgentPageComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [analysisResult, setAnalysisResult] = useState<ProcessesAndComplianceAgentOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = React.useState("map");
  const [analysisContext, setAnalysisContext] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [agentContext, setAgentContext] = useState<{ mission?: string; report?: any, reportId?: string }>({});
  const [isAnexoMode, setIsAnexoMode] = useState(false);
  const [isAnexoAttached, setIsAnexoAttached] = useState(false);
  const [addedActions, setAddedActions] = useState<string[]>([]);
  const [complianceChecks, setComplianceChecks] = useState<ComplianceCheck[]>([]);

  const getAgentInput = useCallback(async (): Promise<ProcessesAndComplianceAgentInput> => {
    const orgContext = JSON.parse(sessionStorage.getItem('organizationContext') || '{}');
    const documentsDataUri = await Promise.all(files.map(file => toDataURL(file)));
    
    let reportContext: string;
    if (agentContext.report) {
      reportContext = JSON.stringify(agentContext.report);
    } else {
      reportContext = analysisContext || "Análisis general de los procesos de negocio para identificar cuellos de botella y riesgos.";
    }

    return {
        organizationType: orgContext.organizationType || 'PyME',
        sector: orgContext.organizationSector || 'Tecnología',
        reporte_cuestionario: reportContext,
        documentos_adjuntos: documentsDataUri
    }
  }, [analysisContext, files, agentContext]);

  const handleRunAgent = useCallback(async () => {
    setIsLoading(true);
    toast({
        title: "Análisis de Procesos en Progreso...",
        description: `El agente está procesando la información. Esto puede tardar un momento.`,
    });
    try {
        const input = await getAgentInput();
        const result = await runProcessesAndComplianceAgent(input);
        handleAnalysisGenerated(result);
    } catch (error) {
        console.error("Error running agent:", error);
        toast({ title: "Error en el Análisis", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  }, [getAgentInput, toast]);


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
                setAnalysisContext(`Análisis de procesos basado en el reporte de madurez: ${report.report.resumenEjecutivo.hallazgos}`);
            }
        } catch(e) {
            console.error("Failed to parse maturity reports", e);
        }
      }
    }
    
    // Check for already added actions on mount
    const storedPlanString = sessionStorage.getItem('activeActionPlan');
    if (storedPlanString) {
        const plan = JSON.parse(storedPlanString);
        if (plan.missions) {
            setAddedActions(plan.missions.map((m: any) => m.id));
        }
    }
  }, [searchParams]);

  useEffect(() => {
    if (analysisResult?.controles_y_cumplimiento) {
        const initialChecks = analysisResult.controles_y_cumplimiento.map((control, index) => ({
            id: `comp-${index}`,
            framework: control.framework,
            control_requerido: control.control_requerido,
            brecha_detectada: control.brecha_detectada,
            checked: false, // All start as unchecked
        }));
        setComplianceChecks(initialChecks);
    }
  }, [analysisResult]);


  const handleAnalysisGenerated = (result: ProcessesAndComplianceAgentOutput) => {
    setAnalysisResult(result);
    setIsAnexoAttached(false);
    toast({
        title: 'Análisis Completado',
        description: `El agente de Procesos y Cumplimiento ha finalizado su análisis. Revisa los resultados.`,
    });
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
                description: `El análisis de Procesos ha sido anexado al reporte ${agentContext.reportId}.`,
            });
            setIsAnexoAttached(true);
        }
    }
  };

  const handleGoToActionCenter = (quickWin: NonNullable<ProcessesAndComplianceAgentOutput['quick_wins_0_90d']>[0]) => {
      const actionId = quickWin.accion_id || uuidv4();
      
      const newMission = {
          id: actionId,
          type: 'mission',
          description: quickWin.descripcion,
          justification: `Beneficio esperado: ${quickWin.beneficio_esperado} (Esfuerzo: ${quickWin.esfuerzo})`,
          agent: 'Procesos y Cumplimiento',
          status: 'Pendiente',
          feedback: null,
          sourceReportId: agentContext.reportId || 'N/A',
      };

      const storedPlanString = sessionStorage.getItem('activeActionPlan');
      let plan = storedPlanString ? JSON.parse(storedPlanString) : { sourceReportId: agentContext.reportId || 'N/A', missions: [] };
      
      plan.missions.push(newMission);
      sessionStorage.setItem('activeActionPlan', JSON.stringify(plan));
      
      setAddedActions(prev => [...prev, actionId]);

      toast({
          title: 'Misión Añadida al Action Center',
          description: `Se ha añadido "${quickWin.descripcion}" a tu plan de acción.`,
      });
  };

  const handleUploadEvidence = (checkId: string) => {
    // Simulate file upload and update state
    setComplianceChecks(prevChecks => 
        prevChecks.map(check => 
            check.id === checkId ? { ...check, checked: true } : check
        )
    );
    toast({
        title: "Evidencia Registrada",
        description: "El control ha sido marcado como cumplido.",
    });
  };
  
  const mainFinding = analysisResult?.hallazgos?.[0];

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-6">
            <Card>
                <CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader>
                <CardContent className="flex flex-col md:flex-row items-center justify-center gap-4 p-6 bg-muted/30 rounded-lg">
                    <Skeleton className="h-10 w-48" />
                    <Skeleton className="h-10 w-48" />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-48 w-full" />
                </CardContent>
            </Card>
        </div>
      );
    }
    
    if (!analysisResult) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Parámetros del Análisis de Procesos</CardTitle>
            <CardDescription>
              Describe el proceso que deseas analizar, el problema que has detectado, o adjunta un documento de contexto como un informe de auditoría o un flujograma.
              {isAnexoMode && <span className="block mt-2 font-bold text-primary">Modo Anexo: El agente analizará el reporte de madurez completo para generar este anexo.</span>}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="analysis-context">Contexto, Proceso o Problema a Analizar</Label>
                <Textarea
                    id="analysis-context"
                    placeholder="Ej: 'El proceso de onboarding de nuevos clientes está tomando demasiado tiempo. La aprobación crediticia es un cuello de botella y hay errores en la creación de cuentas...'"
                    className="min-h-[120px]"
                    value={analysisContext}
                    onChange={(e) => setAnalysisContext(e.target.value)}
                    disabled={!!agentContext.mission || !!agentContext.report}
                />
                {agentContext.report && <p className="text-sm text-muted-foreground">Análisis basado en el reporte de madurez: <span className="font-semibold">{agentContext.report.resumenEjecutivo.hallazgos}</span></p>}
            </div>
             <div>
              <Label>Adjuntar Documentos (Opcional)</Label>
              <p className="text-sm text-muted-foreground mb-2">Sube informes de auditoría, flujogramas de procesos, o cualquier PDF relevante.</p>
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
                      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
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
            <Button onClick={handleRunAgent} disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlayCircle className="mr-2 h-4 w-4" />}
                Ejecutar Análisis
            </Button>
          </CardFooter>
        </Card>
      );
    }

    return (
      <>
        {mainFinding && (
          <Card>
            <CardHeader>
              <CardTitle>Resumen Ejecutivo del Agente</CardTitle>
              <CardDescription>
                {analysisResult.resumen_ejecutivo}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col md:flex-row items-center justify-center gap-4 p-6 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-2 text-yellow-600 font-semibold">
                    <AlertTriangle />
                    <span>Hallazgo Principal: {mainFinding.categoria}</span>
                </div>
                 <Button onClick={() => setActiveTab('actions')}>
                    <Bot className="mr-2 h-4 w-4" /> Ver Plan de Mejora
                </Button>
            </CardContent>
          </Card>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="map">Mapa de Proceso (AS-IS)</TabsTrigger>
            <TabsTrigger value="compliance">Checklist de Cumplimiento</TabsTrigger>
            <TabsTrigger value="automation">Automatización</TabsTrigger>
            <TabsTrigger value="actions">Plan de Mejora</TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Diagrama de Flujo: Proceso Clave Identificado</CardTitle>
                <CardDescription>Visualización simplificada del proceso analizado con cuellos de botella. (Datos de ejemplo)</CardDescription>
              </CardHeader>
              <CardContent>
                  <div className="relative flex items-center justify-between p-4 overflow-x-auto">
                      {processNodesMock.map((node, index) => (
                          <React.Fragment key={node.id}>
                              <div className="flex flex-col items-center text-center mx-4">
                                  <div className={`flex items-center justify-center w-32 h-20 p-2 border-2 rounded-lg cursor-pointer hover:scale-105 transition-transform ${statusColors[node.status]}`}>
                                      <span className="text-sm font-semibold">{node.label}</span>
                                  </div>
                                  {node.status === 'bottleneck' && <Badge variant="destructive" className="mt-2">Cuello de Botella</Badge>}
                                  {node.status === 'risk' && <Badge variant="destructive" className="mt-2">Riesgo Alto</Badge>}
                              </div>
                              {index < processNodesMock.length - 1 && (
                                  <div className="flex-1 h-1 bg-border relative">
                                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[8px] border-l-muted-foreground"></div>
                                  </div>
                              )}
                          </React.Fragment>
                      ))}
                  </div>
                  {mainFinding && (
                    <div className="mt-4 p-3 bg-muted rounded-lg text-sm">
                      <Badge variant="outline" className="mb-2">Análisis del Agente</Badge>
                      <p className="font-semibold text-yellow-600">Hallazgo detectado:</p>
                      <p>{mainFinding.descripcion}</p>
                      <p className="font-semibold text-red-600 mt-2">Causa Raíz Sugerida:</p>
                      <p>{mainFinding.causa_raiz}</p>
                    </div>
                  )}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="compliance" className="mt-6">
              <Card>
                  <CardHeader>
                      <CardTitle>Checklist de Cumplimiento Normativo</CardTitle>
                      <CardDescription>Estado de los controles clave para los frameworks relevantes.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                      {complianceChecks.length > 0 ? complianceChecks.map(check => (
                          <div key={check.id} className="flex items-center justify-between p-3 rounded-lg border">
                              <div className="flex items-center space-x-3">
                                   <Checkbox id={check.id} checked={check.checked} disabled={check.checked} />
                                   <div>
                                       <label htmlFor={check.id} className={`text-sm font-medium ${check.checked ? 'text-muted-foreground' : ''}`}>{check.framework}: {check.control_requerido}</label>
                                       {!check.checked && <p className="text-xs text-red-500">Brecha: {check.brecha_detectada}</p>}
                                   </div>
                              </div>
                               <Button 
                                  variant={check.checked ? "secondary" : "outline"} 
                                  size="sm" 
                                  onClick={() => !check.checked && handleUploadEvidence(check.id)}
                                  disabled={check.checked}
                              >
                                  {check.checked ? <><CheckCircle2 className="mr-2 h-4 w-4 text-green-500" /> Ver Evidencia</> : 'Subir Evidencia'}
                              </Button>
                          </div>
                      )) : (
                        <p className="text-muted-foreground">No se identificaron brechas de cumplimiento significativas en este análisis.</p>
                      )}
                  </CardContent>
              </Card>
          </TabsContent>
          <TabsContent value="automation" className="mt-6">
              <Card>
                  <CardHeader>
                      <CardTitle>Recomendaciones de Automatización</CardTitle>
                      <CardDescription>Acciones que pueden ser automatizadas para mejorar la eficiencia y reducir errores.</CardDescription>
                  </CardHeader>
                  <CardContent>
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>Acción Sugerida</TableHead>
                                  <TableHead>Destino</TableHead>
                                  <TableHead>Condición</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {analysisResult.acciones_automatizables?.length > 0 ? analysisResult.acciones_automatizables.map((item, i) => (
                                  <TableRow key={i}>
                                      <TableCell><Badge variant="secondary">{item.accion}</Badge></TableCell>
                                      <TableCell>{item.destino}</TableCell>
                                      <TableCell className="font-mono text-xs">{item.precondiciones}</TableCell>
                                  </TableRow>
                              )) : (
                                <TableRow>
                                  <TableCell colSpan={3} className="h-24 text-center">No se encontraron oportunidades claras de automatización.</TableCell>
                                </TableRow>
                              )}
                          </TableBody>
                      </Table>
                  </CardContent>
              </Card>
          </TabsContent>
          <TabsContent value="actions" className="mt-6">
              <Card>
                  <CardHeader>
                      <CardTitle>Plan de Mejora Priorizado (Quick Wins)</CardTitle>
                      <CardDescription>Acciones recomendadas por el agente para optimizar los procesos y mitigar riesgos en los próximos 90 días.</CardDescription>
                  </CardHeader>
                  <CardContent>
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>Acción Recomendada</TableHead>
                                  <TableHead>Beneficio Esperado</TableHead>
                                  <TableHead>Esfuerzo</TableHead>
                                  <TableHead className="text-right">Acción</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {analysisResult.quick_wins_0_90d?.length > 0 ? analysisResult.quick_wins_0_90d.map(item => (
                                  <TableRow key={item.accion_id}>
                                      <TableCell className="font-semibold">{item.descripcion}</TableCell>
                                      <TableCell className="text-green-600 text-sm">{item.beneficio_esperado}</TableCell>
                                      <TableCell>
                                          <Badge variant={item.esfuerzo === 'bajo' ? 'default' : 'secondary'}>{item.esfuerzo}</Badge>
                                      </TableCell>
                                      <TableCell className="text-right">
                                        {addedActions.includes(item.accion_id) ? (
                                            <Button variant="outline" size="sm" disabled>
                                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                                Añadido al Plan
                                            </Button>
                                        ) : (
                                            <Button variant="ghost" size="sm" onClick={() => handleGoToActionCenter(item)}>
                                                Ir al Action Center <ArrowRight className="ml-2 h-4 w-4" />
                                            </Button>
                                        )}
                                      </TableCell>
                                  </TableRow>
                              )) : (
                                <TableRow>
                                  <TableCell colSpan={4} className="h-24 text-center">No se propusieron Quick Wins en este análisis.</TableCell>
                                </TableRow>
                              )}
                          </TableBody>
                      </Table>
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
          <ShieldCheck className="h-10 w-10 text-primary" />
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
              Agente de Procesos y Cumplimiento
            </h1>
            <p className="text-muted-foreground">
              Optimizando la eficiencia operativa y asegurando el cumplimiento normativo.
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

export default function ProcessesAgentPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <ProcessesAgentPageComponent />
        </Suspense>
    )
}
