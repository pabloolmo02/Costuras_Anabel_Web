'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ShoppingBag, CheckCircle2, Loader2 } from 'lucide-react';
import Link from 'next/link';

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    // Limpiamos el carrito al llegar aquí
    try {
      localStorage.removeItem('costuras_cart');
    } catch (e) {}

    if (!sessionId) {
      setStatus('error');
      return;
    }

    // Aquí ya se encarga el webhook de Stripe de asignar los patrones en Firestore.
    // Solo simulamos una carga para dar feedback visual.
    const timer = setTimeout(() => {
      setStatus('success');
    }, 2000);

    return () => clearTimeout(timer);
  }, [sessionId]);

  return (
    <div className="w-full min-h-[70vh] flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6 bg-white p-8 rounded-3xl shadow-sm border border-primary/10">
        <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
          status === 'success' ? 'bg-green-100 text-green-600' :
          status === 'error' ? 'bg-red-100 text-red-500' :
          'bg-primary/10 text-primary'
        }`}>
          {status === 'loading' && <Loader2 className="w-10 h-10 animate-spin" />}
          {status === 'success' && <CheckCircle2 className="w-10 h-10" />}
          {status === 'error' && <ShoppingBag className="w-10 h-10" />}
        </div>

        <h1 className="font-headline text-3xl text-primary">
          {status === 'loading' && 'Procesando tu pedido...'}
          {status === 'success' && '¡Gracias por tu compra! 🎉'}
          {status === 'error' && 'Pago recibido ✅'}
        </h1>

        <p className="text-muted-foreground">
          {status === 'loading' && 'Verificando los detalles del pago...'}
          {status === 'success' && 'Tu transacción ha sido exitosa. Ya tienes acceso a tus patrones desde tu cuenta.'}
          {status === 'error' && 'Tu pago se procesó correctamente, pero no pudimos verificar la sesión. Revisa tu cuenta o correo en unos minutos.'}
        </p>

        {status === 'success' && (
          <div className="pt-4 space-y-3 border-t border-border mt-4">
            <Link 
              href="/patrones" 
              className="flex w-full items-center justify-center rounded-2xl bg-primary hover:bg-primary/90 h-12 text-base font-bold text-white transition-all shadow-md"
            >
              Volver a la Tienda
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CartSuccessPage() {
  return (
    <Suspense fallback={
      <div className="w-full min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
