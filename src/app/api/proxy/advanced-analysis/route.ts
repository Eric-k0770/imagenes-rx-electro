
import { NextRequest, NextResponse } from 'next/server';

const EXTERNAL_API_URL = 'https://elbc-imagenes-127465468754.us-central1.run.app/rx';

export const maxDuration = 300; // 5 minutos

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    
    const externalApiResponse = await fetch(EXTERNAL_API_URL, {
      method: 'POST',
      body: formData,
    });
    
    // Si la respuesta no es OK, intentamos leer el JSON de error.
    if (!externalApiResponse.ok) {
        let errorBody;
        try {
            errorBody = await externalApiResponse.json();
            console.error("Error response from external advanced analysis server:", errorBody);
        } catch (e) {
            // Si la respuesta de error no es JSON, usamos el texto.
            const errorText = await externalApiResponse.text();
            console.error("Non-JSON error response from external advanced analysis server:", errorText);
            errorBody = { error: 'Error en el servidor de análisis avanzado.', details: errorText };
        }
        return NextResponse.json({ error: errorBody.detail || errorBody.error || 'Error en el servidor de análisis avanzado.', details: errorBody }, { status: externalApiResponse.status });
    }
    
    const result = await externalApiResponse.json();
    return NextResponse.json(result);

  } catch (e: any) {
    console.error('Error in advanced analysis proxy API route:', e);
    
    if (e.message?.includes('large')) {
        return NextResponse.json({ error: 'La imagen es demasiado grande. El límite podría haber sido excedido.' }, { status: 413 });
    }

     if (e instanceof SyntaxError) {
      return NextResponse.json({ error: 'La respuesta del servidor no es un JSON válido. Causa probable: Endpoint no encontrado o error interno en el servidor externo.' }, { status: 502 });
    }

    return NextResponse.json({ error: e.message || 'Error interno del servidor en el proxy.' }, { status: 500 });
  }
}
