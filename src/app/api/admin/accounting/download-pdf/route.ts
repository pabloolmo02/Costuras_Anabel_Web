import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');

    if (!url) {
      return NextResponse.json({ error: 'Falta la URL' }, { status: 400 });
    }

    // Usamos fetch en el servidor para evitar problemas de CORS del navegador
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Stripe devolvió HTTP ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
      },
    });
  } catch (error: any) {
    console.error('Error proxying PDF:', error);
    return NextResponse.json({ error: error.message || 'Error al descargar PDF' }, { status: 500 });
  }
}
