
'use client';

import { Suspense, useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Briefcase, Building, Users, AlertTriangle, Activity, MoreHorizontal, Edit, ToggleRight, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { userRole } from "@/components/user-nav";
import { useRouter } from "next/navigation";
import type { GenerateMaturityReportOutput, Anexo } from "@/lib/types/questionnaire";
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Dynamically import chart components to ensure they are client-side only
const PieChart = dynamic(() => import('recharts').then(mod => mod.PieChart), { ssr: false, loading: () => <Skeleton className="h-[250px] w-[250px] rounded-full" /> });
const Pie = dynamic(() => import('recharts').then(mod => mod.Pie), { ssr: false });
const BarChart = dynamic(() => import('recharts').then(mod => mod.BarChart), { ssr: false, loading: () => <Skeleton className="h-[300px] w-full" /> });
const Bar = dynamic(() => import('recharts').then(mod => mod.Bar), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(mod => mod.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(mod => mod.YAxis), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(mod => mod.Tooltip), { ssr: false });


const businessKpis = [
    { title: "Organizaciones Activas", value: "120" },
    { title: "Total de Usuarios", value: "850" },
    { title: "Nuevos Registros (30d)", value: "15" },
    { title: "Reportes Generados (30d)", value: "48" },
];

const planDistributionData = [
  { name: 'Básico', value: 60, fill: 'var(--color-basic)' },
  { name: 'Profesional', value: 45, fill: 'var(--color-pro)' },
  { name: 'Enterprise', value: 15, fill: 'var(--color-ent)' },
];

const chartConfig = {
  value: { label: "Value" },
  count: { label: "Ejecuciones" },
  basic: { label: "Básico", color: "hsl(var(--chart-1))" },
  pro: { label: "Profesional", color: "hsl(var(--chart-2))" },
  ent: { label: "Enterprise", color: "hsl(var(--chart-3))" },
}

const initialOrganizationsData = [
    { name: "Innovate Inc.", plan: "Profesional", users: 15, registered: "2024-05-20", status: "Activo" },
    { name: "Tech Solutions", plan: "Enterprise", users: 52, registered: "2024-03-10", status: "Activo" },
    { name: "Startup X", plan: "Básico", users: 5, registered: "2024-07-01", status: "Activo" },
    { name: "Global Corp", plan: "Enterprise", users: 250, registered: "2023-11-15", status: "Activo" },
    { name: "HealthFirst ONG", plan: "Profesional", users: 25, registered: "2024-06-12", status: "Activo" },
    { name: "Old Company", plan: "Básico", users: 8, registered: "2023-09-01", status: "Inactivo" },
];

type Org = typeof initialOrganizationsData[0];

interface AgentRunLog {
    timestamp: string;
    agentName: string;
    reportId: string;
    summary: string;
}

function AdminPageComponent() {
  const router = useRouter();
  const { toast } = useToast();
  const [agentLogs, setAgentLogs] = useState<AgentRunLog[]>([]);
  const [organizations, setOrganizations] = useState<Org[]>(initialOrganizationsData);
  const [isEditPlanOpen, setIsEditPlanOpen] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Org | null>(null);
  const [newPlan, setNewPlan] = useState<string>('');

  useEffect(() => {
    if (userRole !== 'admin') {
      router.replace('/dashboard');
      return;
    }
    
    const storedReportsString = sessionStorage.getItem('maturityReports');
    if (storedReportsString) {
        try {
            const reports: GenerateMaturityReportOutput[] = JSON.parse(storedReportsString);
            const logs: AgentRunLog[] = [];
            reports.forEach(report => {
                (report.report.anexos || []).forEach(anexo => {
                    const agentName = ('area_principal' in anexo && anexo.area_principal) || 
                                      ('analyzedArea' in anexo && anexo.analyzedArea) || 
                                      ('origen' in anexo && anexo.origen) || 
                                      'Agente Desconocido';
                    
                    if (agentName === 'Agente Desconocido') return;

                    const summary = ('resumen_ejecutivo' in anexo && typeof anexo.resumen_ejecutivo === 'string' && anexo.resumen_ejecutivo) ||
                                    ('executiveSummary' in anexo && typeof anexo.executiveSummary === 'string' && anexo.executiveSummary) ||
                                    ('resumen' in anexo && typeof anexo.resumen === 'string' && anexo.resumen) ||
                                    'Análisis completado sin resumen.';
                    const timestamp = ('trazabilidad' in anexo && typeof anexo.trazabilidad === 'object' && anexo.trazabilidad.timestamp_iso) || new Date().toISOString();

                    logs.push({
                        timestamp: timestamp,
                        agentName: agentName,
                        reportId: report.report.portada.version,
                        summary: summary.substring(0, 100) + '...'
                    });
                });
            });
            logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
            setAgentLogs(logs);
        } catch (error) {
            console.error("Failed to parse agent logs from reports", error);
        }
    }
  }, [router]);

  const agentUsageData = useMemo(() => {
    const counts: { [key: string]: number } = {};
    agentLogs.forEach(log => {
        counts[log.agentName] = (counts[log.agentName] || 0) + 1;
    });
    return Object.entries(counts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);
  }, [agentLogs]);

  const handleOpenEditPlan = (org: Org) => {
    setSelectedOrg(org);
    setNewPlan(org.plan);
    setIsEditPlanOpen(true);
  };
  
  const handleUpdatePlan = () => {
    if (!selectedOrg) return;
    setOrganizations(orgs => orgs.map(o => o.name === selectedOrg.name ? { ...o, plan: newPlan } : o));
    toast({ title: "Plan actualizado", description: `El plan de ${selectedOrg.name} ahora es ${newPlan}.` });
    setIsEditPlanOpen(false);
  };
  
  const handleToggleStatus = (orgName: string) => {
    setOrganizations(orgs => orgs.map(o => {
        if (o.name === orgName) {
            const newStatus = o.status === "Activo" ? "Inactivo" : "Activo";
            toast({ title: "Estado actualizado", description: `${orgName} ahora está ${newStatus}.` });
            return { ...o, status: newStatus };
        }
        return o;
    }));
  };

  const handleRemoveOrg = (orgName: string) => {
    setOrganizations(orgs => orgs.filter(o => o.name !== orgName));
    toast({ title: "Organización eliminada", description: `${orgName} ha sido eliminada.`, variant: "destructive" });
  };


  if (userRole !== 'admin') {
    return (
        <div className="flex h-full min-h-[50vh] flex-col items-center justify-center gap-4">
            <AlertTriangle className="h-16 w-16 text-destructive" />
            <h1 className="text-2xl font-bold">Acceso Denegado</h1>
            <p className="text-muted-foreground">No tienes permisos para acceder a esta sección.</p>
            <Button onClick={() => router.replace('/dashboard')}>Volver al Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
        <div className="flex items-center gap-4">
            <Briefcase className="h-10 w-10 text-primary" />
            <div>
                <h1 className="text-4xl font-bold font-headline tracking-tight">
                    Admin Panel
                </h1>
                <p className="text-muted-foreground">
                    Business monitoring and platform management dashboard.
                </p>
            </div>
        </div>

        <Tabs defaultValue="dashboard">
            <TabsList>
                <TabsTrigger value="dashboard">Dashboard de Negocio</TabsTrigger>
                <TabsTrigger value="organizations">Gestión de Organizaciones</TabsTrigger>
                <TabsTrigger value="audit">Trazabilidad de Agentes</TabsTrigger>
            </TabsList>
            <TabsContent value="dashboard" className="mt-6 space-y-6">
                 <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {businessKpis.map(kpi => (
                        <Card key={kpi.title}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
                                {kpi.title.includes('Organiza') ? <Building className="h-4 w-4 text-muted-foreground" /> : <Users className="h-4 w-4 text-muted-foreground" />}
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpi.value}</div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
                 <Card>
                    <CardHeader>
                        <CardTitle>Distribución de Planes</CardTitle>
                        <CardDescription>Distribución de las organizaciones por plan de suscripción.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <ChartContainer config={chartConfig} className="mx-auto aspect-square h-[250px]">
                            <PieChart>
                                <ChartTooltip content={<ChartTooltipContent nameKey="value" hideLabel />} />
                                <Pie data={planDistributionData} dataKey="value" nameKey="name" />
                            </PieChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="organizations" className="mt-6">
                 <Card>
                    <CardHeader>
                        <CardTitle>Organizaciones Registradas</CardTitle>
                        <CardDescription>Lista de todas las organizaciones en la plataforma.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nombre</TableHead>
                                    <TableHead>Plan</TableHead>
                                    <TableHead>Usuarios</TableHead>
                                    <TableHead>Fecha Registro</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {organizations.map(org => (
                                    <TableRow key={org.name}>
                                        <TableCell className="font-semibold">{org.name}</TableCell>
                                        <TableCell>
                                            <Badge variant={org.plan === 'Enterprise' ? 'default' : org.plan === 'Profesional' ? 'secondary' : 'outline'}>
                                                {org.plan}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{org.users}</TableCell>
                                        <TableCell>{org.registered}</TableCell>
                                        <TableCell>
                                            <Badge variant={org.status === 'Activo' ? 'default' : 'destructive'} className={org.status === 'Activo' ? 'bg-green-600' : ''}>
                                                {org.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                              <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                  <span className="sr-only">Abrir menú</span>
                                                  <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                              </DropdownMenuTrigger>
                                              <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => handleOpenEditPlan(org)}>
                                                  <Edit className="mr-2 h-4 w-4"/> Editar Plan
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleToggleStatus(org.name)}>
                                                  <ToggleRight className="mr-2 h-4 w-4"/> Cambiar Estado
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive">
                                                           <Trash2 className="mr-2 h-4 w-4"/> Eliminar
                                                        </DropdownMenuItem>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                                                            <AlertDialogDescription>Esta acción no se puede deshacer. Se eliminará permanentemente la organización {org.name}.</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleRemoveOrg(org.name)}>Sí, eliminar</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                              </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="audit" className="mt-6 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Activity />Uso de Agentes</CardTitle>
                        <CardDescription>Visualización de las ejecuciones de los agentes en toda la plataforma.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {agentUsageData.length > 0 ? (
                             <ChartContainer config={chartConfig} className="h-[300px] w-full">
                                <BarChart data={agentUsageData} layout="vertical" margin={{left: 100}}>
                                    <XAxis type="number" dataKey="count" />
                                    <YAxis type="category" dataKey="name" width={150} tick={{fontSize: 12}} />
                                    <Tooltip cursor={{fill: 'hsl(var(--muted))'}} content={<ChartTooltipContent hideLabel />}/>
                                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={4} />
                                </BarChart>
                            </ChartContainer>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-muted-foreground">No hay datos de uso de agentes para mostrar.</div>
                        )}
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Registro de Actividad de Agentes</CardTitle>
                        <CardDescription>Un registro detallado de todas las ejecuciones de los agentes.</CardDescription>
                    </CardHeader>
                    <CardContent>
                       <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Timestamp</TableHead>
                                    <TableHead>Agente</TableHead>
                                    <TableHead>ID de Reporte Asociado</TableHead>
                                    <TableHead>Resumen del Resultado</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {agentLogs.length > 0 ? agentLogs.map((log, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="text-xs font-mono">{new Date(log.timestamp).toLocaleString()}</TableCell>
                                        <TableCell><Badge variant="secondary">{log.agentName}</Badge></TableCell>
                                        <TableCell className="font-mono text-xs">{log.reportId}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{log.summary}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center">
                                            No se han ejecutado agentes todavía.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
        
        <Dialog open={isEditPlanOpen} onOpenChange={setIsEditPlanOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Editar Plan de {selectedOrg?.name}</DialogTitle>
                    <DialogDescription>Selecciona el nuevo plan para esta organización.</DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <Label htmlFor="plan-select">Plan</Label>
                    <Select value={newPlan} onValueChange={setNewPlan}>
                        <SelectTrigger id="plan-select">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Básico">Básico</SelectItem>
                            <SelectItem value="Profesional">Profesional</SelectItem>
                            <SelectItem value="Enterprise">Enterprise</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsEditPlanOpen(false)}>Cancelar</Button>
                    <Button onClick={handleUpdatePlan}>Guardar Cambios</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  )
}

export default function AdminPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <AdminPageComponent />
        </Suspense>
    )
}
