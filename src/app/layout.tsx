
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { Header } from '@/components/header';

export const metadata: Metadata = {
  title: 'MedVisión',
  description: 'Asistente para la lectura de imagenes medicas.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <div className="flex flex-col min-h-screen bg-secondary/50">
          <Header />
          <main className="flex-grow">{children}</main>
          <footer className="text-center py-4 bg-secondary/50 text-muted-foreground text-sm">
            Secretaría de Innovación de la Presidencia
          </footer>
        </div>
        <Toaster />
      </body>
    </html>
  );
}
