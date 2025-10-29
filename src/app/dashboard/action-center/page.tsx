
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { CheckSquare, ThumbsUp, ThumbsDown, Meh, CheckCircle2, Bot, Activity, Hourglass, Trash2, ArrowRight, XCircle, FlaskConical, ShieldAlert, GitMerge, FileText, Info } from "lucide-react";
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { agentInfo } from '@/app/dashboard/report/[reportId]/page';
import { useToast } from '@/hooks/use-toast';
import type { AutonomousAgentOutput, MasterActionPlanItem } from '@/lib/types/questionnaire';
import { Separator } from '@/components/ui/separator';

type ActionStatus = "Pendiente" | "En Progreso" | "Completado" | "Cancelado" | "Aprobado" | "Rechazado";
type FeedbackStatus = "positivo" | "neutral" | "negativo" | null;
type ActionType = "mission" | "approval";

type ApprovalExecutiveBrief = Extract<AutonomousAgentOutput['alertas_escaladas'][0], { executive_brief_slide: any }>['executive_brief_slide'];

interface ActionItem {
  id: string;
  type: ActionType;
  description: string;
  justification?: string;
  agent?: string;
  owner?: string;
  priority?: 'baja' | 'media' | 'alta';
  status: ActionStatus;
  feedback: FeedbackStatus;
  sourceReportId: string;
  executiveBrief?: ApprovalExecutiveBrief;
}

interface StoredActionPlan {
    sourceReportId: string;
    missions: StoredMission[];
}

// Interface for missions coming from orchestrator
interface OrchestratorMission extends MasterActionPlanItem {
  id: string;
  status: ActionStatus;
  feedback: FeedbackStatus;
  sourceReportId: string;
}

// A more generic mission type for storage
interface StoredMission {
  id: string;
  type: ActionType;
  description: string;
  justification?: string;
  agent?: string;
  status: ActionStatus;
  feedback: FeedbackStatus;
  sourceReportId: string;
}


type ApprovalAction = Extract<AutonomousAgentOutput['alertas_escaladas'][0], { id_alerta: any }>;

const statusVariantMap: { [key in ActionStatus]: "default" | "secondary" | "destructive" | "outline" } = {
  "Pendiente": "outline",
  "En Progreso": "secondary",
  "Completado": "default",
  "Cancelado": "destructive",
  "Aprobado": "default",
  "Rechazado": "destructive",
};

