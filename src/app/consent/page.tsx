
'use client';

import Link from 'next/link';
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Database, ShieldCheck, UserCheck } from "lucide-react";
import Logo from "@/components/logo";
import { useToast } from '@/hooks/use-toast';

export default function ConsentPage() {
    const router = useRouter();
    const { toast } = useToast();

    const handleAccept = () => {
        toast({
            title: "Consentimiento Aceptado",
            description: "Gracias por tu confianza. Serás redirigido para configurar tu organización.",
        });
        router.push('/organization');
    };

    const handleDecline = () => {
        // In a real app, this would trigger an API call to delete the newly created account.
        toast({
            title: "Consentimiento Rechazado",
            description: "Tu cuenta no ha sido finalizada y será eliminada. Serás redirigido a la página principal.",
            variant: "destructive",
        });
        router.push('/');
    };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4 py-12">
      <div className="w-full max-w-4xl">
        <div className="flex justify-center mb-8">
            <Logo />
        </div>
        <Card className="border-2 border-primary/20 shadow-lg shadow-primary/10">
            <CardHeader className="text-center items-center">
                <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
                    <UserCheck className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-3xl font-headline mt-4">Consentimiento para el Tratamiento de Datos</CardTitle>
                <CardDescription className="max-w-2xl">
                    Para que nuestros agentes de IA puedan ofrecerte diagnósticos y recomendaciones personalizadas, necesitamos tu permiso explícito para procesar los datos que nos proporcionas. Tu confianza y la seguridad de tus datos son nuestra máxima prioridad.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 p-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Database className="text-primary"/>¿Qué datos procesamos?</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm space-y-2 text-muted-foreground">
                        <p>✓ Información de tu organización (tipo, sector, tamaño).</p>
                        <p>✓ Respuestas a los cuestionarios de diagnóstico.</p>
                        <p>✓ Contenido de los documentos que subas (PDFs, etc.).</p>
                        <p>✓ Interacciones con los agentes de IA y la plataforma.</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><ShieldCheck className="text-primary"/>¿Cómo utilizamos tus datos?</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm space-y-2 text-muted-foreground">
                        <p>✓ Para alimentar a los modelos de IA y generar tus reportes.</p>
                        <p>✓ Para personalizar los cuestionarios y las recomendaciones.</p>
                        <p>✓ Para entrenar y mejorar la precisión de nuestros agentes (de forma agregada y anónima).</p>
                        <p>✓ Para realizar análisis comparativos (benchmarking) anónimos con el sector.</p>
                    </CardContent>
                </Card>
                 <Card className="md:col-span-2 lg:col-span-1">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><CheckCircle className="text-primary"/>Tus Derechos y Control</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm space-y-2 text-muted-foreground">
                        <p>✓ Todos tus datos son tratados de forma confidencial.</p>
                        <p>✓ Utilizamos encriptación en reposo y en tránsito.</p>
                        <p>✓ Puedes solicitar la exportación o eliminación de tus datos en cualquier momento.</p>
                         <p>✓ Nunca venderemos tus datos a terceros.</p>
                    </CardContent>
                </Card>
            </CardContent>
            <CardFooter className="flex-col gap-4 items-center p-6">
                <Button onClick={handleAccept} size="lg" className="text-lg h-12 w-full max-w-md">Acepto y Continuo al Onboarding</Button>
                <Button onClick={handleDecline} variant="link" className="text-muted-foreground">Rechazar y Eliminar mi Cuenta</Button>
            </CardFooter>
        </Card>
      </div>
    </div>
  );
}
