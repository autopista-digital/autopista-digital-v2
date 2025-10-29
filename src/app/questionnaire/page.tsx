
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UploadCloud, File, X, ClipboardList, Loader2 } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ORGANIZATIONAL_STRUCTURES, OrganizationType } from '@/lib/organizational-structures';
import { analyzeDiagnosisScope } from '@/actions/analyze-diagnosis-scope';
import { InitialDiagnosisScopeInput } from '@/lib/types/questionnaire';

export default function QuestionnairePage() {
  const [files, setFiles] = useState<File[]>([]);
  const [mainProblem, setMainProblem] = useState('');
  
  const [orgContext, setOrgContext] = useState<{organizationName: string, organizationType: OrganizationType, organizationSector: string, organizationSize: string} | null>(null);
  const [selectedArea, setSelectedArea] = useState<string>('');
  const [subArea, setSubArea] = useState('');
  
  const { toast } = useToast();
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // Retrieve organization context from sessionStorage
    const storedContext = sessionStorage.getItem('organizationContext');
    if (storedContext) {
      const parsedContext = JSON.parse(storedContext);
      setOrgContext(parsedContext);
    } else {
        // Handle case where context is not available (e.g., direct navigation)
        toast({
            title: "Organization context not found",
            description: "Please set your organization details first.",
            variant: "destructive",
        });
        router.push('/organization');
    }
  }, [router, toast]);


  const handleAreaChange = (value: string) => {
    setSelectedArea(value);
    setSubArea('');
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFiles(prevFiles => [...prevFiles, ...Array.from(event.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
  };

  const handleGenerate = async () => {
    if (!selectedArea || !subArea || !mainProblem) {
        toast({
            title: "Information Missing",
            description: "Please select an area, sub-area, and describe the main problem.",
            variant: "destructive",
        });
        return;
    }
    
    setIsGenerating(true);
    toast({
        title: "Iniciando Diagnóstico Experto...",
        description: "El Agente Analista de Contexto está revisando tu información.",
    });

    try {
        const storedContext = JSON.parse(sessionStorage.getItem('organizationContext') || '{}');

        const payload: InitialDiagnosisScopeInput = {
            ...storedContext,
            area: selectedArea,
            subArea: subArea,
            mainProblem: mainProblem,
        };

        const preDiagnosisReport = await analyzeDiagnosisScope(payload);

        toast({
            title: "Análisis Preliminar Completo",
            description: "Generando cuestionario quirúrgico basado en los hallazgos.",
        });

        // Store the report and navigate
        sessionStorage.setItem('preDiagnosisReport', JSON.stringify(preDiagnosisReport));
        
        router.push(`/questionnaire/active`);

    } catch (error) {
        console.error("Error during pre-analysis:", error);
        toast({
            title: "Error en el Análisis",
            description: "No se pudo completar el análisis contextual. Por favor, intenta de nuevo.",
            variant: "destructive"
        });
    } finally {
        setIsGenerating(false);
    }
  };
  
  if (!orgContext) {
      return (
          <div className="flex justify-center items-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
      )
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <ClipboardList className="h-10 w-10 text-primary" />
        <div>
          <h1 className="text-4xl font-bold font-headline tracking-tight">
            Diagnostic Center
          </h1>
          <p className="text-muted-foreground">
            Define the scope to generate a personalized AI-driven questionnaire.
          </p>
        </div>
      </div>

      <Card>
          <CardHeader>
          <CardTitle>Define the Scope of the Diagnosis</CardTitle>
          <CardDescription>
              Specify the area and problem for the AI to generate a focused questionnaire. Your organization type is <span className="font-bold text-foreground">{orgContext.organizationType}</span>.
          </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
          <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                  <Label htmlFor="area">Área Principal</Label>
                  <Select onValueChange={handleAreaChange} value={selectedArea}>
                      <SelectTrigger id="area">
                          <SelectValue placeholder="Seleccione un área" />
                      </SelectTrigger>
                      <SelectContent>
                          {ORGANIZATIONAL_STRUCTURES[orgContext.organizationType]?.map(area => (
                              <SelectItem key={area.name} value={area.name}>{area.name}</SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
              </div>
              <div className="space-y-2">
                  <Label htmlFor="sub-area">Sub-Área de Enfoque</Label>
                  <Select onValueChange={setSubArea} value={subArea} disabled={!selectedArea}>
                      <SelectTrigger id="sub-area">
                          <SelectValue placeholder="Seleccione una sub-área" />
                      </SelectTrigger>
                      <SelectContent>
                          {ORGANIZATIONAL_STRUCTURES[orgContext.organizationType]?.find(area => area.name === selectedArea)?.subAreas.map(sub => (
                              <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
              </div>
          </div>
          <div className="space-y-2">
              <Label htmlFor="main-problem">¿Cuál es el principal desafío o problema a resolver?</Label>
              <Textarea 
                  id="main-problem"
                  placeholder="Ej: 'Nuestro flujo de caja es impredecible y a menudo negativo, lo que dificulta la planificación de inversiones...'"
                  className="min-h-[100px]"
                  value={mainProblem}
                  onChange={(e) => setMainProblem(e.target.value)}
              />
              </div>
              <div>
                  <Label>Context Enrichment (Optional)</Label>
                  <p className="text-sm text-muted-foreground mb-2">Upload relevant documents (strategic plans, financial reports, etc.) for a more precise diagnostic.</p>
                  <div 
                      className="relative flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50"
                      onClick={() => document.getElementById('file-upload')?.click()}
                  >
                      <UploadCloud className="w-10 h-10 text-muted-foreground" />
                      <p className="mt-2 text-sm text-muted-foreground">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">PDF (up to 10MB each)</p>
                      <Input id="file-upload" type="file" className="hidden" multiple onChange={handleFileChange} accept="application/pdf" />
                  </div>
                  {files.length > 0 && (
                      <div className="mt-4 space-y-2">
                          <h4 className="font-medium text-sm">Uploaded files:</h4>
                          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                          {files.map((file, index) => (
                              <li key={index} className="flex items-center justify-between p-2 text-sm rounded-md bg-muted">
                                  <div className="flex items-center gap-2 truncate">
                                      <File className="w-4 h-4" />
                                      <span className="truncate">{file.name}</span>
                                  </div>
                                  <button onClick={() => removeFile(index)} className="p-1 rounded-full hover:bg-background">
                                      <X className="w-4 h-4" />
                                  </button>
                              </li>
                          ))}
                          </ul>
                      </div>
                  )}
              </div>
          </CardContent>
          <CardFooter>
              <Button onClick={handleGenerate} disabled={isGenerating}>
                  {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isGenerating ? 'Analizando Contexto...' : 'Generate Tailored Questionnaire'}
              </Button>
          </CardFooter>
      </Card>
    </div>
  );
}
