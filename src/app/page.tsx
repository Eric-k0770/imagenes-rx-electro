
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GanttChartSquare, Bot, BrainCircuit } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <div className="w-full py-12 px-4">
      <div className="max-w-4xl mx-auto text-center mb-12">
        <h1 className="text-4xl font-bold text-primary mb-4">
          Plataforma MedVisión
        </h1>
        <p className="text-lg text-muted-foreground">
          Asistencia para el Análisis de Imágenes Médicas
        </p>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-card p-6 rounded-lg shadow border opacity-60">
          <h2 className="text-2xl font-bold mb-2">Análisis de RMN Y TAC</h2>
          <p className="text-muted-foreground mb-4">Este módulo estará disponible próximamente.</p>
          <span className="inline-block bg-muted px-3 py-1 rounded text-sm font-medium">Próximamente</span>
        </div>

        <div className="bg-card p-6 rounded-lg shadow border hover:shadow-lg transition-shadow">
          <h2 className="text-2xl font-bold mb-2">Análisis Radiológico</h2>
          <p className="text-muted-foreground mb-4">Inicie el análisis de radiografías con nuestra IA especializada.</p>
          <Link href="/advanced-analysis" className="inline-block bg-primary text-primary-foreground px-6 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors">
            Comenzar Análisis
          </Link>
        </div>
      </div>
    </div>
  );
}
