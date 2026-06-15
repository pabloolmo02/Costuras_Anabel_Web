import React from 'react';
import { Product } from '@/lib/firebase';
import { adminDb } from '@/lib/firebase-admin';
import PatternDetailClient from './PatternDetailClient';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function PatternDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const id = params?.id;

  // Eliminar .txt o .rsc que Next.js/Firebase pueden añadir en navegaciones de cliente (RSC payloads)
  const cleanId = id.replace(/\.(txt|rsc)$/i, '');

  if (!cleanId) {
    notFound();
  }

  // Búsqueda en el servidor con Firebase Admin
  let product: Product | null = null;
  if (adminDb) {
    try {
      const docRef = await adminDb.collection('products').doc(cleanId).get();
      if (docRef.exists) {
        const data = docRef.data() as any;
        // Convertir Timestamps de Firestore a strings para evitar error de serialización en Next.js
        for (const key in data) {
          if (data[key] && typeof data[key].toDate === 'function') {
            data[key] = data[key].toDate().toISOString();
          }
        }
        product = { id: docRef.id, ...data } as Product;
      }
    } catch (e) {
      console.error('Error fetching product from adminDb:', e);
    }
  }

  if (!product) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        <h2 className="text-2xl font-bold mb-4">No se encontró el patrón solicitado.</h2>
        <p>Asegúrate de que la URL sea correcta o vuelve a la tienda.</p>
        <p className="mt-4 text-xs opacity-50">ID buscado: {cleanId}</p>
      </div>
    );
  }

  return <PatternDetailClient product={product} />;
}
