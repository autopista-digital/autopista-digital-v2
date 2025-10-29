
'use client';

import Link from "next/link";
import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Building2,
  ClipboardList,
  HelpCircle,
  BarChart3,
  Users,
  Drama,
  CheckSquare,
  Users2,
  Settings,
  LifeBuoy,
  FileText,
  Bot,
  LineChart,
  FlaskConical,
  BrainCircuit,
  Briefcase,
  Telescope,
  HeartHandshake,
  ShieldCheck,
  Target,
  Scale,
  Landmark,
  Megaphone,
  Lock,
} from "lucide-react";

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
} from "@/components/ui/sidebar";
import Logo from "@/components/logo";
import DashboardHeader from "./header";
import { Separator } from "@/components/ui/separator";
import { userRole } from "@/components/user-nav";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const menuItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/questionnaire", icon: ClipboardList, label: "Questionnaire" },
  { href: "/dashboard/report", icon: BarChart3, label: "Maturity Report" },
  { href: "/dashboard/action-center", icon: CheckSquare, label: "Action Center" },
];

const agentMenuItems = [
    { label: "Fase 1: Diagnóstico", agents: [
        { href: "/dashboard/agents/market-intelligence", icon: Telescope, label: "Inteligencia de Mercado", plan: "Analista" },
        { href: "/dashboard/agents/benchmarking", icon: Scale, label: "Benchmarking", plan: "Analista" },
        { href: "/dashboard/agents/finance", icon: Landmark, label: "Agente de Finanzas", plan: "Analista" },
        { href: "/dashboard/agents/culture", icon: HeartHandshake, label: "Agente de Cultura", plan: "Analista" },
        { href: "/dashboard/agents/processes-and-compliance", icon: ShieldCheck, label: "Procesos y Cumplimiento", plan: "Analista" },
    ]},
    { label: "Fase 2: Estrategia", agents: [
        { href: "/dashboard/agents/strategy-and-okrs", icon: Target, label: "Estrategia y OKRs", plan: "Estratega" },
        { href: "/dashboard/agents/marketing", icon: Megaphone, label: "Marketing & Growth", plan: "Estratega" },
    ]},
    { label: "Fase 3: Simulación", agents: [
        { href: "/dashboard/agents/predictive-analysis", icon: LineChart, label: "Análisis Predictivo", plan: "Orquestador" },
        { href: "/dashboard/agents/causal-lab", icon: FlaskConical, label: "Laboratorio Causal", plan: "Orquestador" },
        { href: "/dashboard/agents/decision-theater", icon: Drama, label: "Teatro de Decisiones", plan: "Orquestador" },
    ]},
    { label: "Fase 4: Ejecución", agents: [
        { href: "/dashboard/agents/autonomous-agent", icon: Bot, label: "Agente Autónomo", plan: "Orquestador" },
        { href: "/dashboard/agents/ai-governance", icon: BrainCircuit, label: "Gobernanza IA", plan: "Orquestador" },
    ]},
];

const planLevels: { [key: string]: number } = {
    'Free': 0,
    'Analista': 1,
    'Estratega': 2,
    'Orquestador': 3,
};


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [currentPlan, setCurrentPlan] = useState('Analista');
  
  useEffect(() => {
    // This effect runs on the client side
    const storedPlan = sessionStorage.getItem('userPlan') || 'Analista';
    setCurrentPlan(storedPlan);
    if (!sessionStorage.getItem('userPlan')) {
        sessionStorage.setItem('userPlan', 'Analista');
    }
  }, []);

  const isAllowed = (requiredPlan: string) => {
    const userLevel = planLevels[currentPlan];
    const requiredLevel = planLevels[requiredPlan];
    return userLevel >= requiredLevel;
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="p-2 flex justify-center group-data-[collapsible=icon]:hidden">
             <Logo />
          </div>
          <div className="p-2 hidden justify-center group-data-[collapsible=icon]:flex">
             <Logo isIcon />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton asChild tooltip={item.label}>
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
          
          <Separator className="my-2"/>

          {agentMenuItems.map(group => (
              <div key={group.label}>
                <div className="px-2 mt-2 mb-2 group-data-[collapsible=icon]:hidden">
                    <span className="text-xs font-semibold text-muted-foreground uppercase">{group.label}</span>
                </div>
                <SidebarMenu>
                    {group.agents.map(item => (
                        <SidebarMenuItem key={item.href}>
                           <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <SidebarMenuButton asChild tooltip={item.label} disabled={!isAllowed(item.plan)}>
                                            <Link href={isAllowed(item.plan) ? item.href : '#'}>
                                                {isAllowed(item.plan) ? <item.icon /> : <Lock className="text-muted-foreground" />}
                                                <span className={!isAllowed(item.plan) ? 'text-muted-foreground' : ''}>{item.label}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </TooltipTrigger>
                                    {!isAllowed(item.plan) && (
                                        <TooltipContent side="right">
                                            <p>Requiere plan {item.plan} o superior.</p>
                                        </TooltipContent>
                                    )}
                                </Tooltip>
                            </TooltipProvider>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
              </div>
          ))}

        </SidebarContent>
        <SidebarFooter className="flex flex-col gap-1">
          <Separator className="my-1"/>
          {userRole === 'admin' && (
            <SidebarMenu>
               <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Admin Panel">
                  <Link href="/dashboard/admin">
                    <Briefcase />
                    <span>Admin Panel</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          )}
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Feedback">
                <a href="https://forms.gle" target="_blank" rel="noopener noreferrer">
                  <LifeBuoy />
                  <span>Feedback</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
               <SidebarMenuButton asChild tooltip="Team">
                <Link href="/dashboard/team">
                  <Users2 />
                  <span>Team</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Settings">
                <Link href="/dashboard/settings">
                  <Settings />
                  <span>Settings</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <DashboardHeader />
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
