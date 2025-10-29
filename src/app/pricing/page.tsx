
'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Rocket, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/logo";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";

const plans = [
    {
        name: "Analista",
        price: "$49",
        priceDescription: "/ mes",
        description: "Ideal para equipos y consultores que necesitan diagnósticos continuos y análisis de agentes especialistas.",
        features: {
            "Reportes de Madurez / mes": "5",
            "Análisis de Causa Raíz": true,
            "Agentes de Diagnóstico (Fase 1)": true,
            "Agentes de Estrategia (Fase 2)": false,
            "Action Center": false,
            "Agentes de Simulación (Fase 3)": false,
            "Agentes de Ejecución (Fase 4)": false,
            "Usuarios": "Hasta 5",
        },
        cta: "Seleccionar Analista",
        isPopular: false,
    },
    {
        name: "Estratega",
        price: "$199",
        priceDescription: "/ mes",
        description: "Para equipos que buscan transformar diagnósticos en planes de acción estratégicos y medibles.",
         features: {
            "Reportes de Madurez / mes": "Ilimitados",
            "Análisis de Causa Raíz": true,
            "Agentes de Diagnóstico (Fase 1)": true,
            "Agentes de Estrategia (Fase 2)": true,
            "Action Center": true,
            "Agentes de Simulación (Fase 3)": false,
            "Agentes de Ejecución (Fase 4)": false,
            "Usuarios": "Hasta 20",
        },
        cta: "Empezar como Estratega",
        isPopular: true,
    },
    {
        name: "Orquestador",
        price: "Custom",
        priceDescription: "",
        description: "La solución completa para simular escenarios, gobernar la IA y ejecutar la estrategia de forma autónoma.",
        features: {
            "Reportes de Madurez / mes": "Ilimitados",
            "Análisis de Causa Raíz": true,
            "Agentes de Diagnóstico (Fase 1)": true,
            "Agentes de Estrategia (Fase 2)": true,
            "Action Center": true,
            "Agentes de Simulación (Fase 3)": true,
            "Agentes de Ejecución (Fase 4)": true,
            "Usuarios": "Ilimitados",
        },
        cta: "Contactar a Ventas",
        isPopular: false,
    }
];

export default function PricingPage() {
    const router = useRouter();
    const { toast } = useToast();

    const handleSelectPlan = (planName: string) => {
        if (planName === 'Orquestador') {
            toast({
                title: "Contacto de Ventas",
                description: "Serás redirigido para agendar una demo con nuestro equipo."
            });
            // In a real app, this would go to a contact form or scheduler.
            router.push('/');
            return;
        }

        sessionStorage.setItem('userPlan', planName);
        toast({
            title: `¡Plan ${planName} seleccionado!`,
            description: "Ahora tienes acceso a nuevas funcionalidades. Serás redirigido a tu historial de reportes.",
        });
        
        const reportsStr = sessionStorage.getItem('maturityReports');
        if (reportsStr) {
            try {
                const reports = JSON.parse(reportsStr);
                if (reports.length > 0) {
                    // Redirect to the latest report
                    const latestReportId = reports[reports.length - 1].report.portada.version;
                    router.push(`/dashboard/report/${latestReportId}`);
                    return;
                }
            } catch(e) {
                console.error("Failed to parse reports", e);
            }
        }
        
        // Fallback to dashboard if no reports exist
        router.push('/dashboard');
    }
    
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-16 items-center justify-between">
                    <Link href="/">
                        <Logo />
                    </Link>
                    <Button asChild>
                        <Link href="/register">Empezar Ahora</Link>
                    </Button>
                </div>
            </header>

            <main className="flex-1">
                <section className="container py-16 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tighter">
                        Planes diseñados para tu crecimiento
                    </h1>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                        Desde el diagnóstico inicial hasta la orquestación autónoma, tenemos un plan que se adapta a cada etapa de tu viaje.
                    </p>

                    {/* Free Report Offer */}
                    <Card className="mt-12 max-w-2xl mx-auto bg-primary/5 border-primary/20 text-left">
                        <CardHeader className="flex flex-row items-center gap-4">
                            <div className="bg-primary/10 p-3 rounded-full">
                                <Rocket className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <CardTitle>Comienza con un Diagnóstico Gratuito</CardTitle>
                                <CardDescription>Prueba el poder de Autopista Digital generando tu primer reporte de madurez completo, sin costo.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardFooter>
                            <Button className="w-full" asChild>
                                <Link href="/register">Generar mi Reporte Gratis</Link>
                            </Button>
                        </CardFooter>
                    </Card>

                    <Separator className="my-12 max-w-3xl mx-auto" />

                    <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {plans.map((plan) => (
                            <Card key={plan.name} className={`flex flex-col ${plan.isPopular ? 'border-primary border-2 shadow-lg' : ''}`}>
                                {plan.isPopular && (
                                    <div className="bg-primary text-primary-foreground text-center py-1.5 text-sm font-semibold rounded-t-lg">
                                        Más Popular
                                    </div>
                                )}
                                <CardHeader>
                                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                                    <CardDescription>{plan.description}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-1 space-y-6">
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-4xl font-bold">{plan.price}</span>
                                        {plan.priceDescription && <span className="text-muted-foreground">{plan.priceDescription}</span>}
                                    </div>
                                    <ul className="space-y-3 text-left text-sm">
                                        {Object.entries(plan.features).map(([feature, value]) => (
                                            <li key={feature} className={`flex items-start gap-3 ${value === false ? 'text-muted-foreground line-through' : ''}`}>
                                                {value === true ? <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" /> : value === false ? <X className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" /> : <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />}
                                                <div>
                                                    <span className="font-medium">{feature}: </span>
                                                    <span>{typeof value === 'boolean' ? (value ? 'Incluido' : 'No incluido') : value}</span>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                                <CardFooter>
                                    <Button className="w-full" variant={plan.isPopular ? "default" : "outline"} onClick={() => handleSelectPlan(plan.name)}>
                                        {plan.cta}
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}
