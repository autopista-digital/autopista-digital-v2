
'use client';

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, Download, Eye, Loader2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { GenerateMaturityReportOutput } from "@/lib/types/questionnaire";
import { generateMarkdownReport } from "@/actions/generate-maturity-report";
import { useToast } from "@/hooks/use-toast";


type ReportSummary = {
  id: string;
  date: string;
  maturityLevel: string;
};

export default function ReportHistoryPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [reports, setReports] = useState<ReportSummary[]>([]);
    const [downloadingId, setDownloadingId] = useState<string | null>(null);

    useEffect(() => {
      const storedReportsString = sessionStorage.getItem('maturityReports');
      if (!storedReportsString) return;

      try {
        const storedReports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
        
        const reportSummaries = storedReports.map(fullReport => {
            const report = fullReport.report;
            return {
                id: report.portada.version,
                date: report.portada.reportDate,
                maturityLevel: report.nivelMadurezGeneral.clasificacion,
            };
        });
        
        // Robust sorting that handles invalid dates gracefully
        reportSummaries.sort((a, b) => {
          const dateA = new Date(a.date.split('/').reverse().join('-')).getTime();
          const dateB = new Date(b.date.split('/').reverse().join('-')).getTime();
          
          if (isNaN(dateA) && isNaN(dateB)) return 0;
          if (isNaN(dateA)) return 1; // Put invalid dates at the end
          if (isNaN(dateB)) return -1;

          return dateB - dateA;
        });
        
        setReports(reportSummaries);
      } catch (e) {
        console.error("Failed to parse or sort maturity reports:", e);
        toast({
          title: "Error al cargar reportes",
          description: "No se pudieron cargar los reportes guardados. Es posible que el formato sea incorrecto.",
          variant: "destructive"
        })
      }
    }, [toast]);

    const handleDownloadReport = async (reportId: string) => {
        setDownloadingId(reportId);
        toast({
            title: "Generando reporte para descarga...",
            description: "El agente está preparando tu archivo PDF.",
        });

        try {
            const storedReportsString = sessionStorage.getItem('maturityReports');
            const storedReports: GenerateMaturityReportOutput[] = storedReportsString ? JSON.parse(storedReportsString) : [];
            const fullReport = storedReports.find(r => r.report.portada.version === reportId);
            
            if (!fullReport) {
                throw new Error("Report not found");
            }
            
            const markdownContent = await generateMarkdownReport(fullReport);

            const blob = new Blob([markdownContent], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `reporte-${reportId}.pdf`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            toast({
                title: "Reporte Descargado",
                description: `El archivo reporte-${reportId}.pdf se ha guardado.`,
            });

        } catch (error) {
            console.error("Error downloading report:", error);
            toast({
                title: "Error en la Descarga",
                description: "No se pudo generar el archivo del reporte.",
                variant: "destructive",
            });
        } finally {
            setDownloadingId(null);
        }
    };
    
    const handleViewReport = (reportId: string) => {
        const userPlan = sessionStorage.getItem('userPlan');
        if (!userPlan) {
            router.push('/pricing');
        } else {
            router.push(`/dashboard/report/${reportId}`);
        }
    }

    return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
          <BarChart3 className="h-10 w-10 text-primary" />
          <div>
          <h1 className="text-4xl font-bold font-headline tracking-tight">
              Report History
          </h1>
          <p className="text-muted-foreground">
              Review all the maturity reports generated for your organization.
          </p>
          </div>
      </div>

       <Card>
            <CardHeader>
                <CardTitle>Generated Reports</CardTitle>
                <CardDescription>Each report is a snapshot of your organization's maturity at a specific point in time.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID de Reporte</TableHead>
                            <TableHead>Fecha de Generación</TableHead>
                            <TableHead>Nivel de Madurez</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {reports.length > 0 ? (
                            reports.map((report) => (
                            <TableRow key={report.id}>
                                <TableCell className="font-mono">{report.id}</TableCell>
                                <TableCell>{report.date}</TableCell>
                                <TableCell>
                                    <Badge variant="outline">{report.maturityLevel}</Badge>
                                </TableCell>
                                <TableCell className="text-right space-x-2">
                                    <Button variant="outline" size="sm" onClick={() => handleViewReport(report.id)}>
                                        <Eye className="mr-2 h-4 w-4" />
                                        Visualizar
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => handleDownloadReport(report.id)} disabled={downloadingId === report.id}>
                                        {downloadingId === report.id ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : (
                                            <Download className="mr-2 h-4 w-4" />
                                        )}
                                        Descargar
                                    </Button>
                                </TableCell>
                            </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center text-muted-foreground h-24">
                                    No se han generado reportes todavía.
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
