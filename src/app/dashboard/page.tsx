
import HealthInsightsHub from "@/components/health-insights-hub";
import Image from "next/image";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-secondary/50 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 text-center relative">
          <h1 className="text-4xl font-bold text-primary font-headline">Imagenes médicas</h1>
          <p className="text-muted-foreground mt-2">Asistente para la lectura de imagenes medicas.</p>
        </header>
        <HealthInsightsHub />
      </div>
    </main>
  );
}
