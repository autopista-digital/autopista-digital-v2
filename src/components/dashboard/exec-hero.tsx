
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { PlayCircle, AlertCircle, UserCheck, ArrowRight } from "lucide-react";

interface ExecHeroProps {
  organizationName: string;
  executiveSummary: string;
}

/**
 * Componente ExecHero (Encabezado Ejecutivo)
 * Muestra el título dinámico, un resumen del estado actual y acciones rápidas.
 * Sigue el principio de "Action-first".
 */
export function ExecHero({ organizationName, executiveSummary }: ExecHeroProps) {
  return (
    <div className="p-6 rounded-lg bg-card border shadow-sm">
      <h1 className="text-3xl font-bold font-headline tracking-tight text-foreground">
        Dashboard for {organizationName}
      </h1>
      <p className="mt-2 text-lg text-amber-600 dark:text-amber-500 font-semibold flex items-center gap-2">
        <AlertCircle className="h-5 w-5" />
        <span>{executiveSummary}</span>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/dashboard/agents/decision-theater">
            <PlayCircle />
            Run Quick Simulation
          </Link>
        </Button>
        <Button variant="secondary" asChild>
          <Link href="/dashboard/action-center">
            <ArrowRight />
            Next Recommended Action
          </Link>
        </Button>
        <Button variant="outline" asChild>
           <Link href="/dashboard/team">
            <UserCheck />
            Request Human Review
          </Link>
        </Button>
      </div>
    </div>
  );
}
