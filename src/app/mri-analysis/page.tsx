
"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { BrainCircuit, Loader2, UploadCloud, Video, X, FileText, Send, RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

export default function MriAnalysisPage() {
  const [sessionId, setSessionId] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisStarted, setAnalysisStarted] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatPrompt, setChatPrompt] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    generateNewSession();
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory, isLoading]);
  
  const generateNewSession = () => {
    const newId = `user_mri_${Date.now()}`;
    setSessionId(newId);
    setVideoFile(null);
    setVideoPreview(null);
    setAnalysisStarted(false);
    setChatHistory([]);
    setChatPrompt("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast({
      title: "Nueva Conversación",
      description: `Se ha iniciado una nueva sesión de análisis de RMN/TAC.`,
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) { // Limite de 50MB
        toast({
          variant: "destructive",
          title: "Archivo demasiado grande",
          description: "Por favor, seleccione un video de menos de 50MB.",
        });
        return;
      }
      setVideoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setVideoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveVideo = () => {
    setVideoFile(null);
    setVideoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleChatSubmit = async () => {
     if (!analysisStarted && !videoFile) {
        toast({ variant: "destructive", title: "Error", description: "Por favor, seleccione un video para iniciar el análisis." });
        return;
     }

    if (chatPrompt.trim()) {
        const userMessage: ChatMessage = { sender: 'user', text: chatPrompt };
        setChatHistory(prev => [...prev, userMessage]);
    }
     
     const currentPrompt = chatPrompt;
     
     setChatPrompt("");
     setIsLoading(true);

     const formData = new FormData();
     formData.append('session_id', sessionId);
     formData.append('prompt', currentPrompt);
     
     if (!analysisStarted && videoFile) {
      formData.append('video_file', videoFile);
     }

     try {
        const response = await fetch('/api/proxy/resonancia', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();
        if (!response.ok || result.error) {
          throw new Error(result.error || result.details || 'Error en la respuesta del servidor.');
        }

        const botMessage: ChatMessage = { sender: 'bot', text: result.modelo_output };
        setChatHistory(prev => [...prev, botMessage]);
        
        if (!analysisStarted) {
            setAnalysisStarted(true);
            toast({ title: "Análisis Inicial Completado", description: "Ya puedes chatear con la IA sobre el estudio." });
        }

     } catch(error: any) {
        toast({
            variant: "destructive",
            title: "Error en la Petición",
            description: error.message || "No se pudo obtener respuesta.",
          });
        // Restore context on failure if a user message was added
        if (chatPrompt.trim()) {
          setChatHistory(prev => prev.slice(0, prev.length - 1));
        }
        setChatPrompt(currentPrompt);
     } finally {
        setIsLoading(false);
     }
  };

  return (
    <main className="min-h-screen bg-secondary/50 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 relative">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-primary font-headline flex items-center justify-center gap-3">
                <BrainCircuit className="h-8 w-8" />
                Análisis de RMN y TAC
            </h1>
            <p className="text-muted-foreground mt-2">Sube un video de una resonancia o tomografía para obtener un análisis detallado e interactuar con la IA.</p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
            <Card className="shadow-lg lg:col-span-1">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><UploadCloud className="text-primary"/> 1. Cargar Estudio</CardTitle>
                    <CardDescription>Sube el video y añade una descripción inicial si lo deseas.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="videoFile">Archivo de Video (.mp4, .webm, etc.)</Label>
                        <Input id="videoFile" type="file" accept="video/*" onChange={handleFileChange} ref={fileInputRef} disabled={isLoading || analysisStarted}/>
                    </div>

                    {videoPreview && (
                        <div className="space-y-2">
                            <Label>Vista Previa</Label>
                            <div className="relative">
                                <video src={videoPreview} controls className="w-full rounded-md border bg-black"></video>
                                {!analysisStarted && (
                                <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={handleRemoveVideo} disabled={isLoading}>
                                    <X className="h-4 w-4" />
                                </Button>
                                )}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card className="shadow-lg lg:col-span-3">
                 <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle className="flex items-center gap-2"><BrainCircuit className="text-primary"/> 2. Chat con MedVisión</CardTitle>
                            <CardDescription>Conversa sobre el estudio o realiza nuevas preguntas.</CardDescription>
                        </div>
                        <Button onClick={generateNewSession} variant="outline" size="sm">
                            <RefreshCw className="mr-2 h-4 w-4"/>
                            Nueva Conversación
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="h-[70vh] flex flex-col">
                    <ScrollArea className="flex-grow p-4 border rounded-lg bg-background" ref={chatContainerRef}>
                        {chatHistory.length === 0 && !isLoading && (
                            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                                <Video className="h-12 w-12 mb-4" />
                                <p className="font-semibold">Sube un estudio para comenzar</p>
                                <p>El informe y el chat aparecerán aquí.</p>
                            </div>
                        )}
                        {isLoading && chatHistory.length === 0 && (
                             <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                                <Loader2 className="h-12 w-12 mb-4 animate-spin text-primary" />
                                <p className="font-semibold">Analizando estudio...</p>
                                <p className="text-sm">Este proceso puede tardar unos momentos...</p>
                            </div>
                        )}
                        <div className="space-y-4 pr-2">
                            {chatHistory.map((msg, index) => (
                                <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.sender === 'bot' && <BrainCircuit className="h-6 w-6 text-primary shrink-0 mt-1"/>}
                                <div className={`rounded-lg px-3 py-2 max-w-[85%] text-sm ${msg.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
                                    <MarkdownRenderer content={msg.text} />
                                </div>
                                </div>
                            ))}
                            {isLoading && chatHistory.length > 0 && (
                                <div className="flex items-start gap-3 justify-start">
                                    <BrainCircuit className="h-6 w-6 text-primary shrink-0 mt-1"/>
                                    <div className="rounded-lg px-3 py-2 max-w-[85%] text-sm bg-secondary flex items-center">
                                        <Loader2 className="h-4 w-4 animate-spin"/>
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                    
                    <div className="pt-4 space-y-4">
                       <div className="flex gap-2">
                            <Textarea 
                                placeholder={!analysisStarted ? "Describe el caso a analizar... (Opcional)" : "Haz una pregunta sobre el análisis..."}
                                value={chatPrompt}
                                onChange={(e) => setChatPrompt(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey && analysisStarted) {
                                        e.preventDefault();
                                        handleChatSubmit();
                                    }
                                }}
                                rows={1}
                                className="max-h-24"
                                disabled={isLoading}
                            />
                             {analysisStarted ? (
                                <Button onClick={handleChatSubmit} disabled={isLoading || !chatPrompt.trim()}>
                                    <Send className="h-4 w-4" />
                                </Button>
                            ) : (
                                <Button onClick={handleChatSubmit} disabled={isLoading || !videoFile}>
                                    <BrainCircuit className="mr-2 h-4 w-4" />
                                    Generar Informe
                                </Button>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </main>
  );
}
