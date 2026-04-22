
import { NextRequest, NextResponse } from 'next/server';

// El endpoint para el análisis de imágenes que hemos estado usando
const UPLOAD_URL = process.env.IMG_ANALYSIS_API_URL || 'https://elbc-imagenes-127465468754.us-central1.run.app/';

export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll('file') as File[];
    const nombre_paciente = formData.get('nombre_paciente');
    const fecha_analisis_general = formData.get('fecha_analisis_general');
    const detalles = formData.get('detalles');
    const case_id = formData.get('case_id');

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No se ha subido ningún archivo.' }, { status: 400 });
    }
    if (!nombre_paciente || !fecha_analisis_general) {
        return NextResponse.json({ error: 'Faltan datos del paciente o fecha.' }, { status: 400 });
    }
    
    // Reconstruir el FormData para enviarlo al endpoint externo
    const apiFormData = new FormData();
    if (case_id) {
      apiFormData.append('case_id', case_id as string);
    }
    apiFormData.append('nombre_paciente', nombre_paciente as string);
    apiFormData.append('fecha_analisis_general', fecha_analisis_general as string);

    if (detalles) {
        apiFormData.append('detalles', detalles as string);
    }
    
    for (const file of files) {
        apiFormData.append('file', file, file.name);
    }
    
    // Hacemos la petición y esperamos a que el servidor externo responda.
    const externalApiResponse = await fetch(UPLOAD_URL, {
      method: 'POST',
      body: apiFormData,
    });

    // Si la respuesta del servidor es exitosa (ej: 200 OK), procedemos.
    if (externalApiResponse.ok) {
        // No nos importa si la respuesta es JSON o HTML, la operación fue exitosa.
        // Devolvemos una respuesta de éxito estandarizada a nuestro frontend.
        return NextResponse.json({ 
            success: true, 
            message: `La solicitud de análisis para ${nombre_paciente} ha sido enviada. El resultado aparecerá en la lista de pacientes en breve.` 
        });
    } else {
        // Si el servidor externo responde con un error, intentamos obtener más detalles.
        let errorBody;
        try {
            errorBody = await externalApiResponse.json();
        } catch (e) {
            const errorText = await externalApiResponse.text();
            errorBody = { error: 'El servidor externo respondió con un error no JSON.', details: errorText };
        }
        console.error('Error response from external API:', errorBody);
        return NextResponse.json({ 
            error: `El servidor externo devolvió un error: ${externalApiResponse.statusText}`, 
            details: errorBody 
        }, { status: externalApiResponse.status });
    }

  } catch (e: any) {
    console.error('Error in API route (/api/upload):', e);
    if (e.message.includes('large')) {
        return NextResponse.json({ error: 'El cuerpo de la petición es demasiado grande.' }, { status: 413 });
    }
    return NextResponse.json({ error: e.message || 'Error interno del servidor.' }, { status: 500 });
  }
}
