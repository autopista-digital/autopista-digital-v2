
'use client';

import { useState } from 'react';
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/logo";

export default function OrganizationPage() {
    const { toast } = useToast();
    const router = useRouter();
    const [orgName, setOrgName] = useState("");
    const [orgType, setOrgType] = useState("");
    const [sector, setSector] = useState("");
    const [otherSector, setOtherSector] = useState("");
    const [orgSize, setOrgSize] = useState("");

    const handleContinue = () => {
        if (!orgType || !orgName || !orgSize || !sector) {
            toast({
                title: "Información Incompleta",
                description: "Por favor, completa todos los campos antes de continuar.",
                variant: "destructive",
            });
            return;
        }

        const organizationData = {
          organizationName: orgName,
          organizationType: orgType,
          organizationSector: sector === 'Otro' ? otherSector : sector,
          organizationSize: orgSize,
        };
        
        // Store data in sessionStorage to persist across navigation
        sessionStorage.setItem('organizationContext', JSON.stringify(organizationData));

        toast({
            title: "Organization Context Saved",
            description: "You are now being redirected to your dashboard.",
        });
        router.push('/dashboard');
    }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <div className="w-full max-w-2xl">
        <div className="flex justify-center mb-8">
            <Logo />
        </div>
        <Card className="border-2 border-primary/20 shadow-lg shadow-primary/10">
            <CardHeader className="text-center">
            <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
                <Building2 className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-3xl font-headline mt-4">Tell Us About Your Organization</CardTitle>
            <CardDescription>
                This information allows the AI agents to tailor their diagnostics and
                recommendations to your specific needs.
            </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2 p-8">
                <div className="space-y-2">
                    <Label htmlFor="org-name">Organization Name</Label>
                    <Input id="org-name" placeholder="e.g., Innovate Inc." value={orgName} onChange={(e) => setOrgName(e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="org-type">Organization Type</Label>
                    <Select value={orgType} onValueChange={setOrgType}>
                        <SelectTrigger id="org-type">
                            <SelectValue placeholder="Select a type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Startup">Startup</SelectItem>
                            <SelectItem value="PyME">PyME (Small & Medium Enterprise)</SelectItem>
                            <SelectItem value="Corporación">Corporation</SelectItem>
                            <SelectItem value="ONG">NGO (Non-Governmental Organization)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="org-sector">Sector</Label>
                    <Select value={sector} onValueChange={setSector}>
                        <SelectTrigger id="org-sector">
                            <SelectValue placeholder="Select a sector" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Tecnología">Tecnología</SelectItem>
                            <SelectItem value="Salud">Salud</SelectItem>
                            <SelectItem value="Finanzas">Finanzas</SelectItem>
                            <SelectItem value="Retail">Retail</SelectItem>
                            <SelectItem value="Manufactura">Manufactura</SelectItem>
                            <SelectItem value="Educación">Educación</SelectItem>
                            <SelectItem value="Consultoría">Consultoría</SelectItem>
                            <SelectItem value="Energía">Energía</SelectItem>
                            <SelectItem value="Gobierno">Gobierno</SelectItem>
                            <SelectItem value="Otro">Otro</SelectItem>
                        </SelectContent>
                    </Select>
                     {sector === 'Otro' && (
                        <div className="space-y-2 pt-4">
                            <Label htmlFor="other-sector">Please specify your sector</Label>
                            <Input 
                                id="other-sector" 
                                placeholder="e.g., Biotecnología" 
                                value={otherSector}
                                onChange={(e) => setOtherSector(e.target.value)}
                            />
                        </div>
                    )}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="org-size">Organization Size</Label>
                    <Select value={orgSize} onValueChange={setOrgSize}>
                        <SelectTrigger id="org-size">
                            <SelectValue placeholder="Select a size" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Pequeña">Small (1-50 employees)</SelectItem>
                            <SelectItem value="Mediana">Medium (51-500 employees)</SelectItem>
                            <SelectItem value="Grande">Large (501+ employees)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
            <CardFooter className="justify-center">
                <Button onClick={handleContinue} size="lg" className="text-lg h-12">Save and Continue to Dashboard</Button>
            </CardFooter>
        </Card>
      </div>
    </div>
  );
}
