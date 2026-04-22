
import type { ExamResult } from "@/types/exam-result";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Fingerprint, Bot, FileText, Info } from "lucide-react";
import { RiskBadge } from "./risk-badge";
import { MarkdownRenderer } from "./markdown-renderer";
import { format, isValid } from 'date-fns';
import { es } from 'date-fns/locale';

interface ExamDetailsProps {
  result: ExamResult;
}

const getRiskColor = (riskLevel?: string): string => {
    const upperRisk = riskLevel?.toUpperCase() || '';
    if (upperRisk.includes('ALTO')) {
      return 'hsl(var(--destructive))';
    }
    if (upperRisk.includes('MEDIO')) {
      return '#f59e0b'; // Tailwind's yellow-500
    }
    if (upperRisk.includes('BAJO')) {
      return 'hsl(var(--primary))';
    }
    return 'hsl(var(--muted-foreground))';
};

const formatDate = (dateString: string) => {
    try {
        const date = new Date(dateString);
        if (isValid(date)) {
            return format(date, "d 'de' MMMM, yyyy 'a las' h:mm a", { locale: es });
        }
    } catch (e) {
        // Fallback for potentially invalid date strings
    }
    return dateString; // Return original string if parsing fails
}


export function ExamDetails({ result }: ExamDetailsProps) {
  const risk = result.clasificacion_riesgo || "NO DETERMINADO";
  
  return (
    <Card className="w-full border-l-4 shadow-lg" style={{ borderColor: getRiskColor(risk) }}>
      <CardHeader>
        <div className="flex justify-between items-start flex-wrap gap-4">
          <div>
            <CardTitle className="text-2xl font-bold text-primary">{result.nombre_paciente}</CardTitle>
            <CardDescription>ID del Estudio: {result.study_instance_uid}</CardDescription>
          </div>
          <RiskBadge riskLevel={risk} />
        </div>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm border-t pt-6">
          <div className="flex items-center gap-3">
            <Calendar className="h-6 w-6 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground">Fecha de Análisis</p>
              <p className="font-medium text-base">{result.fecha_analisis ? formatDate(result.fecha_analisis) : 'N/A'}</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-4 border-t pt-6">
            <h3 className="font-semibold flex items-center gap-2 text-lg"><Bot className="h-5 w-5 text-primary" /> Informe Completo de IA</h3>
            <Card className="bg-secondary/30">
                <CardContent className="p-6">
                   {result.informe_completo_ia?.informe_final ? (
                      <MarkdownRenderer content={result.informe_completo_ia.informe_final} />
                   ) : (
                    <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-8">
                        <FileText className="h-10 w-10 mb-2"/>
                        <p>No se ha generado un informe para este exámen.</p>
                    </div>
                   )}
                </CardContent>
            </Card>
        </div>

        <div className="space-y-2 border-t pt-6">
             <h3 className="font-semibold flex items-center gap-2 text-md"><Info className="h-4 w-4 text-primary" /> Mensaje de aclaración</h3>
            <p className="text-sm text-muted-foreground italic">
                "Esta es una interpretación basada en inteligencia artificial médica. Una herramienta que debe ser utilizada para ayudar a los médicos."
            </p>
        </div>
      </CardContent>
    </Card>
  );
}
