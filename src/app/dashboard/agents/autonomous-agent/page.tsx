
'use client';

import { Suspense, useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bot, Play, Pause, AlertCircle, CheckCircle2, CircleDashed, ShieldAlert, Loader2, RefreshCw, XCircle, UploadCloud, File, X, Lightbulb, TrendingUp, History } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { runAutonomousAgent } from '@/actions/autonomous-agent';
import type { AutonomousAgentOutput, AutonomousAgentInput } from '@/lib/types/autonomous-agent';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { GenerateMaturityReportOutput } from '@/lib/types/questionnaire';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';


export const maxDuration = 120;

type ReportSummary = {
  id: string;
  name: string;
};

type AuditLogEntry = {
    timestamp: string;
    context: string;
    result: {
        actions: { executed: number; pending: number; failed: number };
        alerts: number;
    };
};

type ActionStatus = 'ejecutado' | 'fallido' | 'pendiente_aprobacion' | 'Aprobado' | 'Rechazado' | 'Pendiente' | 'En Progreso' | 'Completado' | 'Cancelado';

type UnifiedAction = {
    id: string;
    description: string;
    status: ActionStatus;
    impacto_estimado?: string;
    areas_afectadas?: string[];
};

const statusMap: { [key: string]: { icon: React.ReactNode, text: string, color: string, border: string} } = {
    ejecutado: { icon: <CheckCircle2 />, text: "Ejecutada", color: "text-green-600", border: "border-green-500" },
    Aprobado: { icon: <CheckCircle2 />, text: "Aprobada", color: "text-green-600", border: "border-green-500" },
    fallido: { icon: <XCircle />, text: "Fallida", color: "text-red-600", border: "border-red-500" },
    Rechazado: { icon: <XCircle />, text: "Rechazada", color: "text-red-600", border: "border-red-500" },
    pendiente_aprobacion: { icon: <AlertCircle />, text: "Pendiente Aprobación", color: "text-amber-600", border: "border-amber-500" },
    Pendiente: { icon: <AlertCircle />, text: "Pendiente Aprobación", color: "text-amber-600", border: "border-amber-500" },
};

