
import { NextRequest, NextResponse } from 'next/server';

const EXTERNAL_API_URL = 'https://elbc-imagenes-127465468754.us-central1.run.app/resonancia';

export const maxDuration = 300; // 5 minutos

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    
    // El endpoint externo espera que los campos con múltiples valores
    // se envíen tal cual, sin necesidad de ser un array.
    // fetch se encarga de formatear el FormData correctamente.
    
    const externalApiResponse = await fetch(EXTERNAL_API_URL, {
      method: 'POST',
      body: formData,
    });
    
    if (!externalApiResponse.ok) {
        let errorBody;
        try {
            errorBody = await externalApiResponse.json();
            console.error("Error response from external resonancia server:", errorBody);
        } catch (e) {
            const errorText = await externalApiResponse.text();
            console.error("Non-JSON error response from external resonancia server:", errorText);
            errorBody = { error: 'Error en el servidor de análisis de resonancia.', details: errorText };
        }
        return NextResponse.json({ error: errorBody.detail || errorBody.error || 'Error en el servidor de análisis de resonancia.', details: errorBody }, { status: externalApiResponse.status });
    }
    
    const result = await externalApiResponse.json();
    return NextResponse.json(result);

  } catch (e: any) {
    console.error('Error in resonancia proxy API route:', e);
    
    if (e.message?.includes('large')) {
        return NextResponse.json({ error: 'El video es demasiado grande. El límite podría haber sido excedido.' }, { status: 413 });
    }

     if (e instanceof SyntaxError) {
      return NextResponse.json({ error: 'La respuesta del servidor no es un JSON válido. Causa probable: Endpoint no encontrado o error interno en el servidor externo.' }, { status: 502 });
    }

    return NextResponse.json({ error: e.message || 'Error interno del servidor en el proxy.' }, { status: 500 });
  }
}
