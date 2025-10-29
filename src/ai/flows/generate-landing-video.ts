
'use server';

/**
 * @fileOverview This flow generates a video for the landing page using a text prompt.
 * The generated video is saved to the `public` directory.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import * as fs from 'fs';
import * as path from 'path';
import { Readable } from 'stream';
import type { MediaPart } from 'genkit';
import { z } from 'zod';

const GenerateLandingVideoInputSchema = z.object({
  prompt: z.string().default('Un video cinematográfico y abstracto que muestra una autopista de datos luminosos fluyendo a través de un paisaje digital. Visualiza gráficos, nodos de estrategia y conexiones neuronales que se forman dinámicamente, representando la inteligencia y la transformación digital. Estilo minimalista y elegante, con una paleta de colores azul y blanco.'),
  output_filename: z.string().default('landing-video.mp4'),
});

type GenerateLandingVideoInput = z.infer<typeof GenerateLandingVideoInputSchema>;

export const generateLandingVideoFlow = ai.defineFlow(
    {
        name: 'generateLandingVideoFlow',
        inputSchema: GenerateLandingVideoInputSchema,
        outputSchema: z.object({
            filePath: z.string(),
        }),
    },
    async (input) => {
        console.log(`[Veo] Iniciando generación de video con prompt: "${input.prompt}"`);

        let { operation } = await ai.generate({
            model: googleAI.model('veo-2.0-generate-001'),
            prompt: input.prompt,
            config: {
                durationSeconds: 5,
                aspectRatio: '16:9',
            },
        });

        if (!operation) {
            throw new Error('El modelo no retornó una operación de generación.');
        }
        
        console.log('[Veo] Operación de video iniciada. Esperando finalización...');
        
        // Poll for completion
        while (!operation.done) {
            await new Promise((resolve) => setTimeout(resolve, 5000)); // Wait 5 seconds
            operation = await ai.checkOperation(operation);
            console.log(`[Veo] Estado de la operación: ${operation.done ? 'Completado' : 'En progreso...'}`);
        }

        if (operation.error) {
            console.error('[Veo] Error en la generación de video:', operation.error);
            throw new Error('Falló la generación del video: ' + operation.error.message);
        }

        const video = operation.output?.message?.content.find((p) => !!p.media);
        if (!video || !video.media?.url) {
            console.error('[Veo] No se encontró video en la respuesta de la operación.');
            throw new Error('No se pudo encontrar el video generado en la respuesta.');
        }

        console.log('[Veo] Video generado. Procediendo a la descarga...');

        // Asegúrate de que el directorio 'public' exista
        const publicDir = path.join(process.cwd(), 'public');
        if (!fs.existsSync(publicDir)) {
            fs.mkdirSync(publicDir, { recursive: true });
        }
        
        const outputPath = path.join(publicDir, input.output_filename);

        await downloadVideo(video, outputPath);
        
        console.log(`[Veo] Video guardado exitosamente en: ${outputPath}`);

        return {
            filePath: `/${input.output_filename}`, // Devuelve la ruta relativa para usar en la web
        };
    }
);


async function downloadVideo(video: MediaPart, path: string) {
  const fetch = (await import('node-fetch')).default;
  
  if (!video.media?.url) {
    throw new Error('URL del video no encontrada.');
  }

  // Add API key before fetching the video.
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
      throw new Error("La variable de entorno GEMINI_API_KEY no está configurada.");
  }
  
  const videoDownloadUrl = `${video.media.url}&key=${apiKey}`;

  const videoDownloadResponse = await fetch(videoDownloadUrl);
  
  if (
    !videoDownloadResponse ||
    videoDownloadResponse.status !== 200 ||
    !videoDownloadResponse.body
  ) {
    console.error(`[Veo] Error al descargar el video. Status: ${videoDownloadResponse?.status}`);
    throw new Error('Falló la descarga del video.');
  }

  const writer = fs.createWriteStream(path);
  Readable.from(videoDownloadResponse.body).pipe(writer);

  return new Promise((resolve, reject) => {
    writer.on('finish', resolve);
    writer.on('error', reject);
  });
}
