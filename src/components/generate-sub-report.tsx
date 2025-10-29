'use client';

import { Button } from "@/components/ui/button";
import { Loader2, PlayCircle } from 'lucide-react';
import { useCallback } from 'react';

interface GenerateSubReportProps {
    isLoading: boolean;
    onGenerate: () => void;
    buttonDisabled?: boolean;
    agentName?: string;
}

export default function GenerateSubReport({ 
    isLoading,
    onGenerate,
    buttonDisabled = false,
    agentName
}: GenerateSubReportProps) {
    
    const buttonText = agentName 
        ? `Ejecutar Agente de ${agentName}` 
        : 'Ejecutar Análisis';
    
    const handleGenerateClick = useCallback(() => {
        if (onGenerate) {
            onGenerate();
        }
    }, [onGenerate]);

    return (
        <Button onClick={handleGenerateClick} disabled={isLoading || buttonDisabled}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlayCircle className="mr-2 h-4 w-4" />}
            {isLoading ? 'Analizando...' : buttonText}
        </Button>
    );
}
