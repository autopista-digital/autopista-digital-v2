
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Bot, Users, ClipboardList } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { generateTailoredQuestionnaire } from '@/actions/generateTailoredQuestionnaire';
import type { GenerateTailoredQuestionnaireOutput } from '@/lib/types/questionnaire';
import type { PreDiagnosisReport, Conduct5WhysRootCauseAnalysisInput, GenerateMaturityReportInput, GenerateMaturityReportOutput } from '@/lib/types/questionnaire';
import { conduct5WhysRootCauseAnalysis } from '@/actions/conduct-5-whys-root-cause-analysis';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Skeleton } from '@/components/ui/skeleton';
import { generateMaturityReport } from '@/actions/generate-maturity-report';
import { Loader2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

type FiveWhysState = {
    conversation: { question: string; answer: string; by: 'ai' | 'user' }[];
    currentQuestion: string;
    currentOptions: string[];
    isComplete: boolean;
    rootCause: string;
    isLoading: boolean;
};

type QuestionnaireState = GenerateTailoredQuestionnaireOutput | null;
type AnswersState = Record<string, string>;

function ActiveQuestionnaire() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [questionnaire, setQuestionnaire] = useState<QuestionnaireState>(null);
  const [answers, setAnswers] = useState<AnswersState>({});
  const [isLoading, setIsLoading] = useState(true);
  
  const [mainProblem, setMainProblem] = useState('');

  const [show5Whys, setShow5Whys] = useState(false);
  const [fiveWhysState, setFiveWhysState] = useState<FiveWhysState | null>(null);
  const [currentWhyAnswer, setCurrentWhyAnswer] = useState('');

  useEffect(() => {
    const preDiagnosisReportString = sessionStorage.getItem('preDiagnosisReport');

    if (!preDiagnosisReportString) {
      toast({
        title: "Parámetros Inválidos",
        description: "Falta el informe de pre-diagnóstico. Serás redirigido.",
        variant: "destructive",
      });
      router.push('/questionnaire');
      return;
    }
    
    const preDiagnosisReport: PreDiagnosisReport = JSON.parse(preDiagnosisReportString);
    setMainProblem(preDiagnosisReport.mainProblem);
    
    const handleGenerate = async () => {
      setIsLoading(true);
      try {
        const payload = {
            organizationName: preDiagnosisReport.organizationName,
            organizationType: preDiagnosisReport.organizationType,
            organizationSector: preDiagnosisReport.organizationSector,
            organizationSize: preDiagnosisReport.organizationSize,
            mainProblem: preDiagnosisReport.mainProblem,
            keyHypotheses: preDiagnosisReport.keyHypotheses,
            deepDiveAreas: preDiagnosisReport.deepDiveAreas,
            area: preDiagnosisReport.area,
            subArea: preDiagnosisReport.subArea,
        };

        const response = await generateTailoredQuestionnaire(payload);
        
        if (response && response.questions) {
          setQuestionnaire(response);
           toast({
              title: "Cuestionario Generado",
              description: "Tu cuestionario de precisión está listo. Por favor, responde las preguntas.",
          });
        } else {
            toast({
                title: "Falló la Generación",
                description: "No se pudo generar el cuestionario. Por favor, intenta de nuevo.",
                variant: "destructive",
            });
        }
      } catch (error) {
          console.error("Error inesperado en handleGenerate:", error);
          toast({
              title: "Falló la Generación",
              description: "Ocurrió un error inesperado. Por favor, intenta de nuevo.",
              variant: "destructive",
          });
      } finally {
          setIsLoading(false);
      }
    };

    handleGenerate();
  }, [router, toast]);

  const handleAnswerChange = (question: string, value: string) => {
    setAnswers(prev => ({...prev, [question]: value}));
  };

  const start5Whys = async () => {
      if (Object.keys(answers).length < (questionnaire?.questions.length || 0)) {
          toast({
            title: "Cuestionario Incompleto",
            description: "Por favor, responde todas las preguntas antes de proceder.",
            variant: "destructive",
          });
          return;
      }
      
      setShow5Whys(true);
      setFiveWhysState({
          conversation: [],
          currentQuestion: 'El agente de IA está analizando tus respuestas para iniciar el análisis...',
          currentOptions: [],
          isComplete: false,
          rootCause: '',
          isLoading: true,
      });

      try {
        const input: Conduct5WhysRootCauseAnalysisInput = {
            problemStatement: mainProblem,
            questionnaireResponses: answers,
            currentWhy: 1,
            previousAnalysis: [],
        };
        const response = await conduct5WhysRootCauseAnalysis(input);

        setFiveWhysState({
             conversation: [],
             currentQuestion: response.question,
             currentOptions: response.options || [],
             isComplete: false,
             rootCause: '',
             isLoading: false,
        });
        setCurrentWhyAnswer('');

      } catch(e) {
        console.error("Error starting 5 Whys:", e);
        toast({ title: "Error en el Análisis", description: "No se pudo iniciar el análisis de causa raíz.", variant: "destructive" });
        setShow5Whys(false);
      }
  }

  const handleNextWhy = async () => {
    if (!currentWhyAnswer.trim() || !fiveWhysState || fiveWhysState.isLoading) return;

    setFiveWhysState(prev => ({...prev!, isLoading: true}));

    const updatedConversation = [...fiveWhysState.conversation, 
        { question: fiveWhysState.currentQuestion, answer: currentWhyAnswer, by: 'user' as const }
    ];
    
    try {
        const input: Conduct5WhysRootCauseAnalysisInput = {
            problemStatement: mainProblem,
            currentWhy: updatedConversation.length + 1,
            previousAnalysis: updatedConversation.map(c => ({ question: c.question, answer: c.answer })),
            selectedAnswer: currentWhyAnswer,
        };

        const response = await conduct5WhysRootCauseAnalysis(input);

        setFiveWhysState(prev => ({
            ...prev!,
            conversation: updatedConversation,
            currentQuestion: response.question,
            currentOptions: response.options || [],
            isComplete: response.isComplete,
            rootCause: response.rootCause || '',
            isLoading: false,
        }));
        setCurrentWhyAnswer('');

        if (response.isComplete) {
            toast({
                title: "Análisis de Causa Raíz Completo",
                description: "La causa raíz ha sido identificada. Ahora puedes generar el reporte.",
            });
        }

    } catch (error) {
        console.error("Error in 5 Whys analysis:", error);
        toast({
            title: "Análisis Fallido",
            description: "Ocurrió un error durante el análisis de 5 Porqués.",
            variant: "destructive",
        });
        setFiveWhysState(prev => ({...prev!, isLoading: false}));
    }
  }

  const handleGenerateReport = async () => {
    if (!fiveWhysState?.isComplete) {
        toast({ title: "Análisis Incompleto", description: "Completa el análisis de 5 porqués.", variant: "destructive"});
        return;
    }

    setIsLoading(true);
    toast({
        title: "Generando Reporte Final...",
        description: "Esto puede tardar un momento. El Agente Estratega está compilando los hallazgos.",
    });
    try {
        const { isLoading: fiveWhysIsLoading, currentOptions, ...analysisData } = fiveWhysState;
        
        const reportId = `REP-${Date.now()}`;
        const preDiagnosisReport = JSON.parse(sessionStorage.getItem('preDiagnosisReport')!);
        
        const reportInput: GenerateMaturityReportInput = {
            questionnaireResponses: answers,
            organizationContext: {
                organizationName: preDiagnosisReport.organizationName,
                organizationType: preDiagnosisReport.organizationType,
                organizationSector: preDiagnosisReport.organizationSector,
                organizationSize: preDiagnosisReport.organizationSize,
            },
            fiveWhysAnalysis: analysisData,
        };
        
        let reportResult = await generateMaturityReport(reportInput);
        
        // Inject the dynamic ID into the report
        reportResult = {
          ...reportResult,
          report: {
            ...reportResult.report,
            portada: {
              ...reportResult.report.portada,
              version: reportId
            }
          }
        };

        // Retrieve existing reports, add the new one, and save back to sessionStorage
        const existingReportsStr = sessionStorage.getItem('maturityReports');
        const existingReports: GenerateMaturityReportOutput[] = existingReportsStr ? JSON.parse(existingReportsStr) : [];
        existingReports.push(reportResult);
        sessionStorage.setItem('maturityReports', JSON.stringify(existingReports));
        

        toast({
            title: "¡Reporte Generado Exitosamente!",
            description: "Tu reporte está listo. Puedes visualizarlo en tu historial.",
        });
        router.push('/report');

    } catch (error) {
        console.error("Error generating report:", error);
        toast({ title: "Fallo al Generar Reporte", description: "No se pudo crear el reporte.", variant: "destructive"});
    } finally {
        setIsLoading(false);
    }
  }

  if (isLoading && !questionnaire) {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex items-center gap-4">
                <ClipboardList className="h-10 w-10 text-primary" />
                <div>
                <h1 className="text-4xl font-bold font-headline tracking-tight">
                    Generando Cuestionario...
                </h1>
                <p className="text-muted-foreground">
                    El agente de IA está creando preguntas personalizadas para tu diagnóstico.
                </p>
                </div>
            </div>
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent className="space-y-6">
                    {[...Array(5)].map((_, index) => (
                        <div key={index} className="p-4 border rounded-lg space-y-3">
                            <Skeleton className="h-5 w-5/6" />
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                <Skeleton className="h-6 w-24" />
                                <Skeleton className="h-6 w-24" />
                                <Skeleton className="h-6 w-24" />
                                <Skeleton className="h-6 w-24" />
                                <Skeleton className="h-6 w-24" />
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    );
  }
  
  return (
    <div className="flex flex-col gap-8">
        {!show5Whys && questionnaire && (
            <Card>
                <CardHeader>
                    <CardTitle>Tu Cuestionario Personalizado</CardTitle>
                    <CardDescription>Responde las siguientes {questionnaire.questions.length} preguntas para construir tu reporte de madurez.</CardDescription>
                </CardHeader>
                <CardContent className='space-y-6'>
                    {questionnaire.questions.map((q, index) => (
                        <div key={index} className="p-4 border rounded-lg">
                            <p className="font-medium mb-3">{index + 1}. {q.question}</p>
                            <RadioGroup onValueChange={(value) => handleAnswerChange(q.question, value)} value={answers[q.question]}>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                {q.options.map((opt, i) => (
                                    <div key={i} className="flex items-center space-x-2">
                                        <RadioGroupItem value={opt} id={`q${index}-opt${i}`} />
                                        <Label htmlFor={`q${index}-opt${i}`}>{opt}</Label>
                                    </div>
                                ))}
                                </div>
                            </RadioGroup>
                        </div>
                    ))}
                </CardContent>
                <CardFooter>
                    <Button 
                        onClick={start5Whys} 
                        disabled={Object.keys(answers).length < questionnaire.questions.length || isLoading}
                    >
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : 'Enviar Respuestas e Iniciar Análisis de Causa Raíz'}
                    </Button>
                </CardFooter>
            </Card>
        )}

        {show5Whys && fiveWhysState && (
            <Card>
                <CardHeader>
                    <CardTitle>Análisis de Causa Raíz: 5 Porqués Colaborativo</CardTitle>
                    <CardDescription>Profundicemos juntos para encontrar la causa raíz del problema.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-4">
                        {fiveWhysState.conversation.map((turn, index) => (
                            <div key={index} className="space-y-4">
                                 <div className="flex items-start gap-3">
                                    <div className="p-2 bg-primary/10 rounded-full mt-1"><Bot className="w-5 h-5 text-primary" /></div>
                                    <div className="p-3 rounded-lg bg-muted max-w-xl">
                                        <p className="font-semibold text-primary">Pregunta del Agente (Porqué #{index + 1})</p>
                                        <p className="text-muted-foreground">{turn.question}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 justify-end">
                                    <div className="p-3 rounded-lg bg-primary text-primary-foreground max-w-xl">
                                        <p>{turn.answer}</p>
                                    </div>
                                    <div className="p-2 bg-muted rounded-full mt-1"><Users className="w-5 h-5 text-muted-foreground" /></div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {!fiveWhysState.isComplete ? (
                        <div className="space-y-4 p-4 border-t">
                             <div className="flex items-start gap-3">
                                <div className="p-2 bg-primary/10 rounded-full mt-1"><Bot className="w-5 h-5 text-primary" /></div>
                                <div>
                                    <Label htmlFor="why-answer" className='font-semibold text-lg text-primary'>Pregunta para ti (Porqué #{fiveWhysState.conversation.length + 1})</Label>
                                    <p className="font-semibold text-lg">{fiveWhysState.currentQuestion}</p>
                                </div>
                            </div>
                            
                            {fiveWhysState.isLoading ? (
                                <div className="space-y-2">
                                    <Skeleton className="h-6 w-3/4" />
                                    <Skeleton className="h-6 w-1/2" />
                                    <Skeleton className="h-6 w-2/3" />
                                </div>
                            ) : (
                                <RadioGroup
                                    onValueChange={setCurrentWhyAnswer}
                                    value={currentWhyAnswer}
                                    className="mt-4 space-y-2"
                                >
                                    {fiveWhysState.currentOptions.map((option, index) => (
                                        <div key={index} className="flex items-center space-x-2">
                                            <RadioGroupItem value={option} id={`why-opt-${index}`} />
                                            <Label htmlFor={`why-opt-${index}`}>{option}</Label>
                                        </div>
                                    ))}
                                </RadioGroup>
                            )}

                            <Button onClick={handleNextWhy} disabled={fiveWhysState.isLoading || !currentWhyAnswer.trim()}>
                                {fiveWhysState.isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : `Enviar Respuesta`}
                            </Button>
                        </div>
                    ) : (
                        <div className="p-4 border-t text-center space-y-4">
                            <h3 className="text-xl font-bold text-primary">¡Causa Raíz Identificada!</h3>
                            <div className="p-4 bg-primary/10 rounded-lg">
                            <p className="text-lg font-semibold">{fiveWhysState.rootCause}</p>
                            </div>
                            <Button onClick={handleGenerateReport} disabled={isLoading}>
                                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : 'Generar Reporte Final'}
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        )}
    </div>
  );
}

export default function ActiveQuestionnairePage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center h-full"><Loader2 className="h-8 h-8 animate-spin text-primary"/></div>}>
            <ActiveQuestionnaire />
        </Suspense>
    )
}
