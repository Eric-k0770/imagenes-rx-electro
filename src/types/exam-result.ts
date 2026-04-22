
export interface ExamResult {
  clasificacion_riesgo?: string;
  dui: string;
  fecha_analisis: string;
  informe_completo_ia?: {
    informe_final?: string;
    resumen_procesamiento?: {
      archivos_fallidos?: string[];
      imagenes_exitosas?: number;
      imagenes_fallidas?: number;
    };
  };
  nombre_paciente: string;
  study_instance_uid: string;
}
