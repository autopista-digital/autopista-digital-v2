
'use client';

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Bell, AlertCircle, Bot, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "./ui/badge";

// Mock data, in a real app this would come from a state management or context
const initialNotifications = [
    {
        id: '1',
        icon: <AlertCircle className="text-destructive" />,
        title: 'Acción de Aprobación Requerida',
        description: 'El Agente Autónomo ha escalado una acción que requiere tu revisión en el Action Center.',
        link: '/dashboard/action-center',
        read: false,
    },
    {
        id: '2',
        icon: <Bot className="text-primary" />,
        title: 'Análisis de Finanzas Completo',
        description: 'El Agente de Finanzas ha finalizado su análisis. Revisa el anexo en el reporte.',
        link: '/report',
        read: false,
    },
    {
        id: '3',
        icon: <CheckCircle2 className="text-green-500" />,
        title: 'Misión Completada',
        description: 'La misión "Implementar aprobación automática para pedidos < $500" ha sido completada.',
        link: '/dashboard/action-center',
        read: true,
    }
];

export function Notifications() {
    const [notifications, setNotifications] = useState(initialNotifications);
    const unreadCount = notifications.filter(n => !n.read).length;

    const handleMarkAllAsRead = () => {
        setNotifications(
            notifications.map(n => ({ ...n, read: true }))
        );
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative rounded-full">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-destructive ring-2 ring-background" />
                    )}
                    <span className="sr-only">Toggle notifications</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80" align="end">
                <DropdownMenuLabel>
                    <div className="flex justify-between items-center">
                        <span>Notificaciones</span>
                        {unreadCount > 0 && <Badge>{unreadCount} Nuevas</Badge>}
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="max-h-96 overflow-y-auto">
                    {notifications.map((notification) => (
                        <DropdownMenuItem key={notification.id} asChild className={`cursor-pointer ${!notification.read ? 'font-semibold' : ''}`}>
                            <Link href={notification.link}>
                                <div className="flex items-start gap-3 py-2">
                                    <div className="mt-1">{notification.icon}</div>
                                    <div>
                                        <p className="text-sm leading-tight">{notification.title}</p>
                                        <p className={`text-xs text-muted-foreground ${!notification.read ? 'font-normal' : ''}`}>{notification.description}</p>
                                    </div>
                                </div>
                            </Link>
                        </DropdownMenuItem>
                    ))}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                    className="justify-center text-sm text-muted-foreground cursor-pointer"
                    onClick={handleMarkAllAsRead}
                    disabled={unreadCount === 0}
                >
                    Marcar todas como leídas
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
