
"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Bot, FileUp, Send, FileText, Activity, RefreshCw, FileImage, X, Loader2, Microscope, BrainCircuit } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { radiologyData } from "@/lib/radiology-data";

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

export default function AdvancedAnalysisPage() {
  const [sessionId, setSessionId] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  
  const [regionAnatomica, setRegionAnatomica] = useState<string>("");
  const [subdivision, setSubdivision] = useState<string>("");
  const [proyeccion, setProyeccion] = useState<string>("");

  const [subdivisiones, setSubdivisiones] = useState<{ nombre: string; proyecciones: string[] }[]>([]);
  const [proyecciones, setProyecciones] = useState<string[]>([]);
  
  const [analysisStarted, setAnalysisStarted] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatPrompt, setChatPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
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

  const handleRegionChange = (value: string) => {
    setRegionAnatomica(value);
    setSubdivision("");
    setProyeccion("");
    const selectedRegion = radiologyData.find(r => r.region === value);
    setSubdivisiones(selectedRegion ? selectedRegion.subdivisiones : []);
    setProyecciones([]);
  };

  const handleSubdivisionChange = (value: string) => {
    setSubdivision(value);
    setProyeccion("");
    const selectedSubdivision = subdivisiones.find(s => s.nombre === value);
    setProyecciones(selectedSubdivision ? selectedSubdivision.proyecciones : []);
  };

  const generateNewSession = () => {
    const newId = `user_${Date.now()}`;
    setSessionId(newId);
    setFiles([]);
    setRegionAnatomica("");
    setSubdivision("");
    setProyeccion("");
    setAnalysisStarted(false);
    setChatHistory([]);
    setChatPrompt("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast({
      title: "Nueva Conversación",
      description: `Se ha iniciado una nueva sesión de análisis.`,
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newFiles = Array.from(event.target.files);
      setFiles(prevFiles => {
        const existingFileNames = new Set(prevFiles.map(f => f.name));
        const uniqueNewFiles = newFiles.filter(f => !existingFileNames.has(f.name));
        return [...prevFiles, ...uniqueNewFiles];
      });
    }
  };
  
  const removeFile = (fileToRemove: File) => {
    setFiles(prevFiles => prevFiles.filter(file => file !== fileToRemove));
  };

  const handleChatSubmit = async () => {
     if (analysisStarted && !chatPrompt.trim() && files.length === 0) return;
     if (!analysisStarted && files.length === 0) {
        toast({ variant: "destructive", title: "Error", description: "Por favor, seleccione al menos una imagen para iniciar." });
        return;
     }
     if (!analysisStarted && !regionAnatomica) {
        toast({ variant: "destructive", title: "Error", description: "Por favor, complete al menos la región anatómica." });
        return;
     }

    if (chatPrompt.trim()) {
        const userMessage: ChatMessage = { sender: 'user', text: chatPrompt };
        setChatHistory(prev => [...prev, userMessage]);
    }
     
     const currentPrompt = chatPrompt;
     const filesToUpload = [...files];
     
     setChatPrompt("");
     setFiles([]); 
     if (fileInputRef.current) fileInputRef.current.value = "";
     setIsLoading(true);

     const formData = new FormData();
     formData.append('session_id', sessionId);
     formData.append('prompt', currentPrompt);
     
     if (!analysisStarted) {
      formData.append('region_anatomica', regionAnatomica);
      formData.append('subdivision', subdivision);
      formData.append('proyeccion', proyeccion);
     }
     
     filesToUpload.forEach(file => {
         formData.append('file', file);
     });

     try {
        const response = await fetch('/api/proxy/advanced-analysis', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();
        if (!response.ok || result.status !== 'ok') {
          throw new Error(result.error || 'Error en la respuesta del chat.');
        }

        const botMessage: ChatMessage = { sender: 'bot', text: result.modelo_output };
        setChatHistory(prev => [...prev, botMessage]);
        
        if (!analysisStarted) {
            setAnalysisStarted(true);
            toast({ title: "Análisis Inicial Completado", description: "Ya puedes chatear con la IA." });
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
        setFiles(filesToUpload);
     } finally {
        setIsLoading(false);
     }
  };

  const renderFileList = (filesToRender: File[], disabled: boolean) => (
      <ScrollArea className="h-24 w-full rounded-md border p-2">
          <div className="space-y-2">
              {filesToRender.map((file, index) => (
                  <div key={`${file.name}-${index}`} className="flex items-center justify-between text-sm p-1 rounded-md bg-secondary/30">
                      <div className="flex items-center gap-2 truncate">
                          <FileImage className="h-4 w-4 text-primary shrink-0" />
                          <span className="truncate">{file.name}</span>
                      </div>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeFile(file)} disabled={disabled}>
                          <X className="h-4 w-4" />
                      </Button>
                  </div>
              ))}
          </div>
      </ScrollArea>
  );

  return (
    <main className="min-h-screen bg-secondary/50 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 relative">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-primary font-headline flex items-center justify-center gap-3"><BrainCircuit className="h-8 w-8" />Análisis de Imágenes Radiológicas</h1>
            <p className="text-muted-foreground mt-2">Carga imágenes, obtén un análisis e interactúe con la IA sobre los resultados.</p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          <div className="space-y-8 lg:col-span-1">
            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><FileUp className="text-primary"/>1. Cargar Estudio</CardTitle>
                    <CardDescription>Selecciona las imágenes y los datos del estudio para comenzar el análisis.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="imageFiles">Archivos de Imagen</Label>
                        <Input id="imageFiles" type="file" accept="image/*" onChange={handleFileChange} ref={fileInputRef} disabled={isLoading || (analysisStarted && files.length > 0)} multiple />
                    </div>
                     {files.length > 0 && (
                        <div className="space-y-2">
                            <Label>Archivos Seleccionados ({files.length})</Label>
                            {renderFileList(files, isLoading)}
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="region" className="flex items-center gap-2"><Microscope/>Región Anatómica</Label>
                        <Select onValueChange={handleRegionChange} value={regionAnatomica} disabled={isLoading || analysisStarted}>
                          <SelectTrigger id="region">
                            <SelectValue placeholder="Seleccione una región" />
                          </SelectTrigger>
                          <SelectContent>
                            {radiologyData.map((region) => (
                              <SelectItem key={region.region} value={region.region}>{region.region}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="subdivision" className="flex items-center gap-2"><Microscope/>Subdivisión (Opcional)</Label>
                        <Select onValueChange={handleSubdivisionChange} value={subdivision} disabled={!regionAnatomica || isLoading || analysisStarted}>
                          <SelectTrigger id="subdivision">
                            <SelectValue placeholder="Seleccione una subdivisión" />
                          </SelectTrigger>
                          <SelectContent>
                            {subdivisiones.map((sub) => (
                              <SelectItem key={sub.nombre} value={sub.nombre}>{sub.nombre}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="proyeccion" className="flex items-center gap-2"><Microscope/>Proyección (Opcional)</Label>
                        <Select onValueChange={setProyeccion} value={proyeccion} disabled={!subdivision || isLoading || analysisStarted}>
                          <SelectTrigger id="proyeccion">
                            <SelectValue placeholder="Seleccione una proyección" />
                          </SelectTrigger>
                          <SelectContent>
                            {proyecciones.map((proj) => (
                              <SelectItem key={proj} value={proj}>{proj}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>
          </div>
          
          <Card className="shadow-lg lg:col-span-3">
             <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle className="flex items-center gap-2"><Bot className="text-primary"/>2. Chat con MedVisión</CardTitle>
                        <CardDescription>Conversa sobre el análisis o sube nuevas imágenes para comparar.</CardDescription>
                    </div>
                    <Button onClick={generateNewSession} variant="outline" size="sm">
                        <RefreshCw className="mr-2 h-4 w-4"/>
                        Nueva Conversación
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="h-[75vh] flex flex-col">
                <ScrollArea className="flex-grow p-4 border rounded-lg bg-background" ref={chatContainerRef}>
                    {chatHistory.length === 0 && !isLoading && (
                        <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                            <FileText className="h-12 w-12 mb-4" />
                            <p className="font-semibold">Inicia un nuevo análisis</p>
                            <p>Carga una o más imágenes, completa los detalles del estudio y envía tu primer mensaje para comenzar.</p>
                        </div>
                    )}
                    {isLoading && chatHistory.length === 0 && (
                         <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                            <Loader2 className="h-12 w-12 mb-4 animate-spin text-primary" />
                            <p className="font-semibold">Procesando imágenes iniciales...</p>
                            <p className="text-sm">Generando el informe, un momento...</p>
                        </div>
                    )}

                    <div className="space-y-4 pr-2">
                        {chatHistory.map((msg, index) => (
                            <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.sender === 'bot' && <Bot className="h-6 w-6 text-primary shrink-0 mt-1"/>}
                            <div className={`rounded-lg px-3 py-2 max-w-[85%] text-sm ${msg.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
                                <MarkdownRenderer content={msg.text} />
                            </div>
                            </div>
                        ))}
                        {isLoading && chatHistory.length > 0 && (
                            <div className="flex items-start gap-3 justify-start">
                                <Bot className="h-6 w-6 text-primary shrink-0 mt-1"/>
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
                            placeholder={!analysisStarted ? "Describe el caso o hallazgos a buscar... (Opcional)" : "Haz una pregunta sobre el análisis..."}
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
                            <Button onClick={handleChatSubmit} disabled={isLoading || (!chatPrompt.trim() && files.length === 0)}>
                                <Send className="h-4 w-4" />
                            </Button>
                        ) : (
                            <Button onClick={handleChatSubmit} disabled={isLoading || files.length === 0 || !regionAnatomica}>
                                <Activity className="mr-2 h-4 w-4" />
                                Iniciar Análisis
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
