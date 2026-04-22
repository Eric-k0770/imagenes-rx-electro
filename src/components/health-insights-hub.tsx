
"use client";

import { useExamResults } from "@/hooks/use-exam-results";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, FileUp, GanttChartSquare, RefreshCw } from "lucide-react";
import { ExamDetails } from "@/components/exam-details";
import { FileUploader } from "@/components/file-uploader";
import { RiskBadge } from "./risk-badge";
import { Button } from "./ui/button";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function HealthInsightsHub() {
  const { results, loading, error, refetch } = useExamResults();
  const [isRefetching, setIsRefetching] = useState(false);

  const handleRefetch = async () => {
    setIsRefetching(true);
    await refetch();
    setIsRefetching(false);
  }

  const sortedResults = results ? [...results].sort((a, b) => {
    const dateA = new Date(a.fecha_analisis).getTime();
    const dateB = new Date(b.fecha_analisis).getTime();
    return dateB - dateA; // Sort by most recent date first
  }) : [];

  return (
    <Tabs defaultValue="dashboard" className="w-full">
      <TabsList className="grid w-full grid-cols-2 md:w-[400px] mx-auto">
        <TabsTrigger value="dashboard"><GanttChartSquare className="mr-2 h-4 w-4" />Pacientes</TabsTrigger>
        <TabsTrigger value="upload"><FileUp className="mr-2 h-4 w-4" />Subir Examen</TabsTrigger>
      </TabsList>
      <TabsContent value="dashboard" className="mt-6">
        
        {(loading || isRefetching) && sortedResults.length === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-6">
              <div className="space-y-2">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
              </div>
              <Skeleton className="h-[500px] w-full" />
          </div>
        )}
        {error && (
          <Alert variant="destructive" className="max-w-xl mx-auto">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error al cargar los datos</AlertTitle>
            <AlertDescription>
                {error}
                <Button variant="link" onClick={handleRefetch} className="p-0 h-auto ml-2">Intentar de nuevo</Button>
            </AlertDescription>
          </Alert>
        )}
        {!loading && !error && sortedResults.length > 0 && (
          <>
            <div className="flex justify-end mb-4">
                <Button variant="outline" onClick={handleRefetch} disabled={isRefetching}>
                    <RefreshCw className={`mr-2 h-4 w-4 ${isRefetching ? 'animate-spin' : ''}`} />
                    {isRefetching ? 'Actualizando...' : 'Actualizar'}
                </Button>
            </div>
            <Tabs defaultValue={sortedResults[0]?.study_instance_uid} className="w-full grid-cols-1 md:grid-cols-[320px_1fr] md:grid md:gap-6" orientation="vertical">
              <ScrollArea className="w-full md:w-80 md:h-[60vh] md:pr-4">
                <TabsList className="w-full h-auto flex-col items-start p-0 bg-transparent border-none space-y-2">
                  {sortedResults.map((result) => (
                    <TabsTrigger
                      key={result.study_instance_uid}
                      value={result.study_instance_uid}
                      className="w-full justify-start text-left h-auto p-4 rounded-lg bg-card border transition-all data-[state=active]:bg-primary/10 data-[state=active]:shadow-md data-[state=active]:border-primary/50"
                    >
                      <div className="flex justify-between items-center w-full gap-2">
                        <div className="flex flex-col items-start gap-1 flex-1 min-w-0">
                          <span className="font-semibold text-base text-primary truncate w-full">{result.nombre_paciente}</span>
                          <span className="text-sm text-muted-foreground">{result.dui}</span>
                        </div>
                        <RiskBadge riskLevel={result.clasificacion_riesgo} />
                      </div>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </ScrollArea>
              {sortedResults.map((result) => (
                <TabsContent key={result.study_instance_uid} value={result.study_instance_uid} className="mt-0 md:pl-0 w-full">
                  <ExamDetails result={result} />
                </TabsContent>
              ))}
            </Tabs>
          </>
        )}
         {!loading && !isRefetching && !error && sortedResults.length === 0 && (
             <Alert className="max-w-xl mx-auto">
                <GanttChartSquare className="h-4 w-4" />
                <AlertTitle>No hay resultados de exámenes</AlertTitle>
                <AlertDescription>
                    No hay resultados de exámenes para mostrar en este momento. Puede subir un nuevo exámen en la pestaña "Subir Examen".
                </AlertDescription>
            </Alert>
         )}
      </TabsContent>
      <TabsContent value="upload" className="mt-6">
        <FileUploader />
      </TabsContent>
    </Tabs>
  );
}
