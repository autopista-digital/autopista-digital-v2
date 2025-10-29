'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BrainCircuit, ShieldAlert, FileText, Loader2, RefreshCw } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { runAIGovernanceAgent, generateComplianceReport } from '@/actions/ai-governance-agent';
import type { AIGovernanceAgentOutput, AIGovernanceAgentInput } from '@/lib/types/ai-governance-agent';
import { Skeleton } from '@/components/ui/skeleton';
import { GenerateMaturityReportOutput } from '@/lib/types/questionnaire';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export const maxDuration = 120;

const riskMap: { [key: string]: "default" | "secondary" | "destructive" } = {
    baja: 'secondary',
    media: 'default',
    alta: 'destructive'
}

function AIGovernancePageComponent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const [analysisResult, setAnalysisResult] = useState<AIGovernanceAgentOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [reportId, setReportId] = useState<string | null>(null);
  const [source, setSource] = useState<string | null>(null);
  
  const generateAgentInput = useCallback(async (): Promise<AIGovernanceAgentInput> => {
    let flowsReports: string[] = [];
    let complianceRules: string[] = ["GDPR - Art. 30", "ISO 42001 - Transparencia de IA"];

    // ALWAYS load the report context if a reportId is present
    if (reportId) {
        const storedReportsString = sessionStorage.getItem('maturityReports');
        if (storedReportsString) {
            const reports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
            const report = reports.find(r => r.report.portada.version === reportId);
            if (report) {
                // Provide the full report as context, letting the agent extract what it needs
                flowsReports = report.report.anexos?.map(anexo => JSON.stringify(anexo)) ?? [JSON.stringify(report.report.resumenEjecutivo)];
            }
        }
    }

    // If the source is 'policies', load the specific policies to review, but keep the report context.
    if (source === 'policies') {
        const policiesToReview = sessionStorage.getItem('governancePoliciesToReview');
        if (policiesToReview) {
            complianceRules = JSON.parse(policiesToReview);
        }
    } else if (!reportId) {
        // Fallback for generic analysis if no context is passed
         flowsReports = ["Reporte de Finanzas: LTV:CAC en 2.8", "Reporte de Cultura: Riesgo de burnout en Soporte"];
    }

    return {
      flows_reports: flowsReports,
      compliance_rules: complianceRules,
      kpi_riesgo: { "datos_sin_consentimiento": "0", "modelos_sin_auditar": "2" },
      integration_endpoints: ["Salesforce API", "Jira Webhook"]
    };
  }, [reportId, source]);
  
  const runAnalysis = useCallback(async () => {
      setIsLoading(true);
      setAnalysisResult(null);
      try {
          const input = await generateAgentInput();
          const result = await runAIGovernanceAgent(input);
          setAnalysisResult(result);
      } catch (error) {
          console.error("Error running AI Governance analysis", error);
          toast({title: "Error en el Análisis", description: "No se pudo completar el análisis del agente.", variant: "destructive"});
      } finally {
          setIsLoading(false);
      }
  }, [generateAgentInput, toast]);
  
  useEffect(() => {
    const id = searchParams.get('reportId');
    const sourceParam = searchParams.get('source');
    setReportId(id);
    setSource(sourceParam);

    if (id || sourceParam) {
        runAnalysis();
    }
  }, [searchParams, runAnalysis]);
  
  const clearAnalysis = () => {
    setAnalysisResult(null);
  };

  const handleDownload = async (reportName: string) => {
    if (!analysisResult) {
        toast({ title: "Sin datos", description: "Ejecuta un análisis primero.", variant: "destructive" });
        return;
    }
    setIsDownloading(true);
    toast({ title: "Generando Reporte...", description: `El agente está creando tu reporte de ${reportName}.` });
    try {
        const reportContent = await generateComplianceReport({
            reportName,
            resumen: analysisResult.resumen || 'No se proporcionó resumen.',
            alertas_compliance: analysisResult.alertas_compliance,
            validaciones: analysisResult.validaciones,
        });

        // Create a blob and trigger download
        const blob = new Blob([reportContent], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reportName.toLowerCase().replace(/\s/g, '-')}-${Date.now()}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        toast({ title: "Reporte Descargado", description: "Tu reporte ha sido guardado." });
    } catch (error) {
        console.error("Failed to download report", error);
        toast({ title: "Error en la descarga", variant: "destructive" });
    } finally {
        setIsDownloading(false);
    }
  };

  const handleCreateTicket = (alert: NonNullable<AIGovernanceAgentOutput['alertas_compliance']>[0]) => {
      toast({
          title: 'Ticket de Mitigación Creado',
          description: `Se ha creado el ticket #${Math.floor(1000 + Math.random() * 9000)} en Jira para: "${alert.descripcion}". Asignado a: ${alert.responsable_humano}.`,
      });
  };


  const renderContent = () => {
     if (isLoading) {
        return (
            <div className="space-y-6">
                <Card><CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader><CardContent><Skeleton className="h-20 w-full" /></CardContent></Card>
                <Card><CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader><CardContent><Skeleton className="h-40 w-full" /></CardContent></Card>
            </div>
        )
     }
     
     if (!analysisResult) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Ejecutar Análisis de Gobernanza</CardTitle>
            <CardDescription>
              El Agente de Gobernanza supervisa las operaciones de todos los demás agentes para asegurar que se adhieran a las políticas de cumplimiento, ética y seguridad. Ejecuta un análisis para auditar los flujos de trabajo actuales y detectar posibles riesgos.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center text-center text-muted-foreground h-64 border-2 border-dashed rounded-lg">
            <p className="font-semibold">El agente está en espera.</p>
            <p className="text-sm">Ejecuta el análisis para iniciar la auditoría de IA.</p>
          </CardContent>
          <CardFooter>
            <Button onClick={runAnalysis} disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Ejecutar Análisis
            </Button>
          </CardFooter>
        </Card>
      );
    }

    const mainAlert = analysisResult.alertas_compliance?.find(a => a.nivel === 'alta');

    return (
        <>
            <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                    <CardTitle>Resumen del Auditor de IA</CardTitle>
                    <CardDescription>{analysisResult.resumen}</CardDescription>
                </CardHeader>
            </Card>

            {mainAlert && (
                 <Card className="bg-red-500/10 border-red-500">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <ShieldAlert className="h-6 w-6 text-red-600" />
                            <CardTitle className="text-red-800">Alerta de Riesgo Crítico: {mainAlert.id_alerta}</CardTitle>
                        </div>
                        <CardDescription className="text-red-700">
                        {mainAlert.descripcion}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-4">
                            <Button variant="destructive" asChild>
                                <Link href={`/dashboard/agents/autonomous-agent?reportId=${reportId}`}>
                                    Tomar Acción Inmediata
                                </Link>
                            </Button>
                            <Button variant="outline" onClick={() => handleCreateTicket(mainAlert)}>
                                Crear Ticket de Mitigación
                            </Button>
                        </div>
                         <p className="text-sm mt-2">Responsable asignado: <Badge>{mainAlert.responsable_humano}</Badge></p>
                    </CardContent>
                </Card>
            )}

            <Tabs defaultValue="risks">
                <TabsList>
                <TabsTrigger value="risks">Alertas de Cumplimiento</TabsTrigger>
                <TabsTrigger value="validations">Validaciones de Flujos</TabsTrigger>
                <TabsTrigger value="reports">Reportes de Cumplimiento</TabsTrigger>
                </TabsList>
                
                <TabsContent value="risks" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Matriz de Riesgos y Alertas de Cumplimiento</CardTitle>
                            <CardDescription>Evaluación de riesgos legales, éticos y reputacionales de los modelos en producción.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nivel</TableHead>
                                        <TableHead>ID Alerta</TableHead>
                                        <TableHead>Descripción</TableHead>
                                        <TableHead>Acción Recomendada</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(analysisResult.alertas_compliance || []).map(alert => (
                                        <TableRow key={alert.id_alerta}>
                                            <TableCell><Badge variant={riskMap[alert.nivel]}>{alert.nivel}</Badge></TableCell>
                                            <TableCell className="font-mono text-xs">{alert.id_alerta}</TableCell>
                                            <TableCell className="text-muted-foreground">{alert.descripcion}</TableCell>
                                            <TableCell>{alert.acciones_recomendadas.join(', ')}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
                 <TabsContent value="validations" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Validaciones de Agentes y Flujos</CardTitle>
                            <CardDescription>Registro de las auditorías realizadas por el agente de gobernanza sobre otros flujos de la plataforma.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Agente Afectado</TableHead>
                                        <TableHead>Resultado</TableHead>
                                        <TableHead>Comentarios</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(analysisResult.validaciones || []).map(val => (
                                        <TableRow key={val.id_validacion}>
                                            <TableCell>{val.agente_afectado}</TableCell>
                                            <TableCell><Badge variant={val.resultado === 'rechazado' ? 'destructive' : 'secondary'}>{val.resultado}</Badge></TableCell>
                                            <TableCell className="text-muted-foreground text-xs">{val.comentarios}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="reports" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Generador de Reportes de Cumplimiento</CardTitle>
                            <CardDescription>Exporta reportes de conformidad para auditorías internas y externas.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between p-4 border rounded-lg">
                                <div>
                                    <h4 className="font-semibold">Reporte de Cumplimiento GDPR</h4>
                                    <p className="text-sm text-muted-foreground">Generado bajo el contexto actual</p>
                                </div>
                                <Button variant="outline" onClick={() => handleDownload('Reporte GDPR')} disabled={isDownloading}>
                                    {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <FileText className="mr-2 h-4 w-4"/>} 
                                    Descargar
                                </Button>
                            </div>
                            <div className="flex items-center justify-between p-4 border rounded-lg">
                                <div>
                                    <h4 className="font-semibold">Reporte de Controles ISO 42001</h4>
                                    <p className="text-sm text-muted-foreground">Generado bajo el contexto actual</p>
                                </div>
                                <Button variant="outline" onClick={() => handleDownload('Reporte ISO 42001')} disabled={isDownloading}>
                                    {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <FileText className="mr-2 h-4 w-4"/>} 
                                    Descargar
                                </Button>
                            </div>
                            <Button disabled>Generar Nuevo Reporte (Próximamente)</Button>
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
          <BrainCircuit className="h-10 w-10 text-primary" />
          <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
              Gobernanza de IA
            </h1>
            <p className="text-muted-foreground">
              Asegurando operaciones de IA éticas, conformes y seguras en toda la plataforma.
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
        </div>
      </div>
      
      {renderContent()}

    </div>
  );
}

export default function AIGovernancePage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <AIGovernancePageComponent />
        </Suspense>
    )
}
