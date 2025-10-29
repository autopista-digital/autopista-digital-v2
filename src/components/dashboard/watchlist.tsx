
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ArrowRight } from "lucide-react";
import type { ActionPlanItem } from "@/lib/types/questionnaire";
import Link from "next/link";

const severityVariantMap: { [key: string]: "destructive" | "secondary" | "default" } = {
  Crítica: "destructive",
  Alta: "secondary",
  Media: "default",
  Baja: "outline",
};

const getSeverityFromViabilityAndROI = (viability: string, roi: string): "Crítica" | "Alta" | "Media" | "Baja" => {
    const viaLower = viability.toLowerCase();
    const roiLower = roi.toLowerCase();

    if (viaLower === 'alta' && roiLower === 'alto') return 'Crítica';
    if (viaLower === 'alta' || roiLower === 'alto') return 'Alta';
    if (viaLower === 'media' || roiLower === 'media') return 'Media';
    return 'Baja';
};

/**
 * Componente Watchlist para mostrar alertas y señales críticas
 * Lista dinámica de problemas que requieren atención inmediata.
 */
export function Watchlist({ actionItems }: { actionItems: ActionPlanItem[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500"/>
            Watchlist — Plan de Acción Priorizado
        </CardTitle>
        <CardDescription>
          Acciones prioritarias identificadas por los agentes para abordar la causa raíz de los problemas.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Prioridad</TableHead>
              <TableHead>Acción Recomendada</TableHead>
              <TableHead>Impacto Esperado</TableHead>
              <TableHead className="text-right">Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {actionItems.length > 0 ? (
              actionItems.slice(0, 3).map((item, index) => {
                const severity = getSeverityFromViabilityAndROI(item.viabilidad, item.roiEstimado);
                return (
                  <TableRow key={index}>
                    <TableCell>
                      <Badge variant={severityVariantMap[severity]}>
                        {severity}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{item.accion}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">{item.impactoEsperado}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href="/dashboard/action-center">
                          Ver en Action Center
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                        No hay acciones recomendadas en el último reporte. Genere un diagnóstico para empezar.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
