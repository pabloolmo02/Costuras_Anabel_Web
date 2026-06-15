'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Crown, CheckCircle2, Loader2 } from 'lucide-react';
import { auth } from '@/lib/firebase';

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorDetail, setErrorDetail] = useState('');
  
  // Limpiamos el carrito al llegar aquí (por si venían de comprar patrones)
  useEffect(() => {
    try {
      localStorage.removeItem('cart');
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (!sessionId) {
      setStatus('error');
      setErrorDetail('No se encontró el ID de sesión.');
      return;
    }

    const activate = async () => {
      try {
        // Obtener el token del usuario actual
        const currentUser = auth.currentUser;
        if (!currentUser) {
          setStatus('error');
          setErrorDetail('Debes estar con la sesión iniciada.');
          return;
        }

        const idToken = await currentUser.getIdToken(true);

        const res = await fetch('/api/activate-premium', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, idToken }),
        });
        const data = await res.json();

        if (res.ok && data.success) {
          setStatus('success');
          // Redirige con recarga completa para refrescar el AuthContext
          setTimeout(() => { window.location.href = '/club'; }, 2000);
        } else {
          setStatus('error');
          setErrorDetail(data.error || 'Error desconocido');
        }
      } catch (e: any) {
        setStatus('error');
        setErrorDetail(e.message || 'Error de red');
      }
    };

    // Pequeña espera para asegurarse de que Firebase Auth ha cargado el usuario
    const timer = setTimeout(activate, 1500);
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
          {status === 'error' && <Crown className="w-10 h-10" />}
        </div>

        <h1 className="font-headline text-3xl text-primary">
          {status === 'loading' && '¡Pago completado! 🎉'}
          {status === 'success' && '¡Bienvenida al Club! 👑'}
          {status === 'error' && 'Pago recibido ✅'}
        </h1>

        <p className="text-muted-foreground">
          {status === 'loading' && 'Activando tu acceso, un momento...'}
          {status === 'success' && 'Tu acceso está activo. Redirigiendo al área privada...'}
          {status === 'error' && 'Tu pago se procesó correctamente. Escríbenos a info@costurasanabel.com con tu email y te activamos en minutos.'}
        </p>

        {status === 'loading' && (
          <div className="bg-primary/5 p-4 rounded-xl text-sm text-primary/80 flex items-center gap-3 justify-center">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>Verificando pago con Stripe...</span>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-3">
            {errorDetail && (
              <p className="text-xs text-muted-foreground bg-secondary p-2 rounded-lg">{errorDetail}</p>
            )}
            <button
              onClick={() => { window.location.href = '/club'; }}
              className="w-full rounded-2xl bg-accent hover:bg-accent/90 h-12 text-base font-bold text-white shadow-md transition-all"
            >
              Ir al Club →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ClubSuccessPage() {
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
