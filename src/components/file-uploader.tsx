
"use client";

import { useState, useRef } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, File as FileIcon, Loader2, User, Calendar, X } from "lucide-react";
import { Label } from "@/components/ui/label";

type Inputs = {
  nombre_paciente: string;
  detalles: string;
};

export function FileUploader() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Inputs>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newFiles = Array.from(event.target.files);
      setSelectedFiles(prevFiles => [...prevFiles, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
    // Clear the file input so the user can re-add the same file if needed
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };
  
  const resetFileInput = () => {
    if(fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    if (selectedFiles.length === 0) {
      toast({
        variant: "destructive",
        title: "No se seleccionaron archivos",
        description: "Por favor, seleccione una o más imágenes para subir.",
      });
      return;
    }
    
    setIsSubmitting(true);
    const formData = new FormData();
    const case_id = `${data.nombre_paciente.replace(/\s+/g, '_')}-${Date.now()}`;
    const submissionTime = new Date().toISOString();
    
    formData.append("case_id", case_id);
    formData.append("nombre_paciente", data.nombre_paciente);
    formData.append("fecha_analisis_general", submissionTime);
    formData.append("detalles", data.detalles);
    
    selectedFiles.forEach((file) => {
        formData.append("file", file);
    });

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Ocurrió un error al subir los archivos.');
      }

      toast({
        title: "Subida Exitosa",
        description: result.message,
      });
      reset();
      setSelectedFiles([]);
      resetFileInput();

    } catch (error) {
      toast({
        variant: "destructive",
        title: "Falló la subida",
        description: error instanceof Error ? error.message : "Ocurrió un error desconocido.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto shadow-lg">
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardHeader>
          <CardTitle>Subir Nuevo Examen</CardTitle>
          <CardDescription>Complete los datos del paciente y seleccione las imágenes del examen a analizar.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="nombre_paciente" className="flex items-center"><User className="mr-2 h-4 w-4"/>Nombre del Paciente</Label>
            <Input 
              id="nombre_paciente" 
              {...register("nombre_paciente", { required: "El nombre del paciente es obligatorio." })} 
              placeholder="Ej: Juan Pérez" 
            />
            {errors.nombre_paciente && <p className="text-sm text-destructive">{errors.nombre_paciente.message}</p>}
          </div>
           <div className="space-y-2">
            <Label htmlFor="detalles">Detalles Adicionales (Opcional)</Label>
            <Textarea id="detalles" {...register("detalles")} placeholder="Añada cualquier información relevante..."/>
          </div>
          <div className="space-y-2">
            <Label htmlFor="file">Archivos de Imagen</Label>
            <Input 
              id="file" 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange} 
              className="h-auto p-2" 
              accept="image/*" 
              multiple 
            />
             {selectedFiles.length === 0 && errors.nombre_paciente === undefined && (
                <p className="text-sm text-destructive">Por favor, seleccione al menos un archivo.</p>
             )}
          </div>
          {selectedFiles.length > 0 && (
            <div className="space-y-2 pt-2">
              <h4 className="font-medium text-sm">Archivos seleccionados:</h4>
              <div className="bg-secondary/50 p-3 rounded-md space-y-2 max-h-48 overflow-y-auto">
                {selectedFiles.map((file, index) => (
                    <div key={index} className="text-sm flex items-center gap-2 bg-background p-2 rounded">
                        <FileIcon className="h-4 w-4 text-primary" />
                        <span className="flex-1 truncate">{file.name}</span>
                        <span className="text-muted-foreground whitespace-nowrap">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeFile(index)}>
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <UploadCloud className="mr-2 h-4 w-4" />
            )}
            {isSubmitting ? "Subiendo..." : `Subir y Analizar (${selectedFiles.length} ${selectedFiles.length === 1 ? 'archivo' : 'archivos'})`}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
