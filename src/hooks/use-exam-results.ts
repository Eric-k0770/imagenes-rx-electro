
"use client";

import { useState, useEffect, useCallback } from 'react';
import type { ExamResult } from '@/types/exam-result';

const API_URL = 'https://db-prueba-dicom-final-127465468754.us-central1.run.app/';

const normalizeExamResult = (item: any): ExamResult | null => {
    // Handle the primary structure with "informe_completo_ia" array
    if (item.informe_completo_ia && Array.isArray(item.informe_completo_ia) && item.informe_completo_ia.length > 0) {
        const informe = item.informe_completo_ia[0];
        const uid = item.case_id || `${item.nombre_paciente}-${item.fecha_analisis_general}`;
        
        if (!uid || !item.nombre_paciente) return null; // Ensure we have a unique ID and name

        return {
            study_instance_uid: uid,
            nombre_paciente: item.nombre_paciente.replace(/^(Paciente_)+/, ""),
            dui: "N/A",
            fecha_analisis: item.fecha_analisis_general,
            clasificacion_riesgo: informe.informe_final?.includes('RIESGO ALTO') ? 'RIESGO ALTO' : (informe.informe_final?.includes('RIESGO MEDIO') ? 'RIESGO MEDIO' : (informe.informe_final?.includes('RIESGO BAJO') ? 'RIESGO BAJO' : 'NO DETERMINADO')),
            informe_completo_ia: {
                informe_final: informe.informe_final,
            },
        };
    }

    // Handle the secondary structure with "analisis_completo"
    if (item.analisis_completo && item.nombre_paciente && item.fecha_analisis_general) {
        return {
            study_instance_uid: `${item.nombre_paciente}-${item.fecha_analisis_general}`,
            nombre_paciente: item.nombre_paciente.replace(/^(Paciente_)+/, ""),
            dui: "N/A",
            fecha_analisis: item.fecha_analisis_general,
            clasificacion_riesgo: item.clasificacion_riesgo || "NO DETERMINADO",
            informe_completo_ia: {
                informe_final: `${item.analisis_completo}${item.mensaje_aclaracion ? `\n\n**Aclaración:** ${item.mensaje_aclaracion}` : ''}`,
            },
        };
    }
    
    // Ignore other structures
    return null;
};


export const useExamResults = () => {
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResults = useCallback(async () => {
    if (results.length === 0) {
        setLoading(true);
    }
    setError(null);

    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error(`Error ${response.status}: No se pudo conectar con el servidor.`);
      }

      const data = await response.json();
      
      const rawResults = Array.isArray(data) ? data : (data.results || (Array.isArray(data.Examenes) ? data.Examenes : [data]));
      
      if (!Array.isArray(rawResults)) {
        throw new Error("El formato de los datos recibidos no es el esperado.");
      }
      
      const normalizedAndFilteredResults = rawResults
        .map(normalizeExamResult)
        .filter((result): result is ExamResult => result !== null);

      // Filter out duplicates based on study_instance_uid
      const uniqueResults = normalizedAndFilteredResults.filter((result, index, self) =>
        index === self.findIndex((r) => r.study_instance_uid === result.study_instance_uid)
      );

      setResults(uniqueResults);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido al cargar los datos';
      // Provide a more user-friendly error for CORS issues
      if (errorMessage.includes('Failed to fetch')) {
          setError('No se pudo conectar a la API. Esto podría ser un problema de CORS o de red.');
      } else {
        setError(errorMessage);
      }
      console.error('Error fetching exam results:', err);
    } finally {
      setLoading(false);
    }
  }, [results.length]);

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, [fetchResults]);

  return {
    results,
    loading,
    error,
    refetch: fetchResults,
  };
};