export default function ActionCenterPage() {
  const { toast } = useToast();
  const [missions, setMissions] = useState<ActionItem[]>([]);
  const [approvalActions, setApprovalActions] = useState<ActionItem[]>([]);
  const [activeReportId, setActiveReportId] = useState<string | null>(null);

  const loadActions = useCallback(() => {
    if (typeof window === 'undefined') return;
    
    const storedPlanString = sessionStorage.getItem('activeActionPlan');
    if (storedPlanString) {
        try {
            const storedPlan: StoredActionPlan | { sourceReportId: string; missions: OrchestratorMission[] } = JSON.parse(storedPlanString);

            if (storedPlan.missions) {
                const allItems: ActionItem[] = storedPlan.missions.map((m: any) => {
                    // This handles both direct stored items and items from the orchestrator
                    const description = m.description || m.accion;
                    const agent = m.agent || m.agente_sugerido;
                    const justification = m.justification;

                    return {
                        id: m.id,
                        type: m.type || 'mission',
                        description: description,
                        justification: justification,
                        agent: agent,
                        status: m.status,
                        feedback: m.feedback,
                        sourceReportId: storedPlan.sourceReportId,
                    };
                });
                setMissions(allItems);
                setActiveReportId(storedPlan.sourceReportId);
            }
        } catch (e) {
            console.error("Failed to parse activeActionPlan from sessionStorage", e);
        }
    }

    // Load Pending Approvals from Autonomous Agent
    const pendingApprovalsString = sessionStorage.getItem('pendingApprovals');
    if (pendingApprovalsString) {
        try {
            const pendingApprovals: ApprovalAction[] = JSON.parse(pendingApprovalsString);
            const approvalItems: ActionItem[] = pendingApprovals
                .map(a => ({
                    id: a.id_alerta,
                    type: 'approval',
                    description: a.descripcion,
                    owner: a.responsable_humano,
                    priority: a.prioridad,
                    status: 'Pendiente' as ActionStatus,
                    feedback: null,
                    sourceReportId: a.id_alerta.split('-')[1] || 'N/A',
                    executiveBrief: a.executive_brief_slide,
                }));
            setApprovalActions(approvalItems);
        } catch (e) {
            console.error("Failed to parse pendingApprovals from sessionStorage", e);
        }
    }
  }, []);

  useEffect(() => {
    loadActions();
  }, [loadActions]);

  const updateActionItem = (id: string, newStatus: ActionStatus, feedback?: FeedbackStatus) => {
    let itemToMove: ActionItem | null = null;
    
    // Remove from approvals list if it's being decided on
    const updatedApprovals = approvalActions.filter(a => {
        if (a.id === id) {
            itemToMove = { ...a, status: newStatus };
            return false; // Remove from this list
        }
        return true;
    });

    const updatedMissions = missions.map(m => {
        if (m.id === id) {
            return {...m, status: newStatus, feedback: feedback !== undefined ? feedback : m.feedback };
        }
        return m;
    });

    if (itemToMove) {
        updatedMissions.push(itemToMove);
    }
    
    setMissions(updatedMissions);
    setApprovalActions(updatedApprovals);
        
    // --- Persist changes to sessionStorage ---
    if (activeReportId || itemToMove?.sourceReportId) {
        const finalReportId = activeReportId || itemToMove!.sourceReportId;
        const missionDataToStore: StoredMission[] = updatedMissions.map(a => ({
            id: a.id,
            type: a.type,
            description: a.description,
            justification: a.justification || '',
            agent: a.agent || '',
            status: a.status,
            feedback: a.feedback,
            sourceReportId: a.sourceReportId,
        }));
        const newPlan = { sourceReportId: finalReportId, missions: missionDataToStore };
        sessionStorage.setItem('activeActionPlan', JSON.stringify(newPlan));
    }

    const pendingApprovalsForStorage: ApprovalAction[] = updatedApprovals.map(a => ({
        id_alerta: a.id,
        descripcion: a.description,
        responsable_humano: a.owner || 'N/A',
        prioridad: a.priority || 'media',
        executive_brief_slide: a.executiveBrief || {
            titulo_slide: "Acción Requerida",
            bullet_points_analisis: [a.description],
            kpi_impactado: "Varios",
            recomendacion_accionable: "Aprobar para mitigar riesgo.",
            nota_gobernanza_aprendizaje: "Requiere supervisión humana."
        }
    }));
    sessionStorage.setItem('pendingApprovals', JSON.stringify(pendingApprovalsForStorage));
  };


  const handleStatusChange = (actionId: string, newStatus: ActionStatus) => {
    updateActionItem(actionId, newStatus);
    if(newStatus === 'Aprobado' || newStatus === 'Rechazado' || newStatus === 'Cancelado') {
        toast({
            title: `Acción ${newStatus}`,
            description: `La acción ha sido marcada como ${newStatus.toLowerCase()}.`,
        });
    }
  };
  
  const handleFeedbackSubmit = (actionId: string, feedback: FeedbackStatus) => {
    updateActionItem(actionId, 'Completado', feedback);
    toast({
        title: "Feedback Registrado",
        description: "Tu evaluación ha sido guardada. Ahora puedes analizar el impacto causal.",
    });
  };
  
  const handleClearPlan = () => {
    if (typeof window === 'undefined') return;
    sessionStorage.removeItem('activeActionPlan');
    sessionStorage.removeItem('pendingApprovals');
    setMissions([]);
    setApprovalActions([]);
    setActiveReportId(null);
    toast({
        title: "Centro de Acción Limpio",
        description: "Todas las misiones y aprobaciones han sido desactivadas."
    })
  }
  
  const getAgentDetails = (agentName: string) => {
      return agentInfo[agentName as keyof typeof agentInfo] || { icon: Bot, href: '#' };
  }

  const renderMissionCard = (action: ActionItem) => {
    const isApprovalDecision = action.type === 'approval';
    const AgentIcon = getAgentDetails(action.agent || '').icon;
    const agentHref = getAgentDetails(action.agent || '').href;
    const activationLink = `${agentHref}?reportId=${action.sourceReportId}&mission=${encodeURIComponent(action.description)}`;
    const cardBorderColor = isApprovalDecision ? (action.status === 'Aprobado' ? 'bg-green-500' : 'bg-red-500') : 'bg-blue-500';

    return (
        <Card key={action.id} className="overflow-hidden">
            <div className="flex">
                <div className={`w-2 ${cardBorderColor}`} />
                <div className="p-4 flex-1">
                    <CardHeader className="p-0 mb-4">
                        <div className="flex justify-between items-start">
                            <div>
                                <Badge variant="outline" className="mb-1">{isApprovalDecision ? 'Decisión Humana' : 'Misión Estratégica'}</Badge>
                                <CardTitle className="text-lg">{action.description}</CardTitle>
                                {action.justification && <CardDescription className="text-xs italic mt-1">{action.justification}</CardDescription>}
                            </div>
                            <Select value={action.status} onValueChange={(value: ActionStatus) => handleStatusChange(action.id, value)} disabled={isApprovalDecision}>
                                <SelectTrigger className="w-40">
                                    <SelectValue>
                                    <Badge variant={statusVariantMap[action.status] || 'secondary'}>{action.status}</Badge>
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Pendiente">Pendiente</SelectItem>
                                    <SelectItem value="En Progreso">En Progreso</SelectItem>
                                    <SelectItem value="Completado">Completado</SelectItem>
                                    <SelectItem value="Cancelado">Cancelado</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0 flex justify-between items-center">
                        {!isApprovalDecision ? (
                            <div className="flex items-center gap-2 text-sm">
                                <AgentIcon className="h-4 w-4 text-muted-foreground" />
                                <span>Agente: <span className="font-semibold">{action.agent}</span></span>
                            </div>
                        ) : <div></div>}
                        <div className="flex items-center gap-4">
                             {action.status === "Completado" && (
                                <div className="text-center">
                                    {action.feedback ? (
                                        <div className="flex flex-col items-center gap-1">
                                          <div className="flex items-center gap-2">
                                            {action.feedback === 'positivo' && <ThumbsUp className="h-5 w-5 text-green-500"/>}
                                            {action.feedback === 'neutral' && <Meh className="h-5 w-5 text-yellow-500"/>}
                                            {action.feedback === 'negativo' && <ThumbsDown className="h-5 w-5 text-red-500"/>}
                                            <span className="capitalize text-sm font-semibold">{action.feedback}</span>
                                          </div>
                                          <Button variant="link" asChild className="h-auto p-0 text-xs">
                                              <Link href={`/agents/causal-lab?reportId=${action.sourceReportId}&mission=${encodeURIComponent(action.description)}`}>
                                                  <FlaskConical className="mr-1 h-3 w-3" />
                                                  Analizar Impacto Causal
                                              </Link>
                                          </Button>
                                        </div>
                                    ) : (
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild><Button variant="outline" size="sm">Registrar Impacto</Button></AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>¿Cuál fue el impacto real de esta misión?</AlertDialogTitle>
                                                    <AlertDialogDescription>Tu feedback es crucial para el aprendizaje del sistema.</AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter className="flex-row justify-around pt-4">
                                                    <Button variant="outline" size="lg" onClick={() => handleFeedbackSubmit(action.id, 'positivo')}><ThumbsUp className="mr-2 h-5 w-5 text-green-500"/> Positivo</Button>
                                                    <Button variant="outline" size="lg" onClick={() => handleFeedbackSubmit(action.id, 'neutral')}><Meh className="mr-2 h-5 w-5 text-yellow-500"/> Neutral</Button>
                                                    <Button variant="outline" size="lg" onClick={() => handleFeedbackSubmit(action.id, 'negativo')}><ThumbsDown className="mr-2 h-5 w-5 text-red-500"/> Negativo</Button>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    )}
                                </div>
                            )}

                             {action.status === "Pendiente" && !isApprovalDecision && (
                                <Button asChild size="sm" onClick={() => handleStatusChange(action.id, 'En Progreso')}>
                                    <Link href={activationLink}>
                                        <Activity className="mr-2 h-4 w-4" /> Activar Agente
                                    </Link>
                                </Button>
                             )}
                              {action.status === "En Progreso" && !isApprovalDecision && (
                                <Button asChild size="sm" variant="outline">
                                    <Link href={activationLink}>
                                        <Hourglass className="mr-2 h-4 w-4 text-primary" /> Ir al Agente
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </div>
            </div>
        </Card>
    );
  }

  const renderApprovalCard = (action: ActionItem) => {
    return (
        <Card key={action.id} className="overflow-hidden">
            <div className="flex">
                 <div className={`w-2 ${action.priority === 'alta' ? 'bg-red-500' : 'bg-amber-500'}`} />
                 <div className="p-4 flex-1">
                    <CardHeader className="p-0 mb-4">
                        <div className="flex justify-between items-start">
                            <div>
                                <Badge variant="destructive" className="mb-1"><ShieldAlert className="h-3 w-3 mr-1"/>Acción de Aprobación</Badge>
                                <CardTitle className="text-lg">{action.description}</CardTitle>
                            </div>
                             <Badge variant={action.priority === 'alta' ? 'destructive' : 'secondary'} className="capitalize">{action.priority}</Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0 flex justify-between items-center">
                        <div className="text-sm">
                            <span>Responsable: <span className="font-semibold">{action.owner}</span></span>
                        </div>
                        <div className="flex gap-2">
                             <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="secondary" size="sm"><Info className="mr-2 h-4 w-4"/>Ver Detalles</Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>{action.executiveBrief?.titulo_slide}</AlertDialogTitle>
                                        <AlertDialogDescription>Contexto estratégico proporcionado por el Agente Autónomo para la toma de decisión.</AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <div className="space-y-4 my-4">
                                        <div>
                                            <h4 className="font-semibold">Análisis y Puntos Clave</h4>
                                            <ul className="list-disc pl-5 text-sm text-muted-foreground">
                                                {action.executiveBrief?.bullet_points_analisis.map((point, i) => <li key={i}>{point}</li>)}
                                            </ul>
                                        </div>
                                         <div>
                                            <h4 className="font-semibold">KPI Impactado</h4>
                                            <p className="text-sm text-muted-foreground">{action.executiveBrief?.kpi_impactado}</p>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold">Recomendación del Agente</h4>
                                            <p className="text-sm text-muted-foreground">{action.executiveBrief?.recomendacion_accionable}</p>
                                        </div>
                                         <div className="p-3 bg-amber-500/10 rounded-lg">
                                            <h4 className="font-semibold text-amber-700">Nota de Gobernanza</h4>
                                            <p className="text-sm text-amber-600">{action.executiveBrief?.nota_gobernanza_aprendizaje}</p>
                                        </div>
                                    </div>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cerrar</AlertDialogCancel>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                            <Button size="sm" variant="outline" className="text-red-500 hover:text-red-600 border-red-500/50 hover:border-red-500" onClick={() => handleStatusChange(action.id, 'Rechazado')}>Rechazar</Button>
                            <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleStatusChange(action.id, 'Aprobado')}>Aprobar</Button>
                        </div>
                    </CardContent>
                </div>
            </div>
        </Card>
    );
  }

  const hasActions = missions.length > 0 || approvalActions.length > 0;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <CheckSquare className="h-10 w-10 text-primary" />
            <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
                Action Center
            </h1>
            <p className="text-muted-foreground">
                Gestiona misiones estratégicas y aprueba acciones críticas recomendadas por la IA.
            </p>
            </div>
        </div>
        {hasActions && (
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Limpiar Centro de Acción
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Limpiar el Centro de Acción?</AlertDialogTitle>
                        <AlertDialogDescription>
                           Esto eliminará todas las misiones y aprobaciones pendientes. Podrás volver a generarlas desde el reporte de madurez.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleClearPlan}>Sí, limpiar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        )}
      </div>

      <div className="space-y-8">
        {approvalActions.length > 0 && (
            <div className="space-y-4">
                <div>
                    <h3 className="text-2xl font-semibold flex items-center gap-2"><ShieldAlert className="text-destructive" /> Aprobaciones Críticas Pendientes</h3>
                    <p className="text-muted-foreground">Acciones escaladas por el Agente Autónomo que requieren tu intervención.</p>
                </div>
                {approvalActions.map(action => renderApprovalCard(action))}
            </div>
        )}

        {missions.length > 0 && (
             <div className="space-y-4">
                <div>
                    <h3 className="text-2xl font-semibold flex items-center gap-2"><GitMerge className="text-primary" /> Plan de Acción Maestro (Misiones y Decisiones)</h3>
                    <p className="text-muted-foreground">Iniciativas estratégicas y registro de decisiones humanas sobre las propuestas de la IA.</p>
                </div>
                {missions.map(action => renderMissionCard(action))}
            </div>
        )}
        
        {!hasActions && (
            <Card>
                <CardContent className="h-48 text-center flex flex-col justify-center items-center text-muted-foreground">
                    <p>No hay un plan de acción activo.</p>
                    <p className="text-sm">Genera un Plan de Acción Maestro desde un reporte de madurez para ver las misiones aquí.</p>
                </CardContent>
            </Card>
        )}
      </div>

    </div>
  );
}
