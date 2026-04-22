
'use server';
/**
 * @fileOverview A flow for analyzing MRI videos.
 *
 * This file is currently not in use as the analysis is handled by a direct proxy.
 * It is kept for potential future use or reference.
 *
 * - analyzeMriVideo - A function that handles the MRI video analysis process.
 * - MriVideoAnalysisInput - The input type for the analyzeMriVideo function.
 * - MriVideoAnalysisOutput - The return type for the analyzeMriVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {media} from 'genkit/ai';

const MriVideoAnalysisInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      "An MRI video, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type MriVideoAnalysisInput = z.infer<typeof MriVideoAnalysisInputSchema>;

const MriVideoAnalysisOutputSchema = z.object({
  report: z.string().describe("The detailed radiological report of the MRI video."),
});
export type MriVideoAnalysisOutput = z.infer<typeof MriVideoAnalysisOutputSchema>;

export async function analyzeMriVideo(input: MriVideoAnalysisInput): Promise<MriVideoAnalysisOutput> {
  return analyzeMriVideoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeMriVideoPrompt',
  input: {schema: MriVideoAnalysisInputSchema},
  output: {schema: MriVideoAnalysisOutputSchema},
  prompt: `Eres un experto radiólogo especializado en el análisis de videos de Resonancia Magnética (RM).

Tu tarea es analizar el video de RM proporcionado y generar un informe radiológico completo y estructurado en ESPAÑOL.

Analiza el siguiente estudio: {{media url=videoDataUri}}

Sigue estas instrucciones para el análisis:
Identifica características relevantes de tejidos blandos, estructuras óseas y glándulas. Detecta patrones anormales, variaciones morfológicas, fracturas, calcificaciones, masas o signos patológicos. Proporciona una descripción detallada y una interpretación diagnóstica preliminar basada en los hallazgos.

Genera el informe final en ESPAÑOL.`,
});

const analyzeMriVideoFlow = ai.defineFlow(
  {
    name: 'analyzeMriVideoFlow',
    inputSchema: MriVideoAnalysisInputSchema,
    outputSchema: MriVideoAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
