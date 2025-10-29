
'use client';

import { useState, useEffect } from 'react';
import { ExecHero } from "@/components/dashboard/exec-hero";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { Watchlist } from "@/components/dashboard/watchlist";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Flame, Gem, ShieldCheck, Wallet, Loader2 } from "lucide-react";
import type { GenerateMaturityReportOutput, ActionPlanItem } from '@/lib/types/questionnaire';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const initialKpiData = [
  {
    title: "Cash Runway",
    value: "N/A",
    trend: "up",
    trendValue: "No data",
    icon: Wallet,
    confidence: "N/A",
    source: "Finanzas",
  },
  {
    title: "Burn Rate",
    value: "N/A",
    trend: "up",
    trendValue: "No data",
    icon: Flame,
    confidence: "N/A",
    source: "Finanzas",
  },
  {
    title: "Maturity Score",
    value: "N/A",
    trend: "up",
    trendValue: "No data",
    icon: ShieldCheck,
    confidence: "N/A",
    source: "Reporte",
  },
  {
    title: "LTV:CAC Ratio",
    value: "N/A",
    trend: "up",
    trendValue: "No data",
    icon: Gem,
    confidence: "N/A",
    source: "Marketing",
  },
];

export default function DashboardPage() {
  const [organizationName, setOrganizationName] = useState("Loading...");
  const [executiveSummary, setExecutiveSummary] = useState("Cargando los últimos hallazgos de los agentes...");
  const [kpiData, setKpiData] = useState(initialKpiData);
  const [actionItems, setActionItems] = useState<ActionPlanItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // This code runs on the client side
    // Clear session storage for a fresh start
    sessionStorage.removeItem('organizationContext');
    sessionStorage.removeItem('maturityReports');
    sessionStorage.removeItem('activeActionPlan');
    sessionStorage.removeItem('preDiagnosisReport');

    const orgContextStr = sessionStorage.getItem('organizationContext');
    if (orgContextStr) {
      const orgContext = JSON.parse(orgContextStr);
      setOrganizationName(orgContext.organizationName || "Your Organization");
    } else {
      setOrganizationName("Your Organization");
    }

    const reportsStr = sessionStorage.getItem('maturityReports');
    if (reportsStr) {
      try {
        const reports: GenerateMaturityReportOutput[] = JSON.parse(reportsStr);
        if (reports.length > 0) {
          // Get the latest report
          const latestReport = reports[reports.length - 1].report;
          
          setExecutiveSummary(latestReport.resumenEjecutivo.impactoEstrategico || "No executive summary available.");
          
          const newKpiData = [...initialKpiData];
          const maturityKpi = newKpiData.find(kpi => kpi.title === "Maturity Score");
          if (maturityKpi) {
            maturityKpi.value = latestReport.nivelMadurezGeneral.clasificacion;
            maturityKpi.confidence = "Alta";
            maturityKpi.source = latestReport.portada.version;
            maturityKpi.trendValue = "Nuevo Reporte";
          }
          setKpiData(newKpiData);
          setActionItems(latestReport.planAccionPriorizado || []);
        } else {
           setExecutiveSummary("No hay reportes generados. Comienza creando uno en el Centro de Diagnóstico para ver tus alertas y KPIs.");
        }
      } catch (e) {
        console.error("Failed to parse reports from sessionStorage", e);
        setExecutiveSummary("Error al cargar los datos del reporte.");
      }
    } else {
        setExecutiveSummary("Bienvenido. Comienza generando tu primer reporte en el Centro de Diagnóstico.");
    }
    
    setIsLoading(false);
  }, []);

  if(isLoading) {
    return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>
  }

  return (
    <div className="flex flex-col gap-6">
      <ExecHero
        organizationName={organizationName}
        executiveSummary={executiveSummary}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpiData.map((kpi) => (
          <KpiCard key={kpi.title} {...kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
            <Watchlist actionItems={actionItems} />
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Comienza tu Diagnóstico</CardTitle>
                <CardDescription>Genera un nuevo reporte para obtener una visión actualizada de tu organización.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center h-[300px] text-muted-foreground bg-muted/50 rounded-b-lg">
                <Button size="lg" asChild>
                    <Link href="/questionnaire">Iniciar Nuevo Diagnóstico</Link>
                </Button>
            </CardContent>
        </Card>
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <Card>
            <CardHeader>
                <CardTitle>Action Center</CardTitle>
                <CardDescription>Tus misiones estratégicas y decisiones pendientes.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center h-[200px] text-muted-foreground bg-muted/50 rounded-b-lg">
                <Button asChild>
                  <Link href="/dashboard/action-center">Ir al Action Center</Link>
                </Button>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Teatro de Decisiones</CardTitle>
                <CardDescription>Simula el impacto de tus decisiones estratégicas antes de implementarlas.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center h-[200px] text-muted-foreground bg-muted/50 rounded-b-lg">
                 <Button asChild>
                  <Link href="/dashboard/agents/decision-theater">Abrir Teatro de Decisiones</Link>
                </Button>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