function AutonomousAgentPageComponent() {
  const { toast } = useToast();
  const router = useRouter();
  const [analysisResult, setAnalysisResult] = useState<AutonomousAgentOutput | null>(null);
  const [currentResult, setCurrentResult] = useState<AutonomousAgentOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [availableReports, setAvailableReports] = useState<ReportSummary[]>([]);
  const [selectedReport, setSelectedReport] = useState<string>('');
  const [files, setFiles] = useState<File[]>([]);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([]);
  const [allActions, setAllActions] = useState<UnifiedAction[]>([]);
  
  const governancePolicies = [
    "SI `impacto_financiero` > 10000 ENTONCES `requiere_aprobacion` = `CFO`",
    "SI `accion` CONTIENE 'SLA' ENTONCES `requiere_aprobacion` = `Jefe de Operaciones`",
    "SI `riesgo_seguridad` = 'critico' ENTONCES `accion` = `pausar_deployment` Y escalar a `CISO`",
    "SI eNPS_equipo < 60 ENTONCES escalar a 'Manager de RRHH' para revisión manual."
  ];

  const loadAllActions = useCallback(() => {
    if (typeof window === 'undefined') return;

    let autonomousActions: UnifiedAction[] = [];
    const autonomousActionsString = sessionStorage.getItem('autonomousAgentLastRun');
    if (autonomousActionsString) {
        try {
            const lastRun: AutonomousAgentOutput = JSON.parse(autonomousActionsString);
            if (lastRun) {
                const executed = (lastRun.acciones_ejecutadas || []).map(a => ({
                    id: a.id_accion,
                    description: a.descripcion,
                    status: a.estado,
                    impacto_estimado: a.impacto_estimado,
                    areas_afectadas: a.areas_afectadas,
                }));
                const escalated = (lastRun.alertas_escaladas || []).map(a => ({
                    id: a.id_alerta, 
                    description: a.descripcion, 
                    status: 'pendiente_aprobacion' as ActionStatus,
                }));
                autonomousActions = [...executed, ...escalated];
            }
        } catch (e) {
            console.error("Failed to parse autonomous agent last run", e);
        }
    }

    const actionCenterPlanString = sessionStorage.getItem('activeActionPlan');
    if (actionCenterPlanString) {
        try {
            const actionCenterPlan = JSON.parse(actionCenterPlanString);
            const actionCenterMissions: any[] = actionCenterPlan.missions || [];

            actionCenterMissions.forEach(mission => {
                 // We only care about approval decisions here, as they originate from the autonomous agent.
                if (mission.type === 'approval') {
                    const existingIndex = autonomousActions.findIndex(a => a.id === mission.id);
                    if (existingIndex !== -1) {
                        // Update the status of the action with the decision from the Action Center
                        autonomousActions[existingIndex].status = mission.status as ActionStatus;
                    }
                }
            });
        } catch (e) {
            console.error("Failed to parse action center plan", e);
        }
    }
    setAllActions(autonomousActions);
  }, []);


  useEffect(() => {
    // This effect runs on the client side only
    if (typeof window !== 'undefined') {
        sessionStorage.removeItem('autonomousAgentAuditLog');
        sessionStorage.removeItem('autonomousAgentLastRun');

        const storedReportsString = sessionStorage.getItem('maturityReports');
        if (storedReportsString) {
            try {
                const reports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
                const summaries = reports.map(r => ({
                    id: r.report.portada.version,
                    name: `${r.report.portada.version} - ${r.report.portada.organizationName}`
                }));
                setAvailableReports(summaries);
            } catch (e) {
                console.error("Failed to parse maturity reports", e);
            }
        }
        const storedAuditLog = sessionStorage.getItem('autonomousAgentAuditLog');
        if (storedAuditLog) {
            try {
                setAuditLog(JSON.parse(storedAuditLog));
            } catch (e) {
                console.error("Failed to parse audit log", e);
            }
        }
        
        const lastRunString = sessionStorage.getItem('autonomousAgentLastRun');
        if (lastRunString) {
            try {
                setCurrentResult(JSON.parse(lastRunString));
            } catch(e) {
                 console.error("Failed to parse last run", e);
            }
        }

        loadAllActions();
    }
  }, [loadAllActions]);

  const handleAnalysisGenerated = (result: AutonomousAgentOutput) => {
    if (!result) {
        toast({
            title: "Análisis Fallido",
            description: "El Agente Autónomo no pudo generar un resultado.",
            variant: "destructive"
        })
        return;
    }
    setAnalysisResult(result);
    setCurrentResult(result);

    sessionStorage.setItem('autonomousAgentLastRun', JSON.stringify(result));
    
    const pendingApprovals = result.alertas_escaladas;
    if (pendingApprovals && pendingApprovals.length > 0) {
        sessionStorage.setItem('pendingApprovals', JSON.stringify(pendingApprovals));
        toast({
            title: "Acciones Requieren Aprobación",
            description: `Se han escalado ${pendingApprovals.length} acciones al Action Center para su revisión.`,
        });
    }

    const newLogEntry: AuditLogEntry = {
        timestamp: new Date().toISOString(),
        context: `Reporte: ${selectedReport || 'N/A'}`,
        result: {
            actions: {
                executed: result.acciones_ejecutadas?.filter((a: any) => a.estado === 'ejecutado').length || 0,
                pending: result.alertas_escaladas?.length || 0,
                failed: result.acciones_ejecutadas?.filter((a: any) => a.estado === 'fallido').length || 0,
            },
            alerts: result.alertas_escaladas?.length || 0,
        }
    };
    const updatedLog = [newLogEntry, ...auditLog];
    setAuditLog(updatedLog);
    sessionStorage.setItem('autonomousAgentAuditLog', JSON.stringify(updatedLog));

    loadAllActions();
  };
  
  const clearAnalysis = () => {
    setAnalysisResult(null);
    setCurrentResult(null);
    setAllActions([]);
    sessionStorage.removeItem('autonomousAgentLastRun');
  };

  const toDataURL = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
  });
  
  const generateAgentInput = useCallback(async (): Promise<AutonomousAgentInput> => {
    let reportJson = "[]";
    if (selectedReport) {
        const storedReportsString = sessionStorage.getItem('maturityReports');
        if (storedReportsString) {
            const reports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
            const reportData = reports.find(r => r.report.portada.version === selectedReport);
            if (reportData) {
                reportJson = JSON.stringify(reportData); 
            }
        }
    }
  
    const documentsDataUri = await Promise.all(files.map(file => toDataURL(file)));
  
    return {
      flows_reports: [reportJson, ...documentsDataUri],
      kpi_thresholds: {
        "cash_runway_months": "< 12",
        "ltv_cac_ratio": "< 3.0",
        "support_ticket_resolution_time_hours": "> 48"
      },
      rules_engine: governancePolicies,
      integration_endpoints: [
        "Slack Webhook: para notificaciones y alertas",
        "Jira API: para creación automática de tickets",
        "Google Ads API: para ajuste de presupuestos"
      ]
    };
  }, [selectedReport, files, governancePolicies]);

  const runAnalysis = useCallback(async () => {
    setIsLoading(true);
    try {
        const input = await generateAgentInput();
        const result = await runAutonomousAgent(input);
        handleAnalysisGenerated(result);
    } catch(e) {
        console.error("Error running autonomous agent", e);
        toast({title: "Error en el Análisis", description: "No se pudo ejecutar el agente autónomo.", variant: "destructive"});
    } finally {
        setIsLoading(false);
    }
  }, [generateAgentInput, toast]);

  const handleManagePolicies = () => {
    sessionStorage.setItem('governancePoliciesToReview', JSON.stringify(governancePolicies));
    router.push(`/dashboard/agents/ai-governance?reportId=${selectedReport}&source=policies`);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFiles(prevFiles => [...prevFiles, ...Array.from(event.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
  };
  
  const renderContent = () => {
     if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
     }

     if (!currentResult) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Configuración del Análisis Autónomo</CardTitle>
            <CardDescription>
                Para iniciar, proporciona un contexto al Agente Autónomo. Debes seleccionar un reporte de madurez completo. Opcionalmente, puedes adjuntar documentos específicos adicionales.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="report-select">Seleccionar Reporte de Madurez (Requerido)</Label>
                <Select value={selectedReport} onValueChange={setSelectedReport}>
                    <SelectTrigger id="report-select">
                        <SelectValue placeholder="Selecciona un reporte para dar contexto..." />
                    </SelectTrigger>
                    <SelectContent>
                        {availableReports.map(report => (
                            <SelectItem key={report.id} value={report.id}>{report.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div>
              <Label>Adjuntar Documentos de Contexto (Opcional)</Label>
              <div 
                  className="relative flex flex-col items-center justify-center w-full p-6 mt-2 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50"
                  onClick={() => document.getElementById('file-upload')?.click()}
              >
                  <UploadCloud className="w-10 h-10 text-muted-foreground" />
                  <p className="mt-2 text-sm text-muted-foreground">
                      <span className="font-semibold">Click para subir</span> o arrastra y suelta
                  </p>
                  <p className="text-xs text-muted-foreground">PDFs (políticas, informes, etc.)</p>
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
            <Button onClick={runAnalysis} disabled={isLoading || !selectedReport}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Ejecutar Análisis
            </Button>
           </CardFooter>
        </Card>
      );
    }
    
    const { briefing_ejecutivo, alertas_escaladas } = currentResult;
    const hasPendingApprovals = allActions.some(action => action.status === 'pendiente_aprobacion' || action.status === 'Pendiente');

    return (
        <>
            <Card>
              <CardHeader>
                <CardTitle>Briefing Ejecutivo</CardTitle>
                <CardDescription>
                  Análisis estratégico de alto nivel generado por el agente autónomo.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Mensajes Clave</h3>
                  <div className="space-y-3">
                    {briefing_ejecutivo.mensajes_clave.map((msg, index) => (
                        <div key={index} className="flex items-start gap-3">
                            <CheckCircle2 className="h-5 w-5 text-primary mt-1 shrink-0" />
                            <p className="text-muted-foreground">{msg}</p>
                        </div>
                    ))}
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                    <Card className="bg-red-500/10 border-red-500">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-400">
                                <AlertCircle className="h-6 w-6"/>
                                Riesgo Crítico
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-red-800 dark:text-red-300">
                            {briefing_ejecutivo.riesgo_critico}
                        </CardContent>
                    </Card>
                    <Card className="bg-green-500/10 border-green-500">
                        <CardHeader>
                             <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
                                <TrendingUp className="h-6 w-6"/>
                                Oportunidad Inmediata
                            </CardTitle>
                        </CardHeader>
                         <CardContent className="text-green-800 dark:text-green-300">
                           {briefing_ejecutivo.oportunidad_inmediata}
                        </CardContent>
                    </Card>
                </div>
              </CardContent>
            </Card>
            
            <Tabs defaultValue="queue">
                <TabsList>
                <TabsTrigger value="queue">Cola de Acciones</TabsTrigger>
                <TabsTrigger value="audit">Registro de Auditoría</TabsTrigger>
                <TabsTrigger value="policies">Políticas y Guardrails</TabsTrigger>
                </TabsList>

                <TabsContent value="queue" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Cola de Acciones</CardTitle>
                            <CardDescription>Estado de las acciones automáticas y las decisiones humanas. Las acciones pendientes se gestionan en el Action Center.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {allActions.length > 0 ? allActions.map(action => (
                                <Card key={action.id} className="flex overflow-hidden">
                                     <div className={`w-2 ${statusMap[action.status]?.border || 'border-gray-500'} bg-opacity-50 ${statusMap[action.status]?.border.replace('border-','bg-')}`}></div>
                                     <div className="flex-1 p-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <CardTitle className="text-lg">{action.id}</CardTitle>
                                                <div className={`flex items-center gap-2 text-sm font-semibold mt-1 ${statusMap[action.status]?.color || 'text-muted-foreground'}`}>
                                                    {statusMap[action.status]?.icon || <CircleDashed/>}
                                                    <span>{statusMap[action.status]?.text || 'Desconocido'}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <p className="text-muted-foreground text-sm mt-2">{action.description}</p>
                                         {action.impacto_estimado && action.areas_afectadas && (
                                            <div className="mt-3 pt-3 border-t flex flex-wrap gap-x-4 gap-y-2 text-xs">
                                                <div>
                                                    <span className="text-muted-foreground">Impacto Estimado: </span>
                                                    <Badge variant="outline">{action.impacto_estimado}</Badge>
                                                </div>
                                                <div>
                                                     <span className="text-muted-foreground">Áreas Afectadas: </span>
                                                     {action.areas_afectadas.map(area => <Badge key={area} variant="secondary">{area}</Badge>)}
                                                </div>
                                            </div>
                                         )}
                                     </div>
                                </Card>
                            )) : (
                                <div className="text-center text-muted-foreground py-10">No hay acciones para mostrar. Ejecuta un análisis para comenzar.</div>
                            )}
                        </CardContent>
                        {hasPendingApprovals && (
                             <CardFooter>
                                <Button asChild>
                                    <Link href="/dashboard/action-center">Ir al Action Center para Aprobar</Link>
                                </Button>
                            </CardFooter>
                        )}
                    </Card>
                </TabsContent>
                 <TabsContent value="audit" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Registro de Auditoría de Ejecuciones</CardTitle>
                            <CardDescription>Historial de todas las ejecuciones del Agente Autónomo. Refleja el estado en el momento de la creación.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Timestamp</TableHead>
                                        <TableHead>Contexto</TableHead>
                                        <TableHead>Acciones Ejecutadas</TableHead>
                                        <TableHead>Acciones Pendientes</TableHead>
                                        <TableHead>Alertas</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {auditLog.length > 0 ? auditLog.map(log => (
                                        <TableRow key={log.timestamp}>
                                            <TableCell className="text-xs font-mono">{new Date(log.timestamp).toLocaleString()}</TableCell>
                                            <TableCell className="text-xs">{log.context}</TableCell>
                                            <TableCell className="font-semibold text-green-500">{log.result.actions.executed}</TableCell>
                                            <TableCell className="font-semibold text-amber-500">{log.result.actions.pending}</TableCell>
                                            <TableCell className="font-semibold text-red-500">{log.result.alerts}</TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-24 text-center">
                                                No hay registros de auditoría. Ejecuta un análisis para empezar.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="policies" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Políticas de Gobernanza Activas</CardTitle>
                            <CardDescription>Reglas que determinan cuándo una acción requiere supervisión humana.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            {governancePolicies.map((policy, index) => (
                                <div key={index} className="p-4 border rounded-lg bg-muted/50">
                                    <p className="font-mono text-xs">{policy}</p>
                                </div>
                            ))}
                        </CardContent>
                        <CardFooter>
                            <Button variant="outline" onClick={handleManagePolicies}>
                                Gestionar Políticas en Gobernanza de IA
                            </Button>
                        </CardFooter>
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
          <Bot className="h-10 w-10 text-primary" />
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
              Agente Autónomo
            </h1>
            <p className="text-muted-foreground">
              Centro de control para la ejecución de acciones automatizadas y gobernadas.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
            {currentResult && (
                <Button variant="outline" onClick={clearAnalysis} disabled={isLoading}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Limpiar Análisis
                </Button>
            )}
        </div>
      </div>
      
      {renderContent()}

    </div>
  );
}


export default function AutonomousAgentPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <AutonomousAgentPageComponent />
        </Suspense>
    )
}
