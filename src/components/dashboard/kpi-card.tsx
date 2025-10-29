
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string;
  trend: "up" | "down";
  trendValue: string;
  icon: LucideIcon;
  confidence: "Alta" | "Media" | "Baja";
  source: string;
}

const trendColorMap = {
  up: "text-green-500",
  down: "text-red-500",
};

const confidenceVariantMap: { [key: string]: "default" | "secondary" | "destructive" } = {
  Alta: "default",
  Media: "secondary",
  Baja: "destructive",
};

/**
 * Componente KpiCard para el Snapshot de KPIs
 * Muestra una métrica clave con su tendencia, nivel de confianza y fuente.
 * Es modular y reutilizable.
 */
export function KpiCard({ title, value, trend, trendValue, icon: Icon, confidence, source }: KpiCardProps) {
  const TrendIcon = trend === "up" ? TrendingUp : TrendingDown;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="pb-2">
        <div className="text-3xl font-bold">{value}</div>
        <p className={`text-xs ${trendColorMap[trend]} flex items-center`}>
          <TrendIcon className="h-3 w-3 mr-1" />
          {trendValue}
        </p>
      </CardContent>
      <CardFooter className="flex justify-between items-center text-xs text-muted-foreground">
        <Badge variant={confidenceVariantMap[confidence]}>{confidence}</Badge>
        <span>Fuente: {source}</span>
      </CardFooter>
    </Card>
  );
}
